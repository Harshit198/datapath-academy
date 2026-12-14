import {createHmac, randomUUID, timingSafeEqual} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'

export const offer = Object.freeze({amount:2100,currency:'INR',days:60})
const duration = offer.days * 86400000
export const orderId = /^order_[a-zA-Z0-9]+$/
export const paymentId = /^pay_[a-zA-Z0-9]+$/

export class PaymentError extends Error {
  constructor(status,message) {
    super(message)
    this.status = status
  }
}

export function signatureMatches(secret,body,signature) {
  if (typeof signature !== 'string' || !/^[a-fA-F0-9]{64}$/.test(signature)) return false
  const expected = createHmac('sha256',secret).update(body).digest()
  return timingSafeEqual(expected,Buffer.from(signature,'hex'))
}

export function paymentStore(file) {
  const db = new DatabaseSync(file)
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY, owner TEXT NOT NULL, created INTEGER NOT NULL, payment TEXT UNIQUE
    );
    CREATE INDEX IF NOT EXISTS orders_owner ON orders(owner,created);
    CREATE TABLE IF NOT EXISTS access (
      owner TEXT PRIMARY KEY, expires INTEGER NOT NULL
    );
  `)
  const find = db.prepare('SELECT * FROM orders WHERE id = ?')
  const access = db.prepare('SELECT expires FROM access WHERE owner = ?')
  return {
    close:() => db.close(),
    find:id => find.get(id),
    pending:owner => db.prepare('SELECT * FROM orders WHERE owner = ? AND payment IS NULL ORDER BY created DESC LIMIT 1').get(owner),
    record:(id,owner,now) => db.prepare('INSERT INTO orders(id,owner,created) VALUES(?,?,?)').run(id,owner,now),
    expiry:owner => access.get(owner)?.expires ?? null,
    credit(payment,now) {
      db.exec('BEGIN IMMEDIATE')
      try {
        const order = find.get(payment.order_id)
        if (!order) throw new PaymentError(404,'Unknown order.')
        if (order.payment && order.payment !== payment.id) throw new PaymentError(409,'This order was already credited.')
        const current = access.get(order.owner)?.expires ?? 0
        if (order.payment === payment.id) {
          db.exec('COMMIT')
          return current
        }
        const expiry = Math.max(now,current)+duration
        db.prepare('UPDATE orders SET payment = ? WHERE id = ?').run(payment.id,order.id)
        db.prepare('INSERT INTO access(owner,expires) VALUES(?,?) ON CONFLICT(owner) DO UPDATE SET expires=excluded.expires')
          .run(order.owner,expiry)
        db.exec('COMMIT')
        return expiry
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
    }
  }
}

export function paymentService({store,gateway,keySecret,webhookSecret,keyId,mockBank=false,clock=Date.now}) {
  const creating = new Map()
  const allowedMethods = new Set(['upi'])
  if (mockBank && keyId.startsWith('rzp_test_')) allowedMethods.add('netbanking')
  const status = owner => {
    const expiry = store.expiry(owner)
    return {active:expiry !== null && expiry > clock(),expiresAt:expiry === null ? null : new Date(expiry).toISOString()}
  }
  const credit = payment => {
    if (payment?.status !== 'captured' || payment.amount !== offer.amount ||
      payment.currency !== offer.currency || !allowedMethods.has(payment.method) ||
      !orderId.test(payment.order_id || '') || !paymentId.test(payment.id || '')) {
      throw new PaymentError(422,'Payment does not match the offer.')
    }
    return store.credit(payment,clock())
  }
  async function createOrder(owner) {
    if (status(owner).active) throw new PaymentError(409,'Your 60-day access is already active.')
    const previous = store.pending(owner)
    if (previous) return previous.id
    const order = await gateway.create({amount:offer.amount,currency:offer.currency,receipt:'dpa-'+randomUUID()})
    if (!orderId.test(order.id || '') || order.amount !== offer.amount || order.currency !== offer.currency) {
      throw new PaymentError(502,'Payment provider returned an unexpected order.')
    }
    store.record(order.id,owner,clock())
    return order.id
  }
  return {
    status,
    async order(owner) {
      let pending = creating.get(owner)
      if (!pending) {
        pending = createOrder(owner).finally(() => creating.delete(owner))
        creating.set(owner,pending)
      }
      return {order_id:await pending,keyId,amount:offer.amount,currency:offer.currency}
    },
    async verify(owner,body) {
      const {razorpay_order_id:order,razorpay_payment_id:id,razorpay_signature:signature} = body
      if (typeof order !== 'string' || !orderId.test(order) || typeof id !== 'string' || !paymentId.test(id) ||
          typeof signature !== 'string' || !signature) {
        throw new PaymentError(400,'Order ID, payment ID, and signature are required.')
      }
      if (store.find(order)?.owner !== owner) throw new PaymentError(404,'Unknown order.')
      if (!signatureMatches(keySecret,order+'|'+id,signature)) throw new PaymentError(400,'Invalid checkout signature.')
      const payment = await gateway.payment(id)
      if (payment.id !== id || payment.order_id !== order) throw new PaymentError(422,'Payment does not match the order.')
      if (payment.status === 'authorized') return {pending:true}
      credit(payment)
      return status(owner)
    },
    webhook(raw,signature) {
      if (!signatureMatches(webhookSecret,raw,signature)) throw new PaymentError(400,'Invalid webhook signature.')
      const event = parseObject(raw)
      if (event.event === 'payment.captured') {
        const payment = event.payload?.payment?.entity
        // A Razorpay account can also send events for orders created elsewhere.
        if (store.find(payment?.order_id ?? '')) credit(payment)
      }
      return {received:true}
    }
  }
}

export function parseObject(raw) {
  try {
    const body = JSON.parse(raw)
    if (body && typeof body === 'object' && !Array.isArray(body)) return body
  } catch {}
  throw new PaymentError(400,'Invalid JSON payload.')
}

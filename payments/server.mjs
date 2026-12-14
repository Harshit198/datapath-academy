import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {offer,paymentService,paymentStore,PaymentError,parseObject} from './access.mjs'
import {firebaseAuthenticator,razorpayGateway} from './providers.mjs'

const files = {
  '/':['checkout.html','text/html; charset=utf-8'],
  '/checkout.js':['checkout.js','text/javascript; charset=utf-8'],
  '/checkout.css':['checkout.css','text/css; charset=utf-8']
}

async function body(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req.iterator({destroyOnReturn:false})) {
    size += chunk.length
    if (size > 65536) {
      req.resume()
      throw new PaymentError(413,'Request is too large.')
    }
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

export function checkoutServer({service,authenticate,firebase,mockBank=false}) {
  return createServer({requestTimeout:20000},async (req,res) => {
    const path = (req.url || '').split('?')[0]
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Frame-Options','DENY')
    const json = (code,data) => res.writeHead(code,{'Content-Type':'application/json'}).end(JSON.stringify(data))
    try {
      if (req.method === 'GET' && Object.hasOwn(files,path)) {
        const [file,type] = files[path]
        const content = await readFile(new URL(file,import.meta.url))
        res.writeHead(200,{'Content-Type':type}).end(content)
        return
      }
      if (req.method === 'GET' && path === '/api/config') return json(200,{offer,firebase,mode:'test',mockBank})
      if (req.method === 'POST' && path === '/api/razorpay/webhook') {
        return json(200,service.webhook(await body(req),req.headers['x-razorpay-signature']))
      }
      if ((req.method === 'GET' && path === '/api/access') ||
          (req.method === 'POST' && ['/api/access','/api/create-order','/api/verify-payment'].includes(path))) {
        const raw = req.method === 'POST' ? await body(req) : null
        const data = raw?.length ? parseObject(raw) : {}
        // The preview gateway can reserve Authorization or omit custom request headers.
        const authorization = typeof data.idToken === 'string'
          ? 'Bearer '+data.idToken
          : req.headers['x-datapath-auth'] ?? req.headers.authorization
        const uid = await authenticate(authorization)
        if (path === '/api/access') return json(200,service.status(uid))
        if (path === '/api/create-order') {
          const {amount,currency} = data
          if (amount !== undefined && (!Number.isSafeInteger(amount) || amount < 100)) {
            throw new PaymentError(400,'Amount must be an integer of at least 100 paise.')
          }
          if (amount !== undefined && amount !== offer.amount || currency !== undefined && currency !== offer.currency) {
            throw new PaymentError(400,'The access pass costs ₹21 INR.')
          }
          return json(201,await service.order(uid))
        }
        return json(200,await service.verify(uid,data))
      }
      return json(404,{error:'Not found.'})
    } catch (error) {
      if (error instanceof PaymentError) return json(error.status,{error:error.message})
      return json(502,{error:'Checkout is temporarily unavailable. Try again.'})
    }
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {RAZORPAY_KEY_ID:keyId,RAZORPAY_KEY_SECRET:keySecret,RAZORPAY_WEBHOOK_SECRET:webhookSecret,
    FIREBASE_WEB_CONFIG:config,PAYMENT_DB:file,RAZORPAY_TEST_NETBANKING:testNetbanking,PORT:port = '8088',PAYMENT_BIND:host = '127.0.0.1'} = process.env
  if (!keyId?.startsWith('rzp_test_') || !keySecret || !webhookSecret || !config || !file) {
    throw new Error('Configure Firebase, a persistent database path, and Razorpay test credentials first.')
  }
  const input = JSON.parse(config)
  const firebase = Object.fromEntries(['apiKey','authDomain','projectId','appId'].map(key => [key,input[key]]))
  if (Object.values(firebase).some(value => typeof value !== 'string' || !value)) throw new Error('Incomplete Firebase web configuration.')
  const store = paymentStore(file)
  const mockBank = testNetbanking === '1'
  const service = paymentService({store,gateway:razorpayGateway(keyId,keySecret),keyId,keySecret,webhookSecret,mockBank})
  checkoutServer({service,authenticate:firebaseAuthenticator(firebase),firebase,mockBank}).listen(Number(port),host,() => {
    console.log('Razorpay test checkout listening on port '+port)
  })
}

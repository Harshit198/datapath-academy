import {createServer} from 'node:http'
import {createHash,randomBytes} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import {pathToFileURL} from 'node:url'
import {offer,paymentService,paymentStore,PaymentError,parseObject} from './access.mjs'
import {firebaseAuthenticator,razorpayGateway} from './providers.mjs'

const files = {
  '/':['checkout.html','text/html; charset=utf-8'],
  '/checkout.js':['checkout.js','text/javascript; charset=utf-8'],
  '/checkout.css':['checkout.css','text/css; charset=utf-8']
}
const courseTypes = {
  '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css',
  '.json':'application/json', '.wasm':'application/wasm', '.txt':'text/plain',
  '.zip':'application/zip', '.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
}
const sessionCookie = '__Host-datapath-course'
const sessionSeconds = 3600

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

export function checkoutServer({service,authenticate,firebase,mockBank=false,pilotUid,courseRoot=new URL('../dist/',import.meta.url)}) {
  const mode = pilotUid ? 'live' : 'test'
  const sessions = new Map()
  return createServer({requestTimeout:20000},async (req,res) => {
    const path = (req.url || '').split('?')[0]
    res.setHeader('Cache-Control','no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Frame-Options','DENY')
    const json = (code,data) => res.writeHead(code,{'Content-Type':'application/json'}).end(JSON.stringify(data))
    const token = req.headers.cookie?.match(/(?:^|;\s*)__Host-datapath-course=([a-f0-9]{64})(?:;|$)/)?.[1]
    const setSession = (value,maxAge) => res.setHeader('Set-Cookie',
      sessionCookie+'='+value+'; Path=/; Max-Age='+maxAge+'; HttpOnly; Secure; SameSite=Strict')
    try {
      if (req.method === 'GET' && (path === '/learn' || path.startsWith('/learn/'))) {
        const session = sessions.get(token)
        const page = path === '/learn' || path === '/learn/'
        if (!session || session.until <= Date.now() || !service.status(session.uid).active) {
          sessions.delete(token)
          if (page) return res.writeHead(303,{Location:'/'}).end()
          return json(403,{error:'An active access pass is required.'})
        }
        if (path === '/learn') return res.writeHead(308,{Location:'/learn/'}).end()
        if (page) {
          const html = await readFile(new URL('index.html',courseRoot),'utf8')
          const learner = createHash('sha256').update(session.uid).digest('hex')
          return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html.replace('<head>',
            '<head><meta name="datapath-storage" content="datapath-academy-staging-'+learner+'">'))
        }
        const asset = path.slice('/learn/'.length)
        const type = courseTypes[extname(asset)]
        if (!type || !/^src\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+$/.test(asset)) {
          return json(404,{error:'Not found.'})
        }
        const content = await readFile(new URL(asset,courseRoot))
        return res.writeHead(200,{'Content-Type':type}).end(content)
      }
      if (req.method === 'POST' && path === '/api/learning-sign-out') {
        if (req.headers['content-type'] !== 'application/json' || req.headers['sec-fetch-site'] === 'cross-site') {
          return json(400,{error:'Invalid sign-out request.'})
        }
        sessions.delete(token)
        setSession('',0)
        return json(200,{success:true})
      }
      if (req.method === 'GET' && Object.hasOwn(files,path)) {
        const [file,type] = files[path]
        let content = await readFile(new URL(file,import.meta.url))
        if (file === 'checkout.html' && mode === 'live') {
          content = content.toString('utf8')
            .replaceAll('Test checkout','Private checkout')
            .replace('Payments on this page use Razorpay test mode.','This private pilot uses a real ₹21 UPI payment.')
            .replace('Connecting to test checkout…','Connecting to checkout…')
        }
        res.writeHead(200,{'Content-Type':type}).end(content)
        return
      }
      if (req.method === 'GET' && path === '/api/config') return json(200,{offer,firebase,mode,mockBank:mode === 'test' && mockBank})
      if (req.method === 'POST' && path === '/api/razorpay/webhook') {
        return json(200,service.webhook(await body(req),req.headers['x-razorpay-signature']))
      }
      if ((req.method === 'GET' && path === '/api/access') ||
          (req.method === 'POST' && ['/api/access','/api/create-order','/api/verify-payment','/api/learning-session'].includes(path))) {
        const raw = req.method === 'POST' ? await body(req) : null
        const data = raw?.length ? parseObject(raw) : {}
        // The preview gateway can reserve Authorization or omit custom request headers.
        const authorization = typeof data.idToken === 'string'
          ? 'Bearer '+data.idToken
          : req.headers['x-datapath-auth'] ?? req.headers.authorization
        const uid = await authenticate(authorization)
        if (pilotUid && uid !== pilotUid) throw new PaymentError(403,'This Google account does not have access to the private pilot.')
        if (path === '/api/access') return json(200,service.status(uid))
        if (path === '/api/learning-session') {
          if (!service.status(uid).active) throw new PaymentError(403,'An active access pass is required.')
          const now = Date.now()
          for (const [key,session] of sessions) {
            if (session.until <= now || key === token) sessions.delete(key)
          }
          const value = randomBytes(32).toString('hex')
          sessions.set(value,{uid,until:now+sessionSeconds*1000})
          setSession(value,sessionSeconds)
          return json(200,{success:true})
        }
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
      if (error.code === 'ENOENT' && path.startsWith('/learn/src/')) return json(404,{error:'Not found.'})
      return json(502,{error:'Checkout is temporarily unavailable. Try again.'})
    }
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {RAZORPAY_KEY_ID:keyId,RAZORPAY_KEY_SECRET:keySecret,RAZORPAY_WEBHOOK_SECRET:webhookSecret,
    FIREBASE_WEB_CONFIG:config,PAYMENT_DB:testFile,LIVE_PAYMENT_DB:liveFile,LIVE_PILOT_UID:pilotUid,
    PAYMENT_MODE:mode='test',RAZORPAY_TEST_NETBANKING:testNetbanking,PORT:port = '8088',PAYMENT_BIND:host = '127.0.0.1'} = process.env
  const live = mode === 'live'
  const file = live ? liveFile : testFile
  if (!['test','live'].includes(mode) || !keyId?.startsWith('rzp_'+mode+'_') ||
      !keySecret || !webhookSecret || !config || !file ||
      (live && (!pilotUid?.trim() || testNetbanking === '1' || file === ':memory:' || file === testFile))) {
    throw new Error('Configure matching Razorpay credentials, Firebase, and a database. Live mode requires a separate persistent database and a pilot Firebase UID.')
  }
  const input = JSON.parse(config)
  const firebase = Object.fromEntries(['apiKey','authDomain','projectId','appId'].map(key => [key,input[key]]))
  if (Object.values(firebase).some(value => typeof value !== 'string' || !value)) throw new Error('Incomplete Firebase web configuration.')
  const store = paymentStore(file)
  const mockBank = testNetbanking === '1'
  const service = paymentService({store,gateway:razorpayGateway(keyId,keySecret),keyId,keySecret,webhookSecret,mockBank})
  checkoutServer({service,authenticate:firebaseAuthenticator(firebase),firebase,mockBank,pilotUid:live ? pilotUid.trim() : undefined}).listen(Number(port),host,() => {
    console.log('Razorpay '+mode+' checkout listening on port '+port)
  })
}

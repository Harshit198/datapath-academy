import assert from 'node:assert/strict'
import {createHmac} from 'node:crypto'
import {mkdtemp,mkdir,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {test} from 'node:test'
import {offer,paymentService,paymentStore,PaymentError} from '../payments/access.mjs'
import {checkoutServer} from '../payments/server.mjs'

const keySecret = 'fixture-checkout-secret'
const webhookSecret = 'fixture-webhook-secret'
const sign = (secret,data) => createHmac('sha256',secret).update(data).digest('hex')

test('live pilot permits only the configured Firebase account and hides mock payments',async () => {
  let orders = 0
  const server = checkoutServer({
    pilotUid:'pilot',mockBank:true,firebase:{},
    authenticate:async header => header?.slice(7),
    service:{order:async () => { orders++; return {order_id:'order_fixture'} }}
  })
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
  const base = 'http://127.0.0.1:'+server.address().port
  const request = (path,idToken) => fetch(base+path,{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken})
  })
  try {
    const config = await (await fetch(base+'/api/config')).json()
    assert.equal(config.mode,'live')
    assert.equal(config.mockBank,false)
    assert.match(await (await fetch(base)).text(),/real ₹21 UPI payment/)
    assert.equal((await request('/api/create-order','other')).status,403)
    assert.equal((await request('/api/verify-payment','other')).status,403)
    assert.equal((await request('/api/learning-session','other')).status,403)
    assert.equal(orders,0)
    assert.equal((await request('/api/create-order','pilot')).status,201)
    assert.equal(orders,1)
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
})

test('checkout requires sign-in and grants exactly 60 days only for captured ₹21 UPI',async () => {
  const store = paymentStore(':memory:')
  const start = Date.UTC(2026,11,13,10,15)
  let now = start
  let orderRequests = 0
  let providerFails = true
  let payment = {id:'pay_demo',order_id:'order_demo',amount:2100,currency:'INR',method:'upi',status:'authorized'}
  const service = paymentService({
    store,keySecret,webhookSecret,keyId:'rzp_test_fixture',clock:() => now,
    gateway:{
      async create(body) {
        if (providerFails) throw new PaymentError(500,'Provider unavailable.')
        orderRequests++
        assert.equal(body.amount,offer.amount)
        assert.equal(body.currency,'INR')
        return {id:'order_demo',amount:2100,currency:'INR'}
      },
      async payment() {return payment}
    }
  })
  const course = await mkdtemp(join(tmpdir(),'datapath-course-'))
  await mkdir(join(course,'src'))
  await writeFile(join(course,'index.html'),'<html><head></head><body>Course</body></html>')
  await writeFile(join(course,'src','lesson.js'),'export const lesson = 1')
  const server = checkoutServer({
    service,firebase:{projectId:'test-project'},courseRoot:pathToFileURL(course+'/'),
    async authenticate(header) {
      if (header === 'Bearer alice' || header === 'Bearer bob') return header.slice(7)
      throw new PaymentError(401,'Sign in.')
    }
  })
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
  const base = 'http://127.0.0.1:'+server.address().port
  const request = (path,method='GET',token='alice',data,headers={}) => fetch(base+path,{
    method,headers:{...(token ? {Authorization:'Bearer '+token} : {}),...headers},body:data
  })
  const verify = (signature,token='alice') => request('/api/verify-payment','POST',token,JSON.stringify({
    razorpay_order_id:'order_demo',razorpay_payment_id:'pay_demo',razorpay_signature:signature
  }))
  const webhook = (event,signature) => request('/api/razorpay/webhook','POST',null,event,{'x-razorpay-signature':signature})
  const realSignature = sign(keySecret,'order_demo|pay_demo')
  const expiry = new Date(start+60*86400000).toISOString()
  try {
    assert.equal((await request('/api/create-order','POST',null)).status,401)
    const blockedCourse = await fetch(base+'/learn/#day-1',{redirect:'manual'})
    assert.equal(blockedCourse.status,303)
    assert.equal(blockedCourse.headers.get('location'),'/')
    assert.equal((await request('/learn/src/lesson.js')).status,403)
    assert.equal((await request('/src/lesson.js')).status,404)
    assert.equal((await request('/api/learning-session','POST')).status,403)
    assert.equal((await request('/api/config')).status,200)
    const previewAccess = await request('/api/access','GET',null,undefined,{
      'X-DataPath-Auth':'Bearer alice',Authorization:'Bearer preview-session'
    })
    assert.equal(previewAccess.status,200)
    assert.deepEqual(await previewAccess.json(),{active:false,expiresAt:null})
    assert.equal((await request('/api/access','GET',null,undefined,{'X-DataPath-Auth':'Bearer invalid'})).status,401)
    const bodyAuthenticated = await request('/api/access','POST',null,JSON.stringify({idToken:'alice'}))
    assert.deepEqual(await bodyAuthenticated.json(),{active:false,expiresAt:null})
    assert.equal((await request('/api/access','POST',null,JSON.stringify({idToken:'invalid'}))).status,401)
    assert.equal((await request('/api/create-order','POST',null,JSON.stringify({idToken:'invalid'}))).status,401)
    const html = await (await request('/')).text()
    assert.match(html,/₹21/)
    assert.match(html,/60-day access/)
    assert.equal((await request('/api/create-order','POST','alice',JSON.stringify({amount:99}))).status,400)
    assert.equal((await request('/api/create-order','POST','alice',JSON.stringify({amount:2500}))).status,400)
    assert.equal((await request('/api/create-order','POST','alice',JSON.stringify({currency:'USD'}))).status,400)
    assert.equal((await request('/api/create-order','POST')).status,500)
    providerFails = false
    assert.equal((await request('/api/verify-payment','POST','alice','{}')).status,400)
    const [first,second] = await Promise.all([request('/api/create-order','POST',null,JSON.stringify({idToken:'alice'})),request('/api/create-order','POST')])
    assert.deepEqual(await first.json(),{order_id:'order_demo',keyId:'rzp_test_fixture',amount:2100,currency:'INR'})
    assert.equal(second.status,201)
    assert.equal(orderRequests,1)
    assert.equal((await verify(realSignature,'bob')).status,404)
    assert.equal((await verify('0'.repeat(64))).status,400)
    assert.deepEqual(await (await verify(realSignature)).json(),{pending:true})
    assert.deepEqual(await (await request('/api/access')).json(),{active:false,expiresAt:null})

    payment = {...payment,status:'captured',amount:2000}
    assert.equal((await verify(realSignature)).status,422)
    payment = {...payment,amount:2100,method:'card'}
    assert.equal((await verify(realSignature)).status,422)
    payment = {...payment,method:'upi'}
    const event = JSON.stringify({event:'payment.captured',payload:{payment:{entity:payment}}})
    assert.equal((await webhook(event,'0'.repeat(64))).status,400)
    assert.equal((await webhook(event,sign(webhookSecret,event))).status,200)
    const bodyVerify = await request('/api/verify-payment','POST',null,JSON.stringify({
      idToken:'alice',razorpay_order_id:'order_demo',razorpay_payment_id:'pay_demo',razorpay_signature:realSignature
    }))
    assert.deepEqual(await bodyVerify.json(),{active:true,expiresAt:expiry})
    assert.equal((await request('/api/learning-session','POST','bob')).status,403)
    const openCourse = async () => {
      const response = await request('/api/learning-session','POST',null,JSON.stringify({idToken:'alice'}))
      assert.equal(response.status,200)
      const cookie = response.headers.get('set-cookie')
      assert.match(cookie,/; HttpOnly; Secure; SameSite=Strict$/)
      return {Cookie:cookie.split(';')[0]}
    }
    let courseHeaders = await openCourse()
    const coursePage = await request('/learn/','GET',null,undefined,courseHeaders)
    assert.equal(coursePage.status,200)
    assert.equal(coursePage.headers.get('cache-control'),'no-store')
    const courseHtml = await coursePage.text()
    assert.match(courseHtml,/datapath-academy-staging-[a-f0-9]{64}/)
    const asset = await request('/learn/src/lesson.js','GET',null,undefined,courseHeaders)
    assert.equal(asset.status,200)
    assert.equal(await asset.text(),'export const lesson = 1')
    assert.equal((await request('/learn/src/%2e%2e%2findex.html','GET',null,undefined,courseHeaders)).status,404)
    const signedOut = await request('/api/learning-sign-out','POST',null,'{}',{
      ...courseHeaders,'Content-Type':'application/json'
    })
    assert.equal(signedOut.status,200)
    assert.match(signedOut.headers.get('set-cookie'),/Max-Age=0/)
    assert.equal((await request('/learn/src/lesson.js','GET',null,undefined,courseHeaders)).status,403)
    courseHeaders = await openCourse()
    assert.equal(await (await request('/learn/','GET',null,undefined,courseHeaders)).text(),courseHtml)
    now += 86400000
    assert.equal((await webhook(event,sign(webhookSecret,event))).status,200)
    assert.deepEqual(await (await request('/api/access')).json(),{active:true,expiresAt:expiry})
    assert.equal((await request('/api/create-order','POST')).status,409)
    assert.deepEqual(await (await request('/api/access','GET','bob')).json(),{active:false,expiresAt:null})
    now = start+60*86400000
    assert.deepEqual(await (await request('/api/access')).json(),{active:false,expiresAt:expiry})
    assert.equal((await request('/learn/src/lesson.js','GET',null,undefined,courseHeaders)).status,403)
    assert.equal((await request('/api/learning-session','POST')).status,403)
  } finally {
    await new Promise(resolve => server.close(resolve))
    store.close()
    await rm(course,{recursive:true,force:true})
  }
})

test('mock bank can grant access only when explicitly enabled on a test key',async () => {
  const payment = {id:'pay_bank',order_id:'order_bank',amount:2100,currency:'INR',method:'netbanking',status:'captured'}
  const body = {razorpay_order_id:payment.order_id,razorpay_payment_id:payment.id,
    razorpay_signature:sign(keySecret,payment.order_id+'|'+payment.id)}
  for (const [mockBank,keyId,allowed] of [[true,'rzp_test_fixture',true],[false,'rzp_test_fixture',false],[true,'rzp_live_fixture',false]]) {
    const store = paymentStore(':memory:')
    try {
      store.record(payment.order_id,'learner',Date.now())
      const service = paymentService({store,keySecret,webhookSecret,keyId,mockBank,gateway:{payment:async () => payment}})
      if (allowed) assert.equal((await service.verify('learner',body)).active,true)
      else await assert.rejects(service.verify('learner',body),{status:422})
    } finally {
      store.close()
    }
  }
})

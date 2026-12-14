import {initializeApp} from 'https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js'
import {getAuth,onAuthStateChanged,GoogleAuthProvider,signInWithPopup,signOut}
  from 'https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js'

const signIn = document.querySelector('#sign-in')
const pay = document.querySelector('#pay')
const mockBankButton = document.querySelector('#mock-bank')
const signOutButton = document.querySelector('#sign-out')
const openCourseButton = document.querySelector('#open-course')
const status = document.querySelector('#status')
let script
function loadCheckout() {
  if (!script) script = new Promise((resolve,reject) => {
    const tag = document.createElement('script')
    tag.src = 'https://checkout.razorpay.com/v1/checkout.js'
    tag.onload = resolve
    tag.onerror = () => {
      tag.remove()
      script = undefined
      reject(new Error('Razorpay checkout could not load. Try again.'))
    }
    document.head.append(tag)
  })
  return script
}

async function checkoutJson(response) {
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('The checkout server returned an unexpected page. Reopen the private preview and try again.')
  }
  return response.json()
}

async function initialize() {
  const config = await fetch('/api/config')
  if (!config.ok) throw new Error('Checkout is unavailable.')
  const {firebase,mode,mockBank} = await checkoutJson(config)
  if (mode !== 'test' && mode !== 'live') throw new Error('Checkout is unavailable.')
  const testMode = mode === 'test'
  const auth = getAuth(initializeApp(firebase))
  let paymentPending = false

  async function request(path,body = {}) {
    const user = auth.currentUser
    if (!user) throw new Error('Sign in before continuing.')
    const response = await fetch(path,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({...body,idToken:await user.getIdToken()})
    })
    const result = await checkoutJson(response)
    if (!response.ok) throw new Error(result.error)
    return result
  }

  async function showAccess(user) {
    const result = user ? await request('/api/access') : null
    if (auth.currentUser !== user) return
    pay.hidden = !user || Boolean(result?.active)
    openCourseButton.hidden = !result?.active
    mockBankButton.hidden = !mockBank || pay.hidden
    pay.disabled = mockBankButton.disabled = paymentPending
    status.textContent = result?.active
      ? (testMode ? 'Test access' : 'Access')+' active until '+new Date(result.expiresAt).toLocaleString()+'.'
      : user ? 'Signed in. You can start '+(testMode ? 'a test' : 'your')+' payment.' : 'Sign in to continue.'
  }

  const reportError = error => {status.textContent = error.message || 'Try again.'}
  onAuthStateChanged(auth,user => {
    signIn.disabled = false
    signIn.hidden = Boolean(user)
    signOutButton.hidden = !user
    pay.hidden = mockBankButton.hidden = openCourseButton.hidden = true
    showAccess(user).catch(reportError)
  })
  signIn.addEventListener('click',() => signInWithPopup(auth,new GoogleAuthProvider())
    .catch(() => reportError(new Error('Google sign-in could not finish. Try again.'))))
  signOutButton.addEventListener('click',async () => {
    signOutButton.disabled = openCourseButton.disabled = true
    try {
      const response = await fetch('/api/learning-sign-out',{
        method:'POST',headers:{'Content-Type':'application/json'},body:'{}'
      })
      if (!response.ok) throw new Error('Could not close the course session. Try again.')
      await signOut(auth)
    } catch (error) {
      reportError(error)
    } finally {
      signOutButton.disabled = openCourseButton.disabled = false
    }
  })
  openCourseButton.addEventListener('click',async () => {
    signOutButton.disabled = openCourseButton.disabled = true
    try {
      await request('/api/learning-session')
      window.location.assign('/learn/')
    } catch (error) {
      reportError(error)
    } finally {
      signOutButton.disabled = openCourseButton.disabled = false
    }
  })
  async function openCheckout(method) {
    if (paymentPending) return
    paymentPending = true
    pay.disabled = mockBankButton.disabled = true
    const release = () => {paymentPending = false; pay.disabled = mockBankButton.disabled = false}
    try {
      await loadCheckout()
      const order = await request('/api/create-order',{})
      const blockName = method === 'upi' ? 'Pay with UPI' : 'Mock bank payment'
      const checkout = new window.Razorpay({
        key:order.keyId,order_id:order.order_id,amount:order.amount,currency:order.currency,
        name:'DataPath Academy',description:'60-day access pass'+(testMode ? ' (test)' : ''),
        config:{display:{blocks:{selected:{name:blockName,instruments:[{method}]}},sequence:['block.selected'],preferences:{show_default_blocks:false}}},
        modal:{ondismiss:() => {
          release()
          status.textContent = 'Checkout canceled. You can try again.'
        }},
        async handler(response) {
          status.textContent = 'Verifying payment…'
          try {
            for (let attempt=0;attempt<6;attempt++) {
              const verified = await request('/api/verify-payment',response)
              if (verified.active) {
                await showAccess(auth.currentUser)
                return
              }
              if (!verified.pending) break
              await new Promise(resolve => setTimeout(resolve,2000))
            }
            status.textContent = 'Capture is pending. Reload this page to check your access before retrying.'
          } catch (error) {
            reportError(error)
          } finally {
            release()
          }
        }
      })
      checkout.on('payment.failed',() => {
        status.textContent = 'Payment failed. Retry in Razorpay or close checkout to start again.'
      })
      checkout.open()
    } catch (error) {
      reportError(error)
      release()
    }
  }
  pay.addEventListener('click',() => openCheckout('upi'))
  mockBankButton.addEventListener('click',() => {
    if (mockBank) openCheckout('netbanking')
  })
}

initialize().catch(error => {status.textContent = error.message})

import Razorpay from 'razorpay'
import {PaymentError,paymentId} from './access.mjs'

export function razorpayGateway(keyId,keySecret) {
  const client = new Razorpay({key_id:keyId,key_secret:keySecret})
  client.api.rq.defaults.timeout = 12000

  async function request(operation) {
    try {
      return await operation()
    } catch (error) {
      if (error?.statusCode === 401) {
        throw new PaymentError(502,'Checkout is unavailable because Razorpay rejected the server credentials.')
      }
      throw new PaymentError(500,'Razorpay could not complete the request. Try again.')
    }
  }

  return {
    create:body => request(() => client.orders.create(body)),
    payment:id => {
      if (!paymentId.test(id)) throw new PaymentError(400,'Invalid payment ID.')
      return request(() => client.payments.fetch(id))
    }
  }
}

export function firebaseAuthenticator({apiKey,projectId}) {
  const endpoint = new URL('https://identitytoolkit.googleapis.com/v1/accounts:lookup')
  endpoint.searchParams.set('key',apiKey)
  return async function authenticate(header) {
    const invalid = (message = 'Sign out and sign in with Google again to refresh your checkout session.') =>
      new PaymentError(401,message)
    const match = /^Bearer ([a-zA-Z0-9_.-]{1,8192})$/i.exec(header || '')
    if (!match) throw invalid('The Google session did not reach checkout. Refresh the preview and sign in again.')
    const token = match[1]
    let claims
    try {
      claims = JSON.parse(Buffer.from(token.split('.')[1],'base64url').toString('utf8'))
    } catch { throw invalid() }
    if (claims?.aud !== projectId || claims.iss !== 'https://securetoken.google.com/'+projectId ||
      claims.firebase?.sign_in_provider !== 'google.com' || typeof claims.sub !== 'string') {
      throw invalid('This session does not match the Google sign-in configured for DataPath Academy.')
    }
    // Firebase verifies the same token server-side before these claims are trusted.
    const response = await fetch(endpoint,{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({idToken:token}),signal:AbortSignal.timeout(10000)
    })
    if (response.status === 400 || response.status === 401) throw invalid()
    if (!response.ok) throw new PaymentError(502,'Sign-in verification is unavailable.')
    const account = (await response.json()).users?.[0]
    if (!account?.emailVerified || account.disabled || account.localId !== claims.sub) {
      throw invalid('Use a Google account with a verified email to continue.')
    }
    return account.localId
  }
}

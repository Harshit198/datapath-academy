# Razorpay test checkout

The offer is ₹21 INR for 60 days. A learner signs in with Google, then pays once using UPI. The server adds 60 days after the first verified capture for that order. There is no recurring debit. Active test access is a server-side entitlement for the authenticated learner.

## Set up a test run

1. Create or open the merchant's Razorpay account and switch to Test Mode. Generate a test key ID and secret. Do not use a live key. Set capture behavior to automatic for the test account if the dashboard offers the setting.
2. Use a Firebase project with Google sign-in enabled. Add the test checkout's exact hostname to Authentication → Settings → Authorized domains. Add `localhost` explicitly for a local test if it is not listed. Copy the public web app configuration.
3. Copy `payments/env.example` to `.env`. Set the test values privately and use a writable database path. This server requires Node.js 22.13 or newer. Run `npm run payments:test` and open `http://localhost:8088/`. If localhost resolves to IPv6 only, use an authorized loopback hostname supported by Firebase or set the appropriate local bind address.
4. For webhook testing, use a private staging deployment with an HTTPS URL. Register `/api/razorpay/webhook` for `payment.captured` in Razorpay Test Mode. Use a unique webhook signing secret and configure the same value in staging. The signed checkout callback can also verify capture by querying Razorpay, which supports local tests without an inbound webhook.
5. Test with Razorpay's supported UPI test flow. Confirm the dashboard shows a simulated successful capture and the checkout shows the expected expiry. Check failed and canceled payments and repeat the webhook to confirm access does not extend twice. Run `npm test` for offline tests with a fake payment provider.

### QR-only test checkout

If Razorpay shows only a UPI QR, a real UPI app might reject that sandbox QR. Set `RAZORPAY_TEST_NETBANKING=1` on the private test server to show **Test with mock bank**. Select a bank in Razorpay Test Mode and use the **Success** control on its mock bank page. This checks signed capture and access expiry. UPI still requires its own verification. The backend only permits the mock bank method when enabled with a Razorpay test key.

## Checkout API

- `POST /api/create-order` requires a Firebase bearer token. The server sets the amount to 2100 paise, uses INR and generates the receipt. It returns `order_id`, `amount`, `currency` and the public Razorpay key ID.
- `POST /api/verify-payment` requires the same learner account. Send the three fields returned by Razorpay's success handler. The server verifies the signature and the captured payment before activating access. The private preview places the Firebase ID token in the HTTPS JSON body of each protected request because the preview gateway handles its own Authorization header.

## Production boundary

The test server rejects live keys. Keep the secrets in environment variables, with a private database path and persistent storage. SQLite is intended for this single-instance test server. Hosted GitHub Pages continues to serve the free beta. The test checkout does not lock the public course assets.

Before enabling real payments, deploy the backend with durable storage, protect paid content at its source, and connect access checks to the learner account. Decide how refunds and disputes affect access, configure the verified live webhook and test the merchant's approved payment method and settlement fees. Confirm the live merchant and release settings before accepting any money.

- [Razorpay Standard Checkout](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/)
- [Razorpay webhooks](https://razorpay.com/docs/webhooks/)
- [Firebase Google sign-in](https://firebase.google.com/docs/auth/web/google-signin)
# Private live pilot

Deploy the checkout as a single Node.js 24 HTTPS service with a persistent disk. From the repository root, build with `npm ci && npm run build` and start with `node payments/server.mjs`. Use an approved Razorpay checkout hostname and add that hostname to Firebase Authentication's authorized domains. Keep the public beta on its existing host during the pilot.

Set these values in the hosting provider's private environment settings.

| Variable | Value |
| --- | --- |
| `PAYMENT_MODE` | `live` |
| `PAYMENT_BIND` | `0.0.0.0` |
| `LIVE_PAYMENT_DB` | A new absolute path on the persistent disk, such as `/var/data/payments-live.sqlite` |
| `LIVE_PILOT_UID` | The tester's Firebase Authentication user UID |
| `FIREBASE_WEB_CONFIG` | The Firebase web app configuration as JSON |
| `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` | The Live Mode key pair |
| `RAZORPAY_WEBHOOK_SECRET` | The secret configured for this endpoint in Razorpay |

Enable UPI and automatic capture in Razorpay Live Mode and subscribe the live HTTPS endpoint at `/api/razorpay/webhook` to `payment.captured`. Sign in with the pilot account and pay ₹21 once. Verify the captured payment in Razorpay, reopen checkout to confirm the original 60-day expiry, and open the protected course. A different Google account should be denied before an order is created.

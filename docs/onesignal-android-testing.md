# OneSignal Web Push and Android Chrome Testing

## 1. Required Vercel environment variables

Set these for Production. Use a separate OneSignal app and App API key for
localhost. Public values may also be set for Preview only when its exact origin
has its own OneSignal app:

```text
NEXT_PUBLIC_ONESIGNAL_APP_ID
FIREBASE_PROJECT_ID
FIREBASE_CLIENT_EMAIL
FIREBASE_PRIVATE_KEY
ONESIGNAL_APP_API_KEY
APP_BASE_URL
```

`APP_BASE_URL` must be the canonical HTTPS production origin, for example
`https://wesal.example`, without a route. Keep Firebase Admin values and
`ONESIGNAL_APP_API_KEY` Sensitive. Never prefix them with `NEXT_PUBLIC_`.
Redeploy after changing any variable. Never reuse an App ID across different
origins: OneSignal binds a Web app to its configured origin.

## 2. Find the OneSignal App API Key

Open OneSignal Dashboard, select the Wesal Web app, then open **Settings >
Keys & IDs**. Copy the App API Key into the Vercel
`ONESIGNAL_APP_API_KEY` secret. The App ID from the same screen goes into
`NEXT_PUBLIC_ONESIGNAL_APP_ID`. Do not use an organization key and do not put
the App API Key in browser code.

## 3. Verify service worker URL

After deployment, open:

```text
https://<production-domain>/push/onesignal/OneSignalSDKWorker.js
```

Expected response:

```javascript
importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
```

The response must be `200`, public, same-origin, JavaScript content type, and
must not redirect to login.

## 4. OneSignal dashboard Web configuration

In **Settings > Push & In-App > Web**:

1. Set Site URL to the exact production origin. Match `www` usage exactly.
2. Open Advanced Push Settings.
3. Enable custom service-worker path and filename.
4. Set Path to service worker files to `/push/onesignal/`.
5. Set filename to `OneSignalSDKWorker.js`.
6. Set registration scope to `/push/onesignal/`.
7. Save. Do not configure a competing root-scope worker.

Use a separate OneSignal app for localhost, configure its Site URL as
`http://localhost:3000`, and enable OneSignal's localhost secure-origin option.
Keep its values in an ignored development environment file. The production app
must remain bound to the canonical HTTPS production origin.

## 5. Android Chrome permission test

1. Use normal Android Chrome, not Incognito.
2. Open Android Settings > Apps > Chrome > Notifications and allow them.
3. Open Chrome Site settings for the Wesal domain and reset Notifications if a
   previous denial exists.
4. Sign in as a caregiver.
5. Open `/caregiver/notifications`.
6. Confirm no native prompt appears on page load.
7. Press **تفعيل التنبيهات**.
8. Allow the native Chrome prompt.
9. Confirm **التنبيهات مفعّلة** and
   **حالة اشتراك هذا الجهاز: مشترك**.

If permission was denied, Android or Chrome site settings may need manual
reset; browsers normally do not show the native prompt again automatically.

## 6. Test-notification procedure

1. Keep the caregiver signed in and subscribed.
2. Press **إرسال تنبيه تجريبي لهذا الجهاز**.
3. Confirm the Arabic success message only after the server accepts the push.
4. Confirm the notification appears on this device.
5. Wait at least 60 seconds before repeating; test sends are rate-limited.

The server verifies that the current OneSignal Subscription ID belongs to the
authenticated caregiver before sending.

## 7. Locked-screen real-request test

1. Keep the subscribed caregiver account active on Android Chrome.
2. Put Chrome in the background and lock the device.
3. From the paired patient device, press one request such as **ماء**.
4. Confirm the Firestore request appears in the caregiver inbox.
5. Confirm a push appears while the device is locked.
6. Tap it and unlock the phone.
7. Confirm the browser opens
   `/caregiver/requests/<requestId>` for that exact request.
8. If push fails, confirm the request still exists and live Firestore delivery
   still works.

## 8. Multiple-caregiver test

1. Link one patient to four caregiver accounts.
2. Enable notifications on one device for each caregiver.
3. Send one patient request.
4. Confirm Firestore contains one shared request document with four
   `caregiverUids`.
5. Confirm all four subscribed caregivers receive the alert.
6. Confirm OneSignal delivery uses one message, not four request documents.

## 9. Logout and account-switching test

1. Sign in as caregiver A and enable notifications.
2. Sign out. Send a request linked only to A; the shared browser must not
   receive A's targeted notification after logout.
3. Sign in as caregiver B on the same browser. Confirm OneSignal External ID is
   switched to B.
4. Send requests for A and B. Confirm the shared browser receives only B's.
5. Switch from caregiver to patient mode. Confirm patient mode never asks for
   notification permission or registers a caregiver External ID.
6. Confirm logout does not delete caregiver subscriptions on other devices.

## 10. Common errors

- **Service worker 404 or HTML response:** dashboard path, filename, deployment,
  or MIME type is wrong.
- **Permission denied:** reset Chrome site permission and Android Chrome
  notification permission.
- **SDK unavailable / `ERR_BLOCKED_BY_CLIENT`:** disable the browser extension
  or privacy protection that blocks `cdn.onesignal.com` for this site, then use
  **إعادة التحقق**. Opening the SDK URL directly does not prove that third-party
  subresource loading is allowed.
- **App not configured for web push:** finish Web Push setup for this OneSignal
  app and its exact Site URL.
- **App ID does not match existing apps:** the deployed public App ID belongs
  to another origin or an old deployment; correct the environment and redeploy.
- **Service worker error:** verify the exact worker URL, JavaScript content
  type, and configured scope.
- **State says not subscribed after permission:** verify OneSignal Site URL,
  App ID, HTTPS, worker path, and normal browsing mode.
- **401 from notification API:** Firebase session/token is missing or invalid.
- **403 from test notification:** device Subscription ID is not linked to the
  signed-in caregiver External ID.
- **429:** wait for the persistent rate-limit window.
- **OneSignal accepted no message:** target has no eligible subscribed device.
- **Push opens wrong host:** set `APP_BASE_URL` to the canonical production
  origin and redeploy.
- **Firestore works but push does not:** inspect Vercel Runtime Logs for only
  request ID, status, and category; verify server secrets without printing
  them.

## Remaining identity limitation

OneSignal Token Identity Verification is currently beta. Official OneSignal
documentation lists supported mobile SDKs and says wrapper support is
forthcoming; Web SDK v16 is not listed. Wesal therefore cannot safely enable it
in this phase. Server-side recipients are still derived from trusted Firestore,
but Web External IDs remain unverified at the OneSignal SDK layer. Revisit when
OneSignal officially supports Web identity-verification tokens.

## Automated verification

Run:

```powershell
npm run verify:system
```

The command never prints credentials. It validates the local environment,
Firebase Admin/Auth/Firestore, OneSignal API authentication and origin,
service-worker consistency, authenticated API boundaries, lint, TypeScript,
tests, and the production build. A real browser permission grant, Subscription
ID, and delivered notification still require the Android procedure above.

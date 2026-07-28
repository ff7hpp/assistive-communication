# Security Model

## Scope

Current repository has five external boundaries:

1. Patient and caregiver form input entering Firebase Authentication.
2. Authenticated browser writes entering Cloud Firestore.
3. Firebase Authentication and Firestore responses entering the browser.
4. Firebase ID tokens entering protected notification Route Handlers.
5. Trusted server requests leaving for OneSignal's REST API.

Pairing and request delivery remain enforced directly by Firestore rules.
Firebase Admin is lazy, server-only, and limited to notification verification,
idempotency, and rate limiting. There are no file uploads or payment handlers.

## Assets

- Firebase sessions.
- Caregiver email addresses.
- Patient and caregiver profile documents.
- Role integrity between `users/{uid}` and the role-specific document.
- Short-lived pairing codes and patient-caregiver relationships.
- Request documents and their shared live status.
- OneSignal caregiver External IDs and device Subscription IDs.
- Firebase Admin and OneSignal server credentials.

## Threat model

- **Spoofing:** Firebase Authentication establishes identity.
- **Tampering:** Firestore rules validate ownership, field allowlists, roles,
  immutable identity fields, and server timestamps.
- **Repudiation:** Firestore request documents retain status actors and
  timestamps. Server-only notification claim documents retain safe delivery
  status without credentials.
- **Information disclosure:** Owners read their own profiles. A linked
  caregiver may read the linked patient profile; patient-visible link data
  contains the caregiver name but not email. Caregivers can fetch an exact
  unexpired code but cannot enumerate the collection. Linked caregivers may
  read only requests whose immutable `caregiverUids` contains their UID.
- **Denial of service:** Firebase manages authentication throttling. Six-digit
  codes remain guessable; ten-minute expiry, single use, patient refresh
  invalidation, and denied collection listing reduce exposure but do not
  replace Firebase App Check. Notification routes use persistent per-user rate
  limits.
- **Elevation of privilege:** Clients cannot change profile roles. Role-specific
  profile batches and atomic pairing claims are cross-checked with `getAfter()`
  in Firestore rules. Request rules prevent changing `patientUid`,
  `caregiverUids`, request definition fields, and creation timestamps.
  Notification routes ignore browser recipient/content input, re-read trusted
  Firestore data, verify ownership, and revalidate active relationships.

## Notification protections

- `/api/notifications/request-created` accepts only `requestId`.
- Firebase Admin verifies the ID token and requires
  `request.patientUid == authenticated uid`.
- One persistent `notificationDeliveries/{requestId}` claim prevents duplicate
  sends, including concurrent calls.
- One OneSignal API request targets all verified caregiver External IDs.
- `notificationDeliveries`, `notificationRateLimits`, and
  `notificationTestRateLimits` are blocked from browsers by Firestore's final
  default-deny rule.
- Test notifications accept a Subscription ID only after OneSignal's identity
  lookup proves it belongs to the authenticated caregiver.
- Push failure is recorded separately and never updates or deletes the request.
- Safe failure logs contain request ID, HTTP status, and response category only.

## Browser controls

`next.config.ts` adds:

- clickjacking protection;
- MIME sniffing protection;
- strict referrer and browser feature policies;
- HSTS in production only.

Content Security Policy remains deferred. OneSignal loads its official v16 SDK
and worker from `cdn.onesignal.com` and calls OneSignal APIs. Add and observe a
production report-only policy before enforcement so Firebase and OneSignal
origins are not accidentally blocked.

## OneSignal identity limitation

OneSignal Token Identity Verification is currently beta. Official documentation
lists supported mobile SDKs and says wrapper support is forthcoming; it does
not list Web SDK v16. This release therefore uses unverified Web External IDs.
Server notification recipients remain trusted and verified, but a hostile
browser could attempt to impersonate another External ID at the OneSignal SDK
layer. Enable Web identity verification when OneSignal officially supports it.

## Dependency audit

The runtime dependency tree has no known vulnerability in application code.
The current full `npm audit` reports `GHSA-mh99-v99m-4gvg` through
`minimatch@3` and `brace-expansion@1` inside ESLint tooling. It is development
only and receives fixed project-controlled glob patterns, not user input.

The only published patched `brace-expansion` release is currently `5.0.8`.
ESLint's plugins still require the incompatible `1.x` API, while the automated
force fix proposes a breaking ESLint major upgrade and does not remove every
plugin path. Do not force or vendor an unreviewed compatibility shim. Recheck
the audit when ESLint and its plugins publish compatible patched dependencies.

## Release checks

- Run `npm audit --omit=dev` for runtime exposure.
- Run full `npm audit` and review any development-only exceptions.
- Run lint, typecheck, unit tests, Playwright tests, and production build.
- Verify `.env.local` and private key material are not tracked.
- Deploy Firestore rules and indexes before using real profiles or pairing.
- Verify protected Route Handler authentication, ownership, idempotency, and
  rate limits before release.
- Firebase App Check remains a production hardening step for browser abuse.

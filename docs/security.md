# Security Model

## Scope

Current repository has three external boundaries:

1. Patient and caregiver form input entering Firebase Authentication.
2. Authenticated browser writes entering Cloud Firestore.
3. Firebase Authentication and Firestore responses entering the browser.

There are no application API routes, Firebase Admin consumers, file uploads,
payment handlers, request backend, notification backend, or server-side URL
fetches in this checkout. Pairing is enforced directly by Firestore rules.

## Assets

- Firebase sessions.
- Caregiver email addresses.
- Patient and caregiver profile documents.
- Role integrity between `users/{uid}` and the role-specific document.
- Short-lived pairing codes and patient-caregiver relationships.

## Threat model

- **Spoofing:** Firebase Authentication establishes identity.
- **Tampering:** Firestore rules validate ownership, field allowlists, roles,
  immutable identity fields, and server timestamps.
- **Repudiation:** No sensitive server-side actions exist yet. Audit logging
  must be designed with the future request backend.
- **Information disclosure:** Owners read their own profiles. A linked
  caregiver may read the linked patient profile; patient-visible link data
  contains the caregiver name but not email. Caregivers can fetch an exact
  unexpired code but cannot enumerate the collection.
- **Denial of service:** Firebase manages authentication throttling. Six-digit
  codes remain guessable; ten-minute expiry, single use, patient refresh
  invalidation, and denied collection listing reduce exposure but do not
  replace server-side rate limiting or Firebase App Check.
- **Elevation of privilege:** Clients cannot change profile roles. Role-specific
  profile batches and atomic pairing claims are cross-checked with `getAfter()`
  in Firestore rules.

## Browser controls

`next.config.ts` adds:

- clickjacking protection;
- MIME sniffing protection;
- strict referrer and browser feature policies;
- HSTS in production only.

Content Security Policy is intentionally deferred. Current Firebase flows can
be tested, but OneSignal is explicitly outside this release and its required
script, worker, frame, and network sources are not yet known or testable. Add a
report-only policy first when OneSignal work begins, verify both integrations,
then enforce it.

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
- Treat API authentication, role checks, request rate limiting, and CORS as not
  applicable until protected Route Handlers exist. Rate limiting or App Check
  remains a production hardening step for code guessing and any future request
  backend.

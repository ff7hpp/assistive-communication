# Firebase Authentication and Profiles

## Architecture

The app uses the official Firebase browser SDK. `AuthProvider` subscribes to
`onAuthStateChanged`, restores the Firebase session, and reads the signed-in
user's `users/{uid}` document.

Route guards are client-side navigation controls. They do not replace
authorization. `firestore.rules` is the enforcement boundary for profile data.

## Authentication flows

Before sign-in, the browser tries local Firebase Auth persistence. If local
storage is unavailable, it falls back to session persistence. A storage failure
is logged safely but never blocks the sign-in request.

### Patient

1. Wait for Firebase Authentication session restoration.
2. If the restored anonymous user already has both profile documents, continue
   directly to `/patient` without writing them again.
3. Otherwise validate the name with Zod and sign in anonymously only when no
   user is already authenticated.
4. Read `users/{uid}` and `patients/{uid}` in a Firestore transaction.
5. Create only the missing document, or both documents for a first-time user.
6. Reload the complete profile and continue to `/patient` only after the
   transaction succeeds.

The transaction preserves an existing document's `createdAt`, role, ownership,
and display name. A later intentional name change updates only `displayName`
and `updatedAt` in both documents.

### Caregiver registration

1. Validate name, email, password, and confirmation with Zod.
2. Create an Email/Password Firebase account.
3. Set the Firebase Auth display name.
4. Atomically create `users/{uid}` and `caregivers/{uid}`.
5. Continue to `/caregiver/notifications`.

If profile creation fails, the newly created Firebase Auth account is deleted
when possible so an orphaned login is not left behind.

### Caregiver login and logout

Login requires Email/Password credentials and a `users/{uid}` document whose
role is `caregiver`. The existing settings logout action signs out through
Firebase Auth. After session restoration and caregiver profile loading,
OneSignal receives the Firebase UID as External ID. Logout and account
switching call `OneSignal.logout()` before Firebase sign-out. Anonymous patients
never call `OneSignal.login`.

## Firestore documents

### `users/{uid}`

- `role`: `patient` or `caregiver`
- `displayName`
- `email`: caregivers only
- `createdAt`
- `updatedAt`

### `patients/{uid}`

- `authUid`
- `displayName`
- `active`
- `createdAt`
- `updatedAt`

### `caregivers/{uid}`

- `authUid`
- `displayName`
- `email`
- `createdAt`
- `updatedAt`

All timestamps use Firestore server timestamps. Passwords are stored only by
Firebase Authentication and are never written to Firestore.

### `pairingCodes/{code}`

- `uid`: patient UID
- `createdAt`
- `expiresAt`: no more than ten minutes after creation
- `used`: initially `false`
- `usedBy` and `usedAt`: added only by a successful atomic claim

### `patientCaregiverLinks/{patientUid}_{caregiverUid}`

- `patientUid`
- `caregiverUid`
- `caregiverDisplayName`
- `pairingCode`
- `active`
- `createdAt`
- `updatedAt`

Generating a code atomically deletes that patient's older unused codes. A
caregiver transaction reads the exact code and their own profile, creates the
deterministic relationship, and marks the code used. The transaction commits
only when every write is permitted.

### `requests/{requestId}`

- `patientUid`
- `patientDisplayName`
- `caregiverUids`: active caregiver UID snapshot at creation time
- `buttonId`
- `label`
- `text`
- `status`: `new`, `acknowledged`, or `completed`
- `idempotencyKey`
- `createdAt`
- `updatedAt`
- `acknowledgedAt`, `acknowledgedBy`, `acknowledgedByName`
- `completedAt`, `completedBy`, `completedByName`

The patient creates exactly one request document per submitted request. A newly
linked caregiver receives future requests but does not automatically gain
access to older request documents because `caregiverUids` is immutable.

After request creation, the patient calls an authenticated server route with
only `requestId`. Firebase Admin verifies the ID token, loads the trusted
request, confirms ownership, revalidates active relationships, and sends one
OneSignal message to all verified caregiver UIDs.

## Security rules

The rules:

- deny unauthenticated access;
- restrict each document to the matching authenticated UID;
- validate allowed fields and basic field types;
- require the role-specific document to match `users/{uid}`;
- prevent role, auth UID, email, active state, and creation timestamp changes;
- require patient name updates to keep `users/{uid}` and `patients/{uid}`
  synchronized;
- permit an owner to read either patient profile document so an interrupted
  first-time setup can recover the missing half;
- deny deletes and all unspecified collections.
- allow patients to own and replace only their unused pairing codes;
- allow caregivers to read only an exact active code, never list codes;
- require relationship creation and code consumption in the same atomic write;
- allow each participant to read active relationship documents;
- allow a linked caregiver to read only the linked patient profile;
- allow patients to create request documents only for themselves and only with
  linked active caregivers;
- allow linked caregivers to read requests where their UID is in
  `caregiverUids`;
- keep `patientUid`, `caregiverUids`, request definition fields, and creation
  timestamp immutable;
- allow caregiver status transitions from `new` to `acknowledged` to
  `completed` only.

Patient profile recovery uses a Firestore transaction; caregiver registration
uses a batch. Rules use `getAfter()` to validate matching profile state before
either atomic write commits.

Firestore evaluates each `serverTimestamp()` transform as `request.time`.
Keeping that equality check ensures clients cannot choose arbitrary creation
timestamps; it does not block anonymous owners. Verify the real rules contract
against the Firestore emulator with:

```powershell
npm run test:rules
```

## Manual Firebase steps

1. Select or create the Firebase project.
2. Enable Anonymous Authentication.
3. Enable Email/Password Authentication.
4. Create a Cloud Firestore database in the intended region.
5. Confirm the public web configuration names exist in `.env.local`.
6. Install/login to Firebase CLI and select the intended project locally.
7. Deploy rules and indexes:

   ```powershell
   firebase deploy --only firestore
   ```

8. For production abuse resistance, configure Firebase App Check or add a
   trusted rate-limited claim endpoint in a later backend phase. The current
   client-only six-digit contract cannot enforce per-device attempt limits.

No `.firebaserc` is committed, so the project selection remains local. Vercel
deployment instructions are in `docs/vercel-deployment.md`; deployment does not
enable billing.

## Android LAN testing

Start Next.js on all local interfaces:

```powershell
npm run dev:lan
```

Open `http://<computer-lan-ip>:3000` on Android Chrome while both devices use
the same network. HTTP on a private IP is normally not a secure context, but
anonymous and email/password Firebase methods do not use an OAuth redirect.
`next.config.ts` allows the current development host (`192.168.1.139`) so
Next.js can hydrate the page over LAN. If the computer LAN address changes,
replace that value in `allowedDevOrigins` and restart the development server.
The development-only failure panel reports hostname, secure-context state,
configuration presence booleans, stage, and safe error codes. It never reports
configuration values, tokens, or passwords.

Firebase Authorized Domains normally do not need the private IP for the
anonymous or email/password methods used here. They are required for OAuth
popup/redirect flows. If the safe error is `auth/unauthorized-domain`, add the
exact hostname in Firebase Console under Authentication > Settings >
Authorized domains.

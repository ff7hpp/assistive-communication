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

1. Validate the name with Zod.
2. Sign in with Firebase Anonymous Authentication.
3. Atomically create `users/{uid}` and `patients/{uid}`.
4. Load the profile and continue to `/patient`.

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
Firebase Auth.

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

## Security rules

The rules:

- deny unauthenticated access;
- restrict each document to the matching authenticated UID;
- validate allowed fields and basic field types;
- require the role-specific document to match `users/{uid}`;
- prevent role, auth UID, email, and creation timestamp changes;
- deny deletes and all unspecified collections.

The profile pairs are written with a Firestore batch. Rules use `getAfter()` to
validate the corresponding `users/{uid}` role before the batch commits.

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

No `.firebaserc` is committed, so the project selection remains local. This
phase does not deploy Firebase or Vercel and does not enable billing.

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

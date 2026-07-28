# Phase 1 Implementation Plan

## Outcome

Recreate the approved Arabic Stitch interface as a responsive, accessible
Next.js App Router application using typed mock data only.

## Boundaries

- No Firebase, OneSignal, API routes, authentication, databases, IndexedDB,
  service workers, or backend behavior.
- Preserve `/design` byte-for-byte.
- Use exact six canonical patient requests.
- Do not claim visual parity without opening the rendered screen.

## Implementation order

1. Capture design inventory, conflicts, routes, components, and durable rules.
2. Add local Arabic font, approved icon implementation, tests, and scripts.
3. Build semantic CSS tokens, typed domain models, and mock data.
4. Build reusable UI/shared components.
5. Implement patient routes and one-tap simulated request states.
6. Implement caregiver shells, forms, dashboards, lists, details, and states.
7. Add component tests and Playwright route/state smoke tests.
8. Run lint, typecheck, component tests, Playwright tests, and production build.
9. Capture required viewport screenshots and compare against Stitch references.
10. Review diff, fix required findings, and create the authorized commit.

## Checkpoints

- Foundation: typecheck and lint pass after shared components.
- Patient: 1280×800 and 800×1280 grids fit without scrolling.
- Caregiver: 360×800, 412×915, and 1440×900 layouts render without overflow.
- Final: all required routes return 200, console stays clean, screenshots exist,
  automated checks pass, and `/design` hashes remain unchanged.

## Risks and mitigations

- Missing source screenshots: document them and compare against HTML structure.
- Conflicting token docs: follow authority order in `AGENTS.md`.
- Arabic copy drift: import canonical request constants everywhere.
- Large client bundle: keep route pages and noninteractive UI as Server
  Components; isolate interaction.
- External asset failure: bundle fonts/icons locally; no runtime design CDN.

---

# Phase 3 Implementation Plan

## Outcome

Add Firebase browser authentication and atomic owner profiles without changing
the approved Stitch interface.

## Boundaries

- Public entry routes: `/patient/setup`, `/caregiver/login`, and
  `/caregiver/register`.
- All other patient and caregiver routes require the matching `users/{uid}`
  role.
- Firestore rules are the data authorization boundary; client guards only
  prevent incorrect navigation.
- No Admin SDK, pairing, links, request backend, OneSignal, offline queue, or
  deployment.

## Implementation order

1. Add Firebase and Zod.
2. Add validated client initialization and auth-session provider.
3. Add atomic patient and caregiver profile writers.
4. Connect patient setup, caregiver registration, login, and logout.
5. Add role guards and Arabic loading/error states.
6. Add owner-only rules and an empty indexes configuration.
7. Test validation/error logic, run all required checks, and document manual
   Firebase setup.

---

# Family Pairing Implementation

## Outcome

Connect the approved pairing screens to short-lived Firestore codes and
patient-caregiver relationships without implementing request delivery.

## Incremental slices

1. Generate and refresh one six-digit patient code valid for ten minutes.
2. Let a caregiver atomically consume a valid unused code and create one
   deterministic relationship.
3. Load real active linked-family lists for both roles.

Each slice is covered by unit/component tests. Firestore emulator tests enforce
ownership, expiry, single use, atomic creation, participant reads, and denied
public access.

---

# Caregiver Web Push Implementation

## Outcome

Add OneSignal Web Push as an optional caregiver alert channel while preserving
the shared Firestore request as the source of truth.

## Boundaries

- OneSignal initializes client-side once with a dedicated worker scope.
- Only caregivers may opt in; patient screens never request permission.
- Firebase UID is the caregiver OneSignal External ID.
- Protected Node.js routes verify Firebase ID tokens and trusted Firestore data.
- Persistent server-only claims prevent duplicate request notifications and
  rate-limit request/test calls.
- Push failure never rolls back, updates, or deletes a Firestore request.
- No offline queue, background request creation, or unrelated PWA work.

# Component Map

## UI

- `Button` — shared primary, secondary, ghost, and danger controls.
- `LoadingSkeleton` — accessible content placeholder.
- `EmptyState` — reusable empty collection feedback.
- `ErrorState` — reusable error and retry surface.
- `SuccessState` — reusable success message.
- `Toast` — transient `role="status"` feedback.
- `ConfirmDialog` — accessible native dialog confirmation.

## Shared

- `AppHeader` — compact RTL product header.
- `BrandMark` — approved blue rounded brand symbol.
- `StatusBadge` — icon + Arabic status term + semantic color.
- `ConnectionBadge` — connected/offline indicator.
- `OfflineBanner` — persistent offline warning.
- `NotificationBanner` — notification permission warning.
- `CodeInput` — six accessible numeric cells.
- `PairingCodeCard` — patient pairing code presentation.
- `StatePreview` — loading, empty, error, and offline mock states.

## Patient

- `PatientRequestCard` — one canonical request action.
- `PatientRequestGrid` — exact six-card responsive layout.
- `PatientHome` — owns simulated request state.
- `RequestStatusOverlay` — sending, success, failure, offline.
- `CaregiverProfileCard` — linked caregiver identity and availability.

## Caregiver

- `CaregiverShell` — mobile header/navigation and desktop side rail.
- `CaregiverBottomNavigation` — four labeled mobile destinations.
- `CaregiverRequestCard` — patient, request, time, status, actions.
- `PatientProfileCard` — linked patient state and latest request.
- `DashboardMetric` — dashboard count card.
- `ActivityTimeline` — typed request history.

## Data boundaries

- `src/constants/patient-requests.ts` owns request labels, messages, colors, and
  icons.
- `src/types/index.ts` owns request, patient, caregiver, status, and activity
  types.
- `src/data/mock-data.ts` owns all phase-1 mock entities.
- Route pages compose components; they do not duplicate domain constants.

## Authentication

- `AuthProvider` — restores Firebase Auth state and loads `users/{uid}`.
- `RoleGuard` — redirects authenticated users away from the wrong role area.
- `PatientSetupForm` — validates the name, signs in anonymously, and creates
  `users/{uid}` plus `patients/{uid}` atomically.
- `CaregiverRegisterForm` — validates fields, creates the Firebase account, and
  creates `users/{uid}` plus `caregivers/{uid}` atomically.
- `CaregiverLoginForm` — signs in only accounts with a caregiver profile.
- `LogoutButton` — ends the Firebase session from the existing settings action.
- `src/lib/firebase/client.ts` — lazy singleton Firebase Auth/Firestore clients
  from public environment variables.

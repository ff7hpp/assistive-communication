# Route Map

## Public

| Route | Screen | Primary actions |
| --- | --- | --- |
| `/` | Welcome and role selection | Patient setup, caregiver login |
| `/switch-account` | Account and role switching | Continue current role, sign out, return to role selection |
| `/patient/setup` | First-time setup | Anonymous sign-in and patient profile creation |
| `/caregiver/login` | Login | Email/password caregiver sign-in |
| `/caregiver/register` | Registration | Account and caregiver profile creation |

## Patient

| Route | Screen | Static behavior |
| --- | --- | --- |
| `/patient` | Six-request home | Authenticated patient; one-tap Firestore request flow |
| `/patient?preview=sending` | Preparing overlay | Local-only development preview |
| `/patient?preview=success` | Selected request overlay | Explicitly local-only preview |
| `/patient?preview=failure` | Failure overlay | Development preview |
| `/patient?preview=offline` | Offline overlay | No saved or delivered request |
| `/patient/pairing` | Six-digit pairing code | Generate and refresh a ten-minute code |
| `/patient/settings` | User preferences | Linked caregivers, new link, account switching |
| `/patient/caregivers` | Linked family members | Real active relationships or empty state |
| `/patient/install` | Installation guide | Android steps |

## Caregiver

| Route | Screen | Static behavior |
| --- | --- | --- |
| `/caregiver/notifications` | Notification settings | Real permission, subscription, and test-push controls |
| `/caregiver/dashboard` | Responsive dashboard | Honest empty state; mobile cards and desktop side rail |
| `/caregiver/pair` | Pair-code entry | Atomically claim a valid patient code |
| `/caregiver/patients` | Linked people | Real active relationships or empty state |
| `/caregiver/patients/[id]` | User details | Honest unavailable state without linked data |
| `/caregiver/requests` | Requests inbox | Live authorized requests from linked patients |
| `/caregiver/requests/[id]` | Request details | Live request status and caregiver actions |
| `/caregiver/settings` | Caregiver settings | Linked people, new link, account switching, logout |
| `/caregiver/install` | Installation guide | Android steps |

State previews use `?state=loading|empty|error|offline` where applicable.
Development fixtures are available only in local development with
`?preview=development`; they are clearly labeled and never appear by default.
Notification APIs:

- `POST /api/notifications/request-created`: Firebase patient token, trusted
  request lookup, persistent idempotency, one shared caregiver push.
- `POST /api/notifications/test`: Firebase caregiver token, current-device
  subscription ownership check, persistent rate limit.

Every patient route except setup requires a `patient` profile. Every caregiver
route except login and registration requires a `caregiver` profile.

# Route Map

## Public

| Route | Screen | Primary actions |
| --- | --- | --- |
| `/` | Welcome and role selection | Patient setup, caregiver login |
| `/patient/setup` | First-time setup | Anonymous sign-in and patient profile creation |
| `/caregiver/login` | Login | Email/password caregiver sign-in |
| `/caregiver/register` | Registration | Account and caregiver profile creation |

## Patient

| Route | Screen | Static behavior |
| --- | --- | --- |
| `/patient` | Six-request home | Authenticated patient; one-tap simulated send flow |
| `/patient?preview=sending` | Preparing overlay | Local-only development preview |
| `/patient?preview=success` | Selected request overlay | Explicitly local-only preview |
| `/patient?preview=failure` | Failure overlay | Development preview |
| `/patient?preview=offline` | Offline overlay | No saved or delivered request |
| `/patient/pairing` | Six-digit pairing preview | Clearly unavailable backend, back |
| `/patient/settings` | User preferences | Sound, speech, and visual toggles |
| `/patient/caregivers` | Linked family members | Honest empty state until linking exists |
| `/patient/install` | Installation guide | Android steps |

## Caregiver

| Route | Screen | Static behavior |
| --- | --- | --- |
| `/caregiver/notifications` | Future notifications notice | No permission or delivery claim |
| `/caregiver/dashboard` | Responsive dashboard | Honest empty state; mobile cards and desktop side rail |
| `/caregiver/pair` | Pair-code entry | Six inputs and clear unavailable message |
| `/caregiver/patients` | Linked people | Honest empty state until linking exists |
| `/caregiver/patients/[id]` | User details | Honest unavailable state without linked data |
| `/caregiver/requests` | Requests inbox | Honest empty state until request delivery exists |
| `/caregiver/requests/[id]` | Request details | Honest unavailable state without stored requests |
| `/caregiver/settings` | Caregiver settings | Valid links to install/onboarding |
| `/caregiver/install` | Installation guide | Android steps |

State previews use `?state=loading|empty|error|offline` where applicable.
Development fixtures are available only in local development with
`?preview=development`; they are clearly labeled and never appear by default.
Pairing, request delivery, and notifications remain intentionally unavailable.

Every patient route except setup requires a `patient` profile. Every caregiver
route except login and registration requires a `caregiver` profile.

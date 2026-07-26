# Route Map

## Public

| Route | Screen | Primary actions |
| --- | --- | --- |
| `/` | Welcome and role selection | Patient setup, caregiver login |

## Patient

| Route | Screen | Static behavior |
| --- | --- | --- |
| `/patient/setup` | First-time setup | Enter display name, continue |
| `/patient` | Six-request home | One-tap simulated send flow |
| `/patient?preview=sending` | Sending overlay | Development preview |
| `/patient?preview=success` | Success overlay | Development preview |
| `/patient?preview=failure` | Failure overlay | Development preview |
| `/patient?preview=offline` | Offline queued overlay | Development preview |
| `/patient/pairing` | Six-digit pairing code | Refresh mock code, back |
| `/patient/settings` | Patient preferences | Mock sound/flash toggles |
| `/patient/caregivers` | Linked caregivers | Cards, empty preview |

## Caregiver

| Route | Screen | Static behavior |
| --- | --- | --- |
| `/caregiver/login` | Login | Form navigation to dashboard |
| `/caregiver/register` | Registration | Form navigation to onboarding |
| `/caregiver/notifications` | Permission onboarding | Default and denied states |
| `/caregiver/dashboard` | Responsive dashboard | Mobile cards, desktop side rail |
| `/caregiver/pair` | Pair-code entry | Six inputs and success preview |
| `/caregiver/patients` | Linked patients | Cards plus empty state preview |
| `/caregiver/patients/[id]` | Patient details | Profile and recent activity |
| `/caregiver/requests` | Requests inbox | Status filters and state previews |
| `/caregiver/requests/[id]` | Request details | Mock acknowledge/complete actions |
| `/caregiver/settings` | Caregiver settings | Valid links to install/onboarding |
| `/caregiver/install` | Installation guide | Android steps |

State previews use `?state=loading|empty|error|offline` where applicable.
Pairing success uses `/caregiver/pair?state=success`; denied notifications use
`/caregiver/notifications?state=denied`.

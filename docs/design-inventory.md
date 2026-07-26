# وصال Design Inventory

## Authority and inspection

Inspected on 2026-07-27:

- `design/DESIGN.md`
- `design/README.md`
- `design/figma-link.txt`
- all 24 Stitch `code.html` files
- all 24 Stitch `screen.png` files
- three supporting Stitch design documents
- original ZIP contents and extracted-file hashes

All 51 extracted ZIP files match the source ZIP byte-for-byte.

## Approved screen inventory

| Stitch screen | Visual reference | Intended route/state |
| --- | --- | --- |
| `welcome_to_wesal` | valid 1600×1280 screenshot | `/` |
| `patient_home_landscape_1` | valid 1600×1280 screenshot | `/patient` landscape |
| `patient_home_landscape_2` | screenshot invalid; HTML available | `/patient` alternate landscape reference |
| `patient_home_portrait` | screenshot invalid; HTML available | `/patient` portrait |
| `sending_request` | valid 706×1600 screenshot | `/patient?preview=sending` |
| `request_sent_successfully` | valid 706×1600 screenshot | `/patient?preview=success` |
| `sending_failed` | valid 1600×1280 screenshot | `/patient?preview=failure` |
| `patient_home_landscape_3` | valid 1600×1280 screenshot | `/patient?preview=offline` |
| `patient_pairing_code` | valid 1600×1280 screenshot | `/patient/pairing` |
| `patient_settings` | valid 1600×1280 screenshot | `/patient/settings` |
| `linked_caregivers` | valid 1600×1280 screenshot | `/patient/caregivers` |
| `caregiver_registration` | valid 706×1600 screenshot | `/caregiver/register` |
| `caregiver_login` | valid 706×1600 screenshot | `/caregiver/login` |
| `notification_permissions` | valid 706×1600 screenshot | `/caregiver/notifications` |
| `notifications_denied` | valid 706×1600 screenshot | `/caregiver/notifications?state=denied` |
| `caregiver_dashboard_mobile` | screenshot invalid; HTML available | `/caregiver/dashboard` mobile |
| `caregiver_dashboard_desktop` | screenshot invalid; HTML available | `/caregiver/dashboard` desktop |
| `enter_pairing_code` | valid 706×1600 screenshot | `/caregiver/pair` |
| `pairing_successful` | valid 706×1600 screenshot | `/caregiver/pair?state=success` |
| `requests_inbox` | valid 487×1307 screenshot | `/caregiver/requests` |
| `request_details` | valid 693×1600 screenshot | `/caregiver/requests/[id]` |
| `linked_patients` | valid 487×1105 screenshot | `/caregiver/patients` |
| `caregiver_settings` | valid 706×1600 screenshot | `/caregiver/settings` |
| `how_to_install` | valid 706×1600 screenshot | `/caregiver/install` |

## Missing or conflicting design material

- `design/figma-link.txt` is empty.
- `design/screenshots/**` contains only `.gitkeep` files.
- Four Stitch PNGs contain the literal 28-byte text
  `<FIFE Image failed to fetch>`: both caregiver dashboards,
  `patient_home_landscape_2`, and `patient_home_portrait`.
- No dedicated Stitch screen exists for `/patient/setup` or
  `/caregiver/patients/[id]`; these use the nearest approved shell and tokens.
- No dedicated visual exists for caregiver loading, empty, error, or offline
  states; reusable approved card/banner patterns are used.
- Root `DESIGN.md` uses primary `#0058be`; final-audit notes use `#3b82f6`.
  Root `DESIGN.md` wins for brand controls. Request water remains `#3b82f6`.
- Stitch portrait patient messages differ from the approved canonical request
  wording. Current requirements win.
- Stitch caregiver examples include medicine, movement, television, and bed
  adjustment. Phase 1 mock data uses only the six canonical request identities.
- Stitch uses Material Symbols through remote Google Fonts and contains four
  remote generated images. Production code uses locally installed icon/font
  assets or accessible CSS avatars so runtime does not depend on Stitch URLs.

## Stable visual rules

- Background: soft cool white `#f8f9ff`; white interactive surfaces.
- Brand control color: `#0058be`; warm amber secondary.
- Typeface: Noto Sans Arabic, weights 400–700.
- Patient cards: huge rounded surfaces, soft ambient shadow, colored top edge,
  icon + label + exact phrase.
- Patient grid: 3×2 landscape, 2×3 portrait, no target-size scrolling.
- Patient touch target: minimum 96×96px.
- Caregiver controls: minimum 48px.
- Mobile caregiver navigation: requests, patients, notifications, settings.
- Desktop caregiver navigation: fixed right rail.
- Status always combines icon, text, and color.

## Canonical request identities

1. ماء — أريد ماء من فضلك — blue — `water_drop`
2. طعام — أريد أن آكل — orange — `restaurant`
3. الحمام — أريد الذهاب إلى الحمام — purple — `wc`
4. ألم — أشعر بألم — red — `monitoring`
5. مساعدة — أحتاج إلى مساعدة — amber — `front_hand`
6. تعال إليّ — أريدك أن تأتي إليّ — green — `notifications_active`

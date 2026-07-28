# Codex Project Instructions

## Current release

Production candidate includes Firebase Authentication, Firestore profiles,
patient-caregiver pairing, real-time requests, and caregiver OneSignal Web
Push. Patient setup uses anonymous authentication. Caregivers use
email/password authentication. Firebase Admin is server-only and limited to
authenticated notification routes.

Do not add offline queues, IndexedDB, billing changes, or unrelated backend
features without a new explicit phase. Vercel may deploy only the verified
feature set; never claim missing backends work.

## Design authority

All approved design files live under `/design`. Before changing UI, read
`/design/DESIGN.md`, inspect the Stitch export and screenshots, then check
`/docs/design-inventory.md`.

Authority order:

1. Current user requirements
2. `/design/DESIGN.md`
3. Approved screenshots
4. Stitch HTML and supporting design documents

Do not redesign colors, typography, icons, page structure, spacing, Arabic
wording, navigation, or component appearance. Stitch HTML is reference material,
not production code.

Never modify original files under `/design`.

## Product rules

- Product name: `وصال`.
- Arabic is default: `lang="ar"` and `dir="rtl"`.
- Patient target: 10-inch Android tablet, portrait and landscape.
- Patient home has exactly six requests, in the canonical order stored in
  `src/constants/patient-requests.ts`.
- Never duplicate patient request labels, messages, colors, or icon names.
- Patient request flow is one tap: sending, result, then return home.
- Patient home has no navigation bar. Settings remains a quiet utility action.
- Caregiver UI supports Android phone and desktop layouts.
- Never use color alone for status.

## Engineering rules

- Use Next.js App Router, strict TypeScript, and Tailwind CSS.
- Prefer React Server Components. Add Client Components only for interaction.
- Use semantic design tokens from `src/app/globals.css`; do not scatter raw
  colors through components.
- Use semantic HTML, visible focus, Arabic accessible names, keyboard support,
  large touch targets, and reduced-motion support.
- Keep route pages thin. Put reusable UI under `src/components`.
- Keep non-profile mock entities typed under `src/types` and `src/data`.
- Keep Firebase browser initialization under `src/lib/firebase`; never
  hard-code configuration or print `.env.local`.
- Treat Firestore rules, not client route guards, as the authorization boundary.
- Keep `/patient/setup`, `/caregiver/login`, and `/caregiver/register` public;
  require the matching profile role for every other role route.
- Do not add secrets, paid services, or placeholder lorem ipsum.
- Keep every navigation link valid.

## Verification

Before completion:

- Run `npm run lint`.
- Run `npm run typecheck`.
- Run component tests.
- Run Playwright public-auth and signed-out route-guard smoke tests.
- Run `npm run build`.
- Open and visually inspect public auth screens at their specified viewports.
- Save implementation screenshots under `output/playwright/`.
- Report missing source assets and unverified differences honestly.
- Commit only when explicitly authorized.

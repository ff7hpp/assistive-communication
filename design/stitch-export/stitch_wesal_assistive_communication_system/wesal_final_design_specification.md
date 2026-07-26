# وصال (Wesal) - Design System & UX Documentation (Final Audit v1.0)

## Design Tokens

### Colors (Semantic)
- **color-brand-primary**: #3B82F6 (Calm Blue - Trust & Stability)
- **color-brand-secondary**: #F59E0B (Amber - Assistance)
- **color-surface-default**: #F8F9FF (Soft Neutral Background)
- **color-surface-container**: #FFFFFF (Pure White Cards)
- **color-status-success**: #10B981 (Green)
- **color-status-error**: #EF4444 (Red)
- **color-status-warning**: #F59E0B (Amber)
- **color-status-offline**: #6B7280 (Gray)

### Request Identities (Consistent Order & Identity)
1. **ماء (Water)**: Blue (#3B82F6) | Icon: `water_drop` | Phrase: "أريد ماء من فضلك"
2. **طعام (Food)**: Orange (#F97316) | Icon: `restaurant` | Phrase: "أريد أن آكل"
3. **الحمام (Bathroom)**: Purple (#8B5CF6) | Icon: `wc` | Phrase: "أريد الذهاب إلى الحمام"
4. **ألم (Pain)**: Red (#EF4444) | Icon: `monitoring` | Phrase: "أشعر بألم"
5. **مساعدة (Help)**: Amber (#F59E0B) | Icon: `front_hand` | Phrase: "أحتاج إلى مساعدة"
6. **تعال إليّ (Come to Me)**: Green (#10B981) | Icon: `notifications_active` | Phrase: "أريدك أن تأتي إليّ"

### Typography (Noto Sans Arabic)
- **Patient Interface**: Headlines (48px+), Labels (24px+), Phrases (18px+)
- **Caregiver Interface**: Headlines (32px), Body (16px), Labels (14px)
- **Accessibility**: High contrast (WCAG AA), No small/thin fonts.

### Spacing & Radius
- **Touch Target**: Minimum 96x96px for patient buttons.
- **Radius**: Standard 16px (Round Eight equivalent for containers).
- **Grid Gap**: 32px for patient interface to prevent accidental taps.

## Component Library
- **PatientRequestCard**: Large 3x2 grid item, 1:1 aspect ratio, color-coded border.
- **CaregiverRequestItem**: Horizontal list item with status badge and patient avatar.
- **StatusBadge**: Rounded capsule with icon + text (New, Responding, Completed).
- **RoleSelector**: Large vertical buttons for "I am a User" vs "I am a Caregiver".
- **TopAppBar**: Minimalist (Patient) vs Functional (Caregiver).
- **BottomNavBar**: Mobile caregiver navigation with 4 tabs.
- **SideNavBar**: Desktop caregiver navigation (RTL).

## User Flows & States
- **Normal Flow**: Request Home -> Sending -> Success -> Home.
- **Error/Offline**: Request Home -> Offline Banner/State -> Manual Retry.
- **Caregiver Flow**: Dashboard -> Request Detail -> Acknowledge -> Completed.

## Accessibility Rules
- **Redundancy**: Always use Color + Icon + Text together.
- **Contrast**: 4.5:1 minimum ratio for all text.
- **Focus**: High-visibility focus rings for keyboard/switch access.
- **RTL**: Full Arabic RTL support across all responsive breakpoints.

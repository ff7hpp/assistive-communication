---
name: Wesal Design System
colors:
  surface: '#f8f9ff'
  surface-dim: '#d0dbed'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e6eeff'
  surface-container-high: '#dee9fc'
  surface-container-highest: '#d9e3f6'
  on-surface: '#121c2a'
  on-surface-variant: '#424754'
  inverse-surface: '#27313f'
  inverse-on-surface: '#eaf1ff'
  outline: '#727785'
  outline-variant: '#c2c6d6'
  surface-tint: '#005ac2'
  primary: '#0058be'
  on-primary: '#ffffff'
  primary-container: '#2170e4'
  on-primary-container: '#fefcff'
  inverse-primary: '#adc6ff'
  secondary: '#855300'
  on-secondary: '#ffffff'
  secondary-container: '#fea619'
  on-secondary-container: '#684000'
  tertiary: '#5a5c5e'
  on-tertiary: '#ffffff'
  tertiary-container: '#737577'
  on-tertiary-container: '#fcfcfe'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d8e2ff'
  primary-fixed-dim: '#adc6ff'
  on-primary-fixed: '#001a42'
  on-primary-fixed-variant: '#004395'
  secondary-fixed: '#ffddb8'
  secondary-fixed-dim: '#ffb95f'
  on-secondary-fixed: '#2a1700'
  on-secondary-fixed-variant: '#653e00'
  tertiary-fixed: '#e1e2e4'
  tertiary-fixed-dim: '#c5c6c8'
  on-tertiary-fixed: '#191c1e'
  on-tertiary-fixed-variant: '#444749'
  background: '#f8f9ff'
  on-background: '#121c2a'
  surface-variant: '#d9e3f6'
typography:
  headline-lg:
    fontFamily: Noto Sans Arabic
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 60px
  headline-md:
    fontFamily: Noto Sans Arabic
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-sm:
    fontFamily: Noto Sans Arabic
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Noto Sans Arabic
    fontSize: 20px
    fontWeight: '500'
    lineHeight: 30px
  body-md:
    fontFamily: Noto Sans Arabic
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  label-lg:
    fontFamily: Noto Sans Arabic
    fontSize: 16px
    fontWeight: '700'
    lineHeight: 24px
    letterSpacing: 0.02em
  headline-lg-mobile:
    fontFamily: Noto Sans Arabic
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-md-mobile:
    fontFamily: Noto Sans Arabic
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  touch-target-min: 96px
  gutter: 24px
  margin-mobile: 16px
  margin-tablet: 40px
  stack-gap: 16px
  grid-gap: 24px
---

## Brand & Style

The design system is centered on the concept of "reassured connection." It prioritizes an atmosphere of calm and extreme simplicity to reduce cognitive load for patients while maintaining a warm, non-clinical aesthetic for family environments.

The style is **Modern Humanist**, characterized by soft geometric shapes, generous whitespace, and high-contrast accessibility. It avoids the sterile feel of medical software by using a palette of soft, inviting tones and heavy, rounded surfaces that feel approachable and "soft" to the touch. The design system is RTL-first, ensuring that the natural flow of the Arabic language dictates the visual hierarchy and motion.

## Colors

The palette is divided into functional categories to aid rapid identification. 

1.  **Brand Tones:** A soft primary blue provides a stable, trustworthy foundation. The secondary amber introduces warmth and human connection.
2.  **Semantic Action Colors:** These are high-saturation colors used exclusively for specific requests (Water, Food, etc.) to allow for "glance-and-tap" interaction without requiring the patient to read the text every time.
3.  **Neutral Strategy:** The system uses a cream-tinted off-white for backgrounds to reduce eye strain (glare) compared to pure white, while keeping surfaces pure white to indicate interactable areas.

## Typography

This design system uses **Noto Sans Arabic** exclusively. It is chosen for its exceptional legibility, modern proportions, and high-quality rendering across all digital platforms.

*   **Legibility First:** No font weights below 400 are permitted. 
*   **Scale:** Headline sizes are intentionally oversized for the patient interface to ensure accessibility for users with visual impairments or motor-control difficulties.
*   **RTL Optimization:** Line heights are slightly increased (1.5x minimum for body text) to accommodate the ascenders and descenders of the Arabic script without crowding.

## Layout & Spacing

The layout philosophy follows a **Safety-First Fluid Grid**. It is designed to prevent "mis-taps" by enforcing large gutter zones between interactive elements.

*   **Patient Interface (Tablet):** Uses a 6-column grid in portrait and 8-column in landscape. Large margins (40px+) keep interactive cards away from the bezel edges where accidental grips occur.
*   **Caregiver Interface (Mobile/Desktop):** A standard 4-column mobile grid focusing on information density and clear status tracking.
*   **Touch Targets:** A strict 96x96px minimum for all primary request buttons on the patient side. Caregiver inputs maintain a 48px minimum.
*   **RTL Flow:** All layouts mirror across the vertical axis. The primary action (e.g., "Send") is positioned on the left side of the header/footer in RTL, and the "Back/Cancel" on the right.

## Elevation & Depth

This design system utilizes **Tonal Depth** and **Soft Ambient Shadows** to signify interactability.

*   **Patient Cards:** Use a medium, diffused shadow (15% opacity, 20px blur, 8px offset) to appear "lifted" and ready to be pressed. 
*   **Active States:** When a button or card is pressed, the shadow is removed, and a subtle inner stroke (2px) appears, simulating a physical "push" into the surface.
*   **Caregiver Lists:** Use low-contrast outlines (1px solid #E5E7EB) instead of heavy shadows to maintain a clean, organized view of multiple data points without visual clutter.

## Shapes

The shape language is defined by **Extreme Rounding**. This reinforces the "friendly and safe" brand personality.

*   **Primary Containers:** Use `rounded-3xl` (24px) to create a soft, pill-like appearance.
*   **Request Icons:** Enclosed in circular or highly rounded squares.
*   **Input Fields:** Use `rounded-xl` (12px) to differentiate them slightly from the more organic-looking action buttons.

## Components

### Patient Request Card
The core component for patients. It features a vertical stack: a large semantic icon at the top, a `headline-md` title in the center, and a `body-lg` descriptive phrase at the bottom. The background color of the card should be a very pale tint of the semantic color (e.g., 5% opacity) with a solid 4px top-border in the semantic color.

### Caregiver List Card
A horizontal layout for mobile/desktop. It displays the patient's name (`headline-sm`), a status badge (e.g., "Active," "Handled"), and the request type with its associated semantic color icon. The timestamp is positioned in the top-left (RTL) corner in a `label-lg` style.

### Large 6-Digit Input
Used for caregiver pairing/authentication. Each digit resides in a discrete `rounded-xl` box (min-size 56x72px). The active digit box features a 2px primary blue border.

### Navigation
*   **Patient:** Navigation is forbidden. The interface is a single-screen dashboard to prevent getting "lost" in the app.
*   **Caregiver:** A bottom navigation bar for mobile with three clear states: Requests, Patients, and Settings. Icons are accompanied by text labels at all times.

### Status Indicators
Success states use a green checkmark with a "pulsing" soft green background. Failure states (like offline mode) use a red alert icon and persistent banner at the top of the screen to ensure the caregiver knows they are not receiving updates.
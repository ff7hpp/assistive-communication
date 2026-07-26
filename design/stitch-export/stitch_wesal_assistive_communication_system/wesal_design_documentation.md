# وصال (Wesal) - Design System & UX Documentation

## Overview
وصال (Wesal) is an Arabic-first assistive communication Progressive Web App designed to facilitate basic need requests between non-verbal patients and their caregivers.

## Visual Language
- **Arabic-First Design**: Full RTL layout support with a focus on clear, large-scale Arabic typography using **Noto Sans Arabic**.
- **Color Palette**:
  - **Brand Primary**: Calm Blue (#3B82F6) for trust and reliability.
  - **Surface**: Soft neutrals and pure white cards for a non-clinical, family-friendly feel.
  - **Request-Specific Colors**: Distinct color coding for each request type (Water: Blue, Food: Orange, Bathroom: Purple, Pain: Red, Help: Amber, Come: Green).
- **Typography**: Large, high-contrast text. Headlines and labels are prioritized over long descriptions. Minimum touch target for patient buttons is 96x96px.
- **Iconography**: Simple, universally understandable icons always accompanied by Arabic text labels.

## Patient Experience (Tablet)
- **Zero-Distraction Grid**: 3x2 (Landscape) or 2x3 (Portrait) grid of enormous request cards.
- **One-Tap Execution**: Requests are sent immediately upon tapping a card to reduce cognitive load.
- **Reassuring Feedback**: Prominent "Sending" and "Success" states with full-screen color-coded feedback.
- **No Navigation**: The patient interface eliminates sidebars and bottom bars to prevent accidental navigation.

## Caregiver Experience (Mobile & Desktop)
- **Responsive Dashboard**: Mobile-first design for on-the-go notifications, with a full desktop version for centralized monitoring.
- **Request Inbox**: Clearly prioritized requests with status badges (New, Responding, Completed).
- **Direct Action**: Caregivers can acknowledge requests with a single tap, updating the status for other linked caregivers.

## Accessibility (WCAG AA)
- **Contrast**: High-contrast ratios maintained for all critical text and icons.
- **Touch Targets**: Oversized interactive elements for users with limited motor control.
- **Redundancy**: Never rely on color alone; always use color, icon, and text together to communicate meaning.
- **Keyboard/Focus**: Clear focus indicators for all interactive elements.

## Responsive Strategy
- **Tablet (Landscape/Portrait)**: Primary target for patient request interface.
- **Mobile (Android Phone)**: Primary target for caregiver notifications and management.
- **Desktop**: Responsive dashboard for caregiver oversight.

---
*Created with care for the وصال project.*

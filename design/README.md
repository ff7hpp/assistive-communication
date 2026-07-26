# Stitch Design Handoff

This directory is the official visual source of truth for the application.

## Structure

- `DESIGN.md`: Approved design system and responsive rules.
- `figma-link.txt`: Link to the exported Figma project.
- `source/`: Original Stitch ZIP backup.
- `stitch-export/`: Extracted Stitch export.
- `screenshots/patient/`: Approved patient tablet screenshots.
- `screenshots/caregiver/`: Approved caregiver screenshots.
- `screenshots/states/`: Sending, success, failure, offline and loading states.

## Rules

1. Codex must inspect this directory before implementing interfaces.
2. Codex must not redesign approved screens.
3. DESIGN.md has priority for tokens and responsive rules.
4. Figma and screenshots define the approved visual appearance.
5. Stitch code is an implementation reference, not code that must be copied blindly.
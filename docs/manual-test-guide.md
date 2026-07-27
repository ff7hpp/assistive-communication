# Manual Test Guide

## Test A: Account switching

1. Enter as patient.
2. Open settings.
3. Select `تبديل الحساب أو نوع الاستخدام`.
4. Confirm caregiver mode.
5. Register or log in as caregiver.
6. Open caregiver settings.
7. Return to role selection.
8. Select patient mode.
9. Verify no redirect loop between `/`, `/patient`, and `/caregiver/dashboard`.

## Test B: Five-second return

1. Patient presses `الحمام`.
2. Confirm one request is created in Firestore.
3. Confirm feedback overlay remains for about five seconds.
4. Confirm automatic return to request grid.
5. Confirm caregiver still sees the request.

## Test C: Four caregivers

1. Link one patient to four caregiver accounts using four new codes.
2. Send `ماء` once.
3. Confirm all four caregivers receive one shared request with the same ID.
4. Acknowledge from one caregiver.
5. Confirm every caregiver device and the patient see acknowledged status.
6. Complete the request.
7. Confirm every device sees completed status.

## Test D: Two patients

1. Link one caregiver to two different patients.
2. Send one request from each patient.
3. Confirm both requests appear in the caregiver inbox with correct names.

## Deployment

After merging, deploy Firestore rules and indexes before production retest:

```powershell
firebase deploy --only firestore
```

Then deploy the application through the existing Vercel flow.

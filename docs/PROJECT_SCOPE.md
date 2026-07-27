# Assistive Communication PWA

## Current implementation boundary

Phase 3 implements Firebase client authentication and owner-only Firestore
profiles. Request sending, caregiver links, pairing, push notifications, and
offline delivery remain future work and continue to use the approved static
interface.

## Patient requests

1. ماء — أريد ماء من فضلك
2. طعام — أريد أن آكل
3. الحمام — أريد الذهاب إلى الحمام
4. ألم — أشعر بألم
5. مساعدة — أحتاج إلى مساعدة
6. تعال إليّ — أريدك أن تأتي إليّ

## Main workflow

1. Patient presses one request button.
2. Tablet provides immediate sound and visual feedback.
3. Request is sent to the secure server.
4. Request is stored in Firestore.
5. All linked caregivers receive OneSignal Web Push.
6. Caregivers can acknowledge and complete the request.

## Relationship

- One patient can have multiple caregivers.
- One caregiver can have multiple patients.
- Pairing uses an expiring six-digit code.

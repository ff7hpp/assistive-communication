# وصال — تطبيق تواصل عائلي منزلي

## Current implementation boundary

Phase 3 implements Firebase client authentication and owner-only Firestore
profiles. The visible product language describes family members and home use.
Request sending, family links, pairing, push notifications, and offline
delivery remain future work. Their screens state this boundary honestly and do
not present development fixtures as real Firebase data.

## Patient requests

1. ماء — أريد ماء من فضلك
2. طعام — أريد أن آكل
3. الحمام — أريد الذهاب إلى الحمام
4. ألم — أشعر بألم
5. مساعدة — أحتاج إلى مساعدة
6. تعال إليّ — أريدك أن تأتي إليّ

## Current request preview

1. The user presses one request button.
2. The interface provides immediate visual feedback.
3. The current preview remains on the device only.
4. No request is sent or stored yet.
5. No notification is delivered yet.

## Planned relationship

- One user may be linked to multiple family members.
- One family member may be linked to multiple users.
- Pairing and relationship storage are not implemented yet.

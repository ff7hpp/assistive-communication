# وصال — تطبيق تواصل عائلي منزلي

## Current implementation boundary

The current release implements Firebase client authentication, Firestore
profiles, and family pairing. The visible product language describes family
members and home use. Request sending, push notifications, and offline delivery
remain future work. Their screens state this boundary honestly.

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

## Family relationship

- One user may be linked to multiple family members.
- One family member may be linked to multiple users.
- A patient creates a single-use six-digit code valid for ten minutes.
- A caregiver consumes the code atomically to create a deterministic
  `patientCaregiverLinks/{patientUid}_{caregiverUid}` document.
- Both participants can list their active relationships.

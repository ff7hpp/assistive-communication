# وصال — تطبيق تواصل عائلي منزلي

## Current implementation boundary

The current release implements Firebase client authentication, Firestore
profiles, family pairing, account switching, and real-time Firestore request
delivery. OneSignal Web Push alerts subscribed caregivers through authenticated
Firebase Admin routes. Offline delivery queues remain future work.

## Patient requests

1. ماء — أريد ماء من فضلك
2. طعام — أريد أن آكل
3. الحمام — أريد الذهاب إلى الحمام
4. ألم — أشعر بألم
5. مساعدة — أحتاج إلى مساعدة
6. تعال إليّ — أريدك أن تأتي إليّ

## Current request delivery

1. The user presses one request button.
2. The app creates one `requests/{requestId}` document in Firestore.
3. `caregiverUids` is a snapshot of active linked caregivers at request
   creation time.
4. The feedback overlay stays for five seconds after creation, then returns to
   the six-button grid.
5. Linked caregivers receive the same request through live Firestore listeners.
6. Acknowledgement and completion update the shared request document.
7. A caregiver linked after request creation receives future requests, not old
   requests, unless a later product phase adds history sharing.
8. After Firestore creation, an authenticated route sends one additional push
   to all verified caregiver UIDs. Push failure never changes the request.

## Family relationship

- One user may be linked to multiple family members.
- One family member may be linked to multiple users.
- A patient creates a single-use six-digit code valid for ten minutes.
- A caregiver consumes the code atomically to create a deterministic
  `patientCaregiverLinks/{patientUid}_{caregiverUid}` document.
- Both participants can list their active relationships.
- Create a new code for each family member. Consumed codes remain single-use.

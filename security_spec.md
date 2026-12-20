# Emily Restaurant Security Specification (Phase 0)

## 1. Data Invariants
1. **Admin Authority**: Only verified users matching `howardmagan33@gmail.com` (designated restaurant admin), `kgositech@gmail.com` (runtime app creator), or an explicit `/admins/{uid}` record hold administrative privileges. All email checks require `request.auth.token.email_verified == true`.
2. **PII Isolation**: `users/{userId}` (containing `email` and `phone`) and `leads/{leadId}` (containing `email` and `phone`) must never be readable by unrelated members or anonymous users. Only the record owner (`uid` / `createdByUid`) or an admin can read them.
3. **Self-Managed Account Integrity**: A non-admin user creating their `users/{userId}` document can only set `role: "member"` and `uid == request.auth.uid`, and cannot escalate `role` to `"admin"` on update.
4. **Lead Workflow & Ownership**: Non-admin users creating a lead must set `createdByUid == request.auth.uid`, `status == "New"`, and server timestamps (`request.time`). Once a lead reaches `"Booked"`, only an admin can modify it.
5. **Blog Editorial Control**: Published blog posts (`published == true`) are publicly readable; drafts and all blog mutations (`create`, `update`, `delete`) are restricted strictly to admins.
6. **Live Chat Master Gate**: `chatThreads/{threadId}/messages/{messageId}` must verify parent thread existence (`exists(...)`) and ownership (`get(...).data.userUid == request.auth.uid || isAdmin()`). Guests can only send messages with `senderRole == "guest"` on open threads.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Role Escalation on Signup**: `users/attacker` create with `{ role: "admin" }` -> `PERMISSION_DENIED`.
2. **Role Escalation on Profile Update**: `users/member1` update `{ role: "admin" }` -> `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Request with `email: "howardmagan33@gmail.com"` and `email_verified: false` -> `PERMISSION_DENIED`.
4. **PII Scraping (`users` list)**: Non-admin running `list` on `/users` -> `PERMISSION_DENIED`.
5. **Lead Ownership Spoofing**: Member A creating lead with `createdByUid: "memberB"` -> `PERMISSION_DENIED`.
6. **Lead Status Shortcut**: Member creating lead with `status: "Booked"` -> `PERMISSION_DENIED`.
7. **Shadow Ghost Field Injection**: Creating lead with `{ ...validLead, isVipOverride: true }` -> `PERMISSION_DENIED`.
8. **Terminal Lead Mutation**: Member updating a lead whose status is `"Booked"` -> `PERMISSION_DENIED`.
9. **Path ID Poisoning**: Creating lead at `/leads/` with 200-char invalid ID containing `$` -> `PERMISSION_DENIED`.
10. **Client Timestamp Backdating**: Creating lead with `createdAt` != `request.time` -> `PERMISSION_DENIED`.
11. **Chat Subcollection Cross-Tenant Injection**: Member A posting message under Member B's `chatThreads/{threadB}/messages/{msgId}` -> `PERMISSION_DENIED`.
12. **Admin Role Impersonation in Chat**: Member A posting chat message with `senderRole: "admin"` -> `PERMISSION_DENIED`.

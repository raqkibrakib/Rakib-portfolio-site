# Firestore Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Default-Deny Catch-All**: All undefined paths under `/databases/{database}/documents` are strictly denied (`allow read, write: if false`).
2. **Admin Identity Integrity**: Admin privileges require `request.auth != null && request.auth.token.email_verified == true` AND either the bootstrapped owner email (`ff01611165083@gmail.com`) or an existing record in `/admins/{request.auth.uid}`. Unverified emails or client-supplied claims are always rejected.
3. **Portfolio Configuration Integrity**: `/portfolio_config/main` supports public `get` (not collection `list`) so visitors see live updates, while `create`, `update`, and `delete` require `isAdmin()`, strict key allowlisting (`hasAll` + `hasOnly`), bounded collection arrays (`services.size() <= 20`, `skillCards.size() <= 10`, `codingTechnologies.size() <= 32`, `projects.size() <= 30`, `reviews.size() <= 24`), `updatedBy == request.auth.uid`, and `updatedAt == request.time`.
4. **PII Isolation on Inquiries**: `/inquiries/{inquiryId}` allows public `create` only when `status == 'new'`, `createdAt == request.time`, and every field matches strict type and length limits (`name <= 100`, `email <= 160`, `message <= 2000`, zero shadow keys). Reading (`get`, `list`), updating, or deleting inquiries is strictly restricted to `isAdmin()`.
5. **Path Variable Hardening**: Every single-document match enforces `isValidId(...)` (`^[a-zA-Z0-9_-]+$`, `<= 128` chars) to block oversized or malformed document IDs.

## 2. Dirty Dozen Adversarial Payloads
1. Unauthenticated `write` to `/portfolio_config/main` -> `PERMISSION_DENIED`.
2. Non-admin authenticated user (`attacker@example.com`, verified) attempting `update` on `/portfolio_config/main` -> `PERMISSION_DENIED`.
3. Spoofed admin email (`ff01611165083@gmail.com`) with `email_verified: false` writing `/portfolio_config/main` -> `PERMISSION_DENIED`.
4. Verified admin writing `/portfolio_config/main` with a shadow field (`isSuperAdmin: true`) -> `PERMISSION_DENIED`.
5. Verified admin writing `/portfolio_config/main` with `updatedBy` set to another UID -> `PERMISSION_DENIED`.
6. Verified admin writing `/portfolio_config/main` with client-forged `updatedAt` instead of `request.time` -> `PERMISSION_DENIED`.
7. Verified admin writing `/portfolio_config/main` with > 30 projects (unbounded list abuse) -> `PERMISSION_DENIED`.
8. Unauthenticated visitor attempting `get` or `list` on `/inquiries` (PII exfiltration) -> `PERMISSION_DENIED`.
9. Signed-in non-admin user attempting `list` on `/inquiries` -> `PERMISSION_DENIED`.
10. Public inquiry creation with `status: 'reviewed'` instead of `'new'` -> `PERMISSION_DENIED`.
11. Public inquiry creation with > 2000-character message or ghost field `adminNotes: 'hacked'` -> `PERMISSION_DENIED`.
12. Non-admin user writing `/admins/{uid}` to escalate privileges -> `PERMISSION_DENIED`.

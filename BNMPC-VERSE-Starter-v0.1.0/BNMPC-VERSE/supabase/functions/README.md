# Required Edge Functions (implementation checklist)

Do not expose service-role keys in the React app. Implement these functions using the current Supabase Edge Functions runtime and validate every request server-side.

1. `registration-submit`
   - Accept batch, department, section, roll, anonymous username and ID-card image.
   - Validate image MIME, size and decode; upload into a private bucket.
   - Normalize fields and compute `HMAC-SHA-256(BATCH|DEPARTMENT|SECTION|ROLL, server secret)`.
   - Enforce uniqueness against both pending requests and approved registry.
   - Never return registry rows or ID-card paths to the client.
   - Do not trust browser-provided approval state.

2. `registration-review`
   - Require authenticated owner or verification_admin role.
   - Approve/reject with reason and audit log.
   - On approval, provision the student's Auth identity and profile.
   - The student-facing login is Student Code + PIN; use a high-entropy PIN policy and strict rate limits.
   - Never use a short 4-digit PIN as the only credential. Prefer 8+ digits plus rate limiting and recovery controls.

3. `student-login`
   - Verify normalized student code and PIN server-side.
   - Apply per-code, per-IP and device rate limits; progressive delays and lockout.
   - Use a server-only secret to map code to an internal auth identity. Do not expose synthetic identifiers.
   - Return a valid Supabase session only after verification.
   - PIN reset requires owner-assisted identity re-verification.
   - Consider device passkey as a future stronger option.

4. `content-submit` and `content-review`
   - New posts/comments/resources enter `pending`.
   - Only approved content is published.
   - Review actions require role checks and create immutable audit records.

5. `chat-screen`
   - Screen for harassment, personal data, threats, spam and unsafe links.
   - Low-risk messages can be marked visible automatically only after policy checks.
   - Uncertain/high-risk messages go to human review.
   - Do not rely on AI alone for permanent sanctions.

6. `platform-control`
   - Only owner can set `online`, `maintenance`, `emergency_offline`.
   - Record reason, actor and timestamp in audit log.
   - All write/submit functions must check platform mode server-side.
   - Client must not be able to bypass mode by calling Supabase directly.
   - Keep a narrowly scoped recovery path for owner; require MFA and fresh re-authentication.

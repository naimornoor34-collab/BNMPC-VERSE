# BNMPC VERSE — Architecture

## Trust boundaries

Browser UI → Supabase Auth session → RLS-protected Data API → Edge Functions for privileged workflows → Postgres / private Storage.

Never trust client-side roles, content status, student code uniqueness, or platform status.

## Identity

- Private registry: normalized batch/department/section/roll, HMAC key hash, verification status, auth user mapping.
- Public profile: anonymous username, avatar, optional bio.
- ID-card image: private Storage object; accessible only to verification workflow and specifically authorized reviewers.
- Do not place real names, roll numbers, ID-card URLs or author mappings in public views, realtime payloads, search indexes or notifications.

## Account uniqueness

The canonical key is `batch|department|section|roll`, normalized server-side. A server-secret HMAC produces `unique_code_hash`. A database UNIQUE constraint prevents duplicate approved and pending registrations. Rejected applications require controlled re-open/re-submit rather than deleting the uniqueness guard.

## PIN login

No email is collected from the student. PIN login must be mediated by a trusted Edge Function and Supabase Auth session issuance. A short numeric PIN is weak; require 8+ digits, per-account and per-network rate limits, progressive delays, lockouts, safe recovery, and MFA for owner/admin accounts. Do not use student roll or section as a secret.

## Approval

Student-created content defaults to pending. Only trusted review functions can publish it. The public query path must return published content only. Approval queue and audit logs are not client-writable.

## Chat screening

Message submission enters `screening`. Automated checks may release low-risk messages. Ambiguous or high-risk items enter `pending_review`. Only approved/visible messages are readable by other members. Membership is checked server-side.

## Emergency global control

`platform_settings.mode` values:
- online
- maintenance
- emergency_offline

Every Edge Function that mutates data checks the mode. RLS and/or a trusted database gate should also prevent direct writes while offline. Maintenance page is public and contains no private data. Owner recovery requires MFA + fresh re-authentication. Keep an independent break-glass procedure if the primary hosting/control plane fails.

## Deployment

Separate development, staging and production projects. Use fake test identities in development. Do not upload real student ID cards until privacy notice, institutional permission, retention/deletion schedule, access control and incident response are approved.

# BNMPC VERSE — Development Starter

A React + TypeScript + Vite starter for the BNMPC student community platform.

## Current status

This repository contains:
- A responsive dark UI preview
- Navigation, feed and admin-console previews
- Registration/login form mockups
- Database schema and initial RLS policies
- Backend implementation checklist

**Not live yet:** Supabase is not connected. Registration, PIN login, real approvals, chat screening, media storage and emergency shutdown are not operational in this starter. The UI intentionally labels these areas as preview/setup-required.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- A Supabase project (for backend phase)

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Open the local URL printed by Vite.

## Build check

```bash
npm run build
```

## Connect Supabase

1. Create a Supabase project under an account controlled by the platform owner.
2. Copy the Project URL and publishable key into `.env`.
3. Review `supabase/migrations/0001_initial_schema.sql`.
4. Apply the migration in a test project first.
5. Create a private Storage bucket named `student-id-cards`; do not make it public.
6. Implement the Edge Functions described in `supabase/functions/README.md`.
7. Bootstrap the first owner account through a trusted one-time server-side process.
8. Test RLS, duplicate prevention, approval bypass, identity privacy and emergency mode before using real student information.

## Security decisions

- Never put the Supabase service-role/secret key in Vite environment variables.
- ID-card images and registry data must only be handled by trusted server-side functions.
- Unique identity key: normalized `batch + department + section + roll`.
- Store only an HMAC hash of that normalized key in the registry.
- Public profiles contain anonymous identity only.
- PINs must not be 4 digits; use a strong PIN policy, rate limiting and safe recovery.
- Emergency shutdown must be enforced server-side, not merely by hiding the UI.

## Product rules

- Registration requires BNMPC ID card + academic information.
- No email address required from students.
- Public identity is anonymous.
- All student-created content enters moderation/approval flow.
- Chat uses automated screening; uncertain/high-risk messages are held for human review.
- Only the owner can trigger global emergency shutdown.

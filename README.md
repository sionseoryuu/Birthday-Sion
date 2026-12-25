# Sion Seoryuu: A Night Between Two Years

## Setup
1. Create a Supabase project and run `supabase/migrations/0001_init.sql` and then `0002_fan_art.sql` in the SQL editor.
2. Disable public sign-ups in Auth settings. Add your user under Auth, then run:
   `insert into profiles(id,role) select id,'admin' from auth.users where email='you@example.com';`
3. Fill `apps/web/.env.local` and `apps/admin/.env.local` (see `.env.example`).
4. `pnpm install`, then `pnpm --filter web dev` or `pnpm --filter admin dev -p 3001`.

## Deploy
Create two Vercel projects from one repo, with root directories `apps/web` and `apps/admin`. Add the env variables to each. Commit `pnpm-lock.yaml` after the first install.

## Security model
Visitors can read only approved entries. Writes go through the web API (validation, honeypot, 5 per 10 minutes per IP). The admin app uses the signed-in user's session, and database RLS enforces roles. Moderators moderate; only admins edit event settings.

## Status
Included: landing page, countdown, wishes, Q&A, memories, fan art upload (max 4 MB) with moderation and gallery, event settings, audit logs, RLS, privacy page, CI.
Not included: automated tests, Tailwind, Framer Motion, Lucide, shared packages, admin log viewer and search, pagination, hero image, feature toggles, extra docs.
The production build has not been verified by the author; GitHub Actions is the check.

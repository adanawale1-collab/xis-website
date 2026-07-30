# XIS Website

Website-ka rasmiga ah ee Xisbiga Isbeddel-doonka Soomaaliyeed (XIS), kuna dhisan Next.js 16, TypeScript iyo Supabase.

## Local setup

1. Copy `.env.example` to `.env.local` and add the Supabase URL and publishable key.
2. Run the SQL in `supabase/migrations/202607170001_xis_initial.sql` against a new Supabase project.
3. Run `pnpm install` and `pnpm dev`.

Super Admin intended email: `adanawale1@gmail.com`. Promote the matching profile to `super_admin` only after the email is verified.

The internal online-voting module is intentionally not enabled for a binding election. It requires independent security, privacy, threat-model and electoral-process audits before production use.

## Free security preparation

- Configure optional Cloudflare Turnstile with `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`.
- Apply every migration, including `20260718215536_harden_voting_otp_and_rate_limits.sql`.
- Follow `docs/SECURITY-REVIEW.md`, `docs/ELECTION-TEST-PLAN.md`, and `docs/BACKUP-AND-RECOVERY.md`.
- `/privacy` and `/terms` are draft notices and must be legally approved before official launch.

Last redeployed: 2026-07-30 (XIS branding fix).

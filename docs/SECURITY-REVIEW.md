# XIS internal security review

This is a free internal review, not an independent certification.

## Release gates

- Do not run a binding election until every Critical/High finding is closed.
- Require verified membership, an open election window and a one-time voting code.
- Keep ballots unreadable to `anon` and `authenticated`; publish only aggregate tallies.
- Confirm every exposed Supabase table has RLS and a least-privilege policy.
- Confirm admin authorization at the database/RPC layer, not only in the browser.
- Never expose service-role keys in `NEXT_PUBLIC_*` variables.
- Run `npm audit`, `npm run lint`, `npm run build`, and Supabase database advisors before each release.

## Findings addressed on 2026-07-18

- Failed voting-code attempts previously rolled back when PostgreSQL raised an exception. The replacement RPC returns a safe error marker so the counter and lockout persist.
- Voting-code issuance is limited to 3 per 15 minutes and 10 per 24 hours per member/election.
- Voting codes now use cryptographic random bytes and remain six numeric digits.
- Registration now checks required fields, minimum age, field lengths, consent, honeypot activity and a best-effort IP limit.
- Optional Cloudflare Turnstile verification is enforced server-side when its secret is configured.

## Remaining external checks

- Independent penetration test and retest.
- Legal approval of privacy/terms/DPIA.
- Load test sized to the real membership count.
- Verification that email/SMS delivery does not expose voting choices.

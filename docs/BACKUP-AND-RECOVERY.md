# XIS backup and disaster-recovery runbook

Initial targets: RPO 24 hours, RTO 8 hours. Never restore over production during a test.

## Backup scope

- PostgreSQL schema, data and migrations.
- Supabase Storage objects (database backups contain metadata, not the files).
- Source code and lockfile.
- Vercel/Supabase/Auth configuration inventory.
- Encrypted offline record of environment-variable names and recovery contacts; do not commit secret values.

## Free-plan routine

1. Weekly: run `supabase db dump --linked --file backups/xis-YYYY-MM-DD.sql` from an authenticated workstation.
2. Before every election and release: create another logical dump.
3. Download each Storage bucket to a dated, encrypted folder.
4. Keep at least three generations in two locations.
5. Never commit `backups/`, `.env*`, access tokens or member exports to Git.

## Quarterly restore drill

1. Create a temporary Supabase project or local Supabase stack.
2. Restore the latest database dump there.
3. Restore Storage objects and bucket policies separately.
4. Verify profile counts, election counts, participation counts, ballot counts and tallies.
5. Test member login, admin authorization, one non-binding vote and one file download.
6. Record elapsed time, lost data, failures and corrective actions.
7. Delete the temporary copy securely after approval.

## Incident order

Contain access, preserve audit evidence, rotate exposed secrets, identify the last clean recovery point, restore to a separate environment, validate, then switch traffic. Notify affected people and regulators when legally required.

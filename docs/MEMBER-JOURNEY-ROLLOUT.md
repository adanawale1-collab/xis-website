# Member journey rollout

Branch: `codex/member-journey`.

## Six acceptance stages
1. Recovery: request an email on `/forgot-password`; follow the recovery link; submit matching passwords of at least eight characters; sign in with the new password. Missing/expired links show a retry path.
2. Confirmation resend: `/resend-confirmation` requests a signup email and disables repeated sends for 60 seconds. Account existence is not disclosed in success responses.
3. Registration: a clearly labeled test user submits `/join`, receives a confirmation email, and receives a pending member profile with submitted contact metadata.
4. Member login: pending/rejected/suspended/verified states show their actual meaning, with no valid card for unapproved members.
5. Approval: a senior administrator approves only the labeled test user; a membership number and QR token appear. Ordinary members cannot self-approve.
6. Card: anonymous QR verification succeeds for a verified test member and stops succeeding after suspension/rejection.

## Supabase configuration after the preview is accepted

Deploy the callback routes before changing email templates. In Authentication → URL Configuration add:

`https://xis.so/auth/callback?next=/reset-password`

Keep `https://xis.so/login` allowed. Use an exact preview origin when testing callbacks on a preview; do not add broad domain wildcards.

For browser-independent email verification, use these HTML email link targets:

- Confirm signup: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup`
- Reset password: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery`

Important: Site URL is currently `https://xis.so/login`. Before using those templates change Site URL to the site origin `https://xis.so`; retain `/login` in redirect URLs. Alternatively use the explicit origin `https://xis.so` in the template links. Do not change live templates until the routes have been deployed.

The native `.ConfirmationURL` recovery template also works with `/auth/callback?next=/reset-password` when the request and email-link browser share the PKCE verifier cookie. `/auth/confirm` with `TokenHash` additionally supports opening the email in another browser.

SMTP is already Resend (`smtp.resend.com`, port 465, sender `noreply@auth.xis.so`). Never commit its API key.

## Validation evidence

- Shared-rule tests: redirect whitelist, password matching, membership-state gating, exact age/date validation, malformed registration input.
- HTTP route tests: email-help pages, missing/unsupported tokens, malformed signup requests.
- Live database transaction (rolled back): signup trigger creates pending member and phone metadata; ordinary-member self-approval denied; senior-admin approval issues card identity; repeated approval preserves identity; anonymous verification succeeds only while verified; audit recorded.
- Existing public-content tests passed against `https://xis.so` before feature rollout.
- Browser signup and recovery tests require the user to enter their test password and accept terms themselves.

## Known pre-existing checks

ESLint reports 23 warnings for existing `location.href` navigation across admin/member pages, with zero errors after the changes. These navigation warnings are not authentication failures.

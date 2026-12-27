# Member Journey Implementation Plan

**Goal:** Complete the approved six-part member journey with Supabase Auth and existing approval/card RPCs.
**Architecture:** Native Supabase recovery/resend, server-side email confirmation, existing role and membership model. No new auth provider.
**Spec:** outputs/xis-member-journey-design.md in the task workspace, approved in chat.

1. Add failing tests for redirect, password, registration and membership-state rules; implement shared rules.
2. Add recovery/resend forms and validated callback routes, preserving Somali copy and generic email-account responses.
3. Apply registration rules and environment configuration; display distinct membership states and robust card/verification failures.
4. Test approval and card invariants inside a rolled-back database transaction; correct reproducible failures with a migration if needed.
5. Run all tests, lint, typecheck and build; push a feature branch and test the preview in browser.
6. Test a labeled member journey and email paths; document evidence and any user-only password/terms actions before production rollout.

## Progress
- Branch: codex/member-journey. Existing checkout reused, no user edits present.
- Baseline tests lacked dependencies; npm ci started.
- Pre-flight: recovery and resend share auth callbacks; member status rules also gate card display.

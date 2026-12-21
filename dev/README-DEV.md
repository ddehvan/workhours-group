# Payroll developer channel

- Normal Payroll stays at `../` with its own version sequence (2.83 at creation).
- Developer Payroll is this separate `dev/` path with its own version sequence: **DEV 1.2**.
- Developer cache: `workhours-group-dev-v3`; normal cache is separate.
- Developer session, language and preferences use `wg-dev-*` local-storage keys, so signing in with a test account here does not replace the normal Payroll session on the same phone.
- Both builds use the same Supabase database. Actions in DEV are real database actions; row-level security still applies.
- DEV shows programming-language errors in place: step, location, HTTP status, error code, message, details, hint and stack when available.
- Normal users keep simple in-place messages. The DEV path is not linked from normal Payroll during diagnosis.
- Workflow: reproduce in DEV, capture the exact error, fix and test in DEV, then apply the verified fix to normal Payroll with the next normal version and return there. Do not change normal Payroll during diagnosis.
- After the current invitation-acceptance bug is fixed, normal Payroll gets an owner/program-manager-only Developer entry in Settings linking here, and its temporary diagnostic error returns to the simple message. DEV versions then continue independently (DEV 1.2, DEV 1.2, ...), never as a continuation of normal 2.x versions.

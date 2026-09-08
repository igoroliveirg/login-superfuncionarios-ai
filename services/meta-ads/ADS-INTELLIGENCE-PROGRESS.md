# Ads intelligence implementation

Parent: https://github.com/igoroliveirg/login-superfuncionarios-ai/issues/4

## 2026-09-05 — first implementation slice

This is a partial delivery, not completion of the 15 proposed tickets.

| Proposed ticket | Status |
| --- | --- |
| 1. Reliable sources | Local recovery and source metadata tested. Production CRM installation/access still pending. |
| 2. Guided setup | Local authenticated API, review/save flow and mobile browser test pass. Not deployed. |
| 3–15 | Not implemented in this slice. Existing legacy features are not evidence of completing these tickets. |

### Evidence

- Authenticated HTTP regression: missing RPC returns a setup-required state without upstream details; a subsequent valid response returns real zero counts.
- HTTP regressions distinguish malformed/HTML responses, expired CRM session, missing permission and transport failure.
- Browser regression reproduces the raw JSON parser error, verifies readable recovery and restores data on retry.
- Review found that CRM rendering waited for Meta success. Fixed: independent source loads, cleared stale summary, safe rendering before Meta completes. A browser regression confirms healthy CRM remains visible when the Meta summary fails.
- Guided setup suggests the most frequent campaign objective without saving it, preserves campaign-specific configuration, uses revision-checked workspace saves, and works on a 390px viewport.
- Existing PostgreSQL migration tested twice in an isolated synthetic database, including permission checks. No production migration or new CRM grant was performed.
- Verification: 94 ads tests passed; root suite 182 passed plus one pre-existing TODO; three browser tests passed. JavaScript syntax checks passed; no separate typecheck script is configured.
- Read-only production probe on 2026-09-05: current RPC returned HTTP 404 / PGRST202 with the expected argument names. This means it is unavailable to PostgREST; distinguish absent function from schema-cache/visibility problems before deployment. It does not establish the cause of an older HTML response.

### Next work

1. Complete the remaining source states/production verification under the deployment gate; verify the exact permitted CRM user/account binding. Never grant all advertisers access to this CRM.
2. Continue independent tickets 3 (campaign workflow) and 7 (creative gallery), then ticket 4 (commercial funnel) and their dependants as approved.
3. Persist recommendation decisions before adding AI explanations or recurring execution.

### Delivery safety

No deployment, paid generation, Meta ad write, automation activation, CRM permission grant, or production schema change occurred in this slice. Previous uncommitted ads/BYOK implementation is included with user approval; unrelated operational scripts, temporary files and research media remain outside the commit.

# CRM report integration

## Contract and access

`GET /api/commercial` authenticates through the member-area Supabase session, checks the selected Meta account against the current account list, and forwards only that same user's bearer token to the fixed Supabase RPC. It does not use a service-role key or the CRM admin cookie.

The RPC requires an explicit `(auth.uid(), ad account)` row in `sf_meta_private.crm_access`. Installing the migration does not insert or enable any user. Holders of a Meta account are not automatically CRM administrators. The deployment administrator must verify the intended member identity and permission to see this CRM's commercial results before granting access. There is no browser endpoint to grant it. Revocation is `enabled=false` for the exact binding.

This is a single-CRM deployment. An authorized binding permits report data for that CRM, including unresolved attribution counts. Do not reuse it across independent customer CRMs without tenant-scoped source tables. Accounts are normalized as `act_<digits>`.

The RPC runs with a fixed search path and returns only IDs, dates, qualification, attribution fields and monetary values needed for server aggregation. Names, email addresses and phone numbers are used only inside the database contact filter, never returned. The application returns aggregates only; it never forwards the raw snapshot to the browser. Direct table grants for `authenticated` remain unchanged.

## Source and semantics

- Current sources: `gdia_leads`, `gdia_meetings`, `gdia_payments`, `gdia_ad_metrics_daily`, `gdia_people`. No legacy appointments table.
- Acquisition: first-touch source and campaign together; legacy acquisition fields only if both first-touch fields are missing. Never mix last touch into acquisition. Campaign IDs or exact stored UTM aliases only; ambiguous aliases remain unassigned.
- Period: complete calendar days in the Meta account timezone; start inclusive, end exclusive. Live Meta `last_7d` was checked on 04/09/2026 BRT and returned 28/08–03/09, matching this rule.
- Cohort: leads acquired in the window, with current qualification and linked outcomes through the snapshot timestamp. This is not historical qualification at window close.
- Activity: showed meetings by scheduled start; paid receipts by paid_at with created_at fallback. Distinct buyers and receipt counts are separate. CRM revenue is gross BRL in integer cents, not Meta purchase attribution or net revenue.
- Coverage/unassigned counts describe the authorized CRM population. They are not allocated to the selected ad account. Archived/test/team/junk contacts are excluded consistently from attributed events.
- Maturation excludes acquisition day and the current incomplete day, then counts only configured attendance weekdays. Meeting and sale conversions count unique mature qualified acquisition leads; multiple meetings or installments cannot inflate the rate. Outcomes of fresh or unqualified contacts are excluded from these numerators.

## Commercial comparison and alerts

The commercial endpoint joins the authorized aggregate to the current Meta campaign catalog. Cost per qualified requires finite spend in BRL and identical start/end dates; missing Meta data, mismatched periods or foreign currency produce unavailable costs, never zero. The CRM report stays available if the additional Meta campaign request fails.

Commercial settings are stored encrypted per owner/account. Existing workspaces migrate logically to disabled alerts without overwriting their saved fields. Settings expose attendance weekdays, complete working days after acquisition, qualified cost target, meeting conversion minimum and buyer conversion minimum. Targets remain unset until provided; the user explicitly enables alerts after confirming the calendar. The shared minimum sample applies to qualified results for cost and mature qualified results for conversions.

Alerts require at least 90% attribution coverage: resolved acquisition leads across authorized accounts divided by those same leads plus unresolved acquisition records. Known other sources are excluded from the denominator. This conservative operational gate is disclosed and is not a promised statistical confidence level. No unresolved lead is assigned to an account to improve coverage.

Active lead campaigns can receive qualified-cost alerts. Active lead/sales campaigns can receive configured conversion alerts; awareness/traffic campaigns are not judged by these commercial targets. Each campaign gets at most one commercial recommendation. Today prioritizes these, deduplicates affected campaigns against Meta recommendations, and caps the combined list at three. The action opens the cohort evidence without an automatic budget change.

## Verification and release

Run `npm test` for application/API/adapter tests and `npm run test:crm-db` with installed PostgreSQL 17+ for a fresh synthetic database, repeatable migration, contact filters and access tests. The database test opens a private Unix socket, not a TCP listener, and stops/cleans its own successful fixture.

The fixture browser route uses synthetic external services, not production CRM or Meta. Desktop/mobile and account-switch behavior are checked separately from production.

Before release: review and apply the migration with the deployment administrator; grant only the verified member/account pair; refresh PostgREST's schema cache; deploy the isolated Meta service; check anonymous/wrong-account denials and compare authenticated aggregates against the read-only production source. Do not claim production integration from these local tests. No migration or binding has been applied to production in this implementation stage.

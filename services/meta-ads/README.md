# Meta Ads workspace

Standalone module for `https://login.superfuncionarios.ai/integracoes/meta/`.
Reuses the existing member-area login. Does not redeploy or modify member-area.

## Included

- Facebook Login for Business with browser-bound, single-use OAuth state.
- Supabase verified session as tenant identity; every query scoped to that user.
- AES-256-GCM encrypted Meta token in local SQLite; root-only encryption key.
- Account selection validated against accounts actually authorized in Meta.
- Read-only spend, impressions, clicks, leads and ROAS directly from Meta.
- Reconnect, local disconnect, signed deauthorization and data-deletion endpoints.
- Reviewed budget proposals and explicit execution with external confirmation or an uncertain state.
- Creative analysis, period comparison, audience/delivery detail, versioned tags and experiments.
- User-owned AI credentials for text, image and audit requests; no administrator-key fallback.
- Creative concepts, local image/text composition, versioned proposals and reviewed publication.
- Durable, separately authorized monitoring, budget and paid-audit automations.
- CRM cohort/activity reports through an explicitly scoped PostgreSQL function.

This branch includes Meta write paths. Merely viewing data does not authorize them.
Execution, publication and automation activation each require their own reviewed
confirmation and server-side limits. The implementation on disk is not proof of
deployment: see `COMPLETE-DELIVERY-AUDIT.md` for verified state and remaining gates.

## Runtime / verification

Node 22.13+; no package installation needed. From the repository root, run
`node --test services/meta-ads/test/*.test.mjs tests/*.test.mjs` for deterministic tests.
Tests inject fake upstreams and do not spend money, publish ads or create accounts.
Production OAuth consent and live Insights must be verified separately.

Browser tests (`test/*.browser.mjs`) require an existing Playwright module and a
local `test/preview.mjs` fixture; they refuse non-local URLs. These tests use fake
Meta/AI providers, not a customer's budget. The fixture is excluded from production.

## CRM rollout gate

`migrations/001-commercial-snapshot.sql` creates the report function and a private
owner/account allowlist. It grants no business data access automatically. A Meta
connection alone is not authorization to read this CRM.

1. Run `node test/run-crm-database.mjs` with local PostgreSQL tools. It verifies
   role isolation, revocation, contact filtering and idempotent migration in a
   disposable database.
2. Verify the intended platform user and Meta account against live state.
3. Run `node scripts/crm-preflight.mjs imersao-ia-vps <owner UUID> <act_account>`.
   It tests the migration against the real schema inside a transaction that
   rolls back, printing aggregates only. It does not install the function or
   leave an access grant.
4. With release and access authorization, apply the migration using the database
   administrator, grant only the verified pair in `sf_meta_private.crm_access`,
   and request a PostgREST schema reload. Do not use a browser service-role key.
5. Verify the RPC through the authenticated application session, including a
   denied user/account, response scope, definitions and source timestamps.

On 05/09, migrations 001 and 002 were installed on the verified production host.
The CRM grant is limited to Igor's verified active identity and the verified Meta
account. SQL checks under the authenticated role passed; browser/API end-to-end
verification and worker JWT provisioning remain release gates.

## Deployment

Upload this folder to `/opt/meta-ads/releases/<release-id>` on `imersao-ia-vps`.
Run `python3 deploy.py` as root from that directory. It creates the protected
environment once, builds the service, checks readiness, backs up Caddy, validates
the isolated route, and restores Caddy on failure. Include `release_health.py` in
the upload: activation restores the previous service when startup/readiness fails
and checks its health. Existing releases are retained. Recovery does not roll back
data migrations, and Caddy failures only restore the routing configuration.

Durable data: `/opt/meta-ads/data`. Secret environment: `/opt/meta-ads/service.env`.
Back up these together into encrypted, access-controlled storage. Losing the
encryption key requires all users to reconnect. Never put either in Git/Drive.
Docker SQLite WAL and database files must stay on this single host, not a shared
network volume. Multi-host deployment requires a shared store redesign.

The service starts **disabled** until `META_APP_SECRET` is securely provided and
`META_LOGIN_ENABLED=1`. Change only the server environment, then recreate the
container using the same Compose project and release. Never expose app secrets,
OAuth codes, bearer tokens or full Graph request URLs in logs or client responses.

Meta app: `1191063779877265`; active user-token login configuration: `1770321157341816`.
Original system-user configuration `1790076762418542` remains available in Meta for external-business onboarding, but cannot onboard the app-owning business.
For existing deployments created before this change, `use-owner-config.py` selects the new configuration in the protected environment; recreate the service afterward.
Exact OAuth redirect to register:
`https://login.superfuncionarios.ai/integracoes/meta/callback`

Deauthorization: `/integracoes/meta/deauthorize` (signed POST).
Data deletion: `/integracoes/meta/data-deletion` (signed POST).
Module privacy information: `/integracoes/meta/privacidade/`.
Module deletion instructions: `/integracoes/meta/exclusao/`.
These module documents do not describe other products in the shared Meta app.

External customers require the relevant Meta review, access level and application
publication. Check their current state in Meta rather than relying on an old README
or on the app owner's successful connection. Public app status does not prove every
feature or permission has been approved for every customer.

## Rollback

Restore the exact `Caddyfile.before-meta-ads-*` backup created by this release,
validate and reload Caddy. Keep current data and environment for recovery.
Do not restore an old full Caddy backup if other services changed afterward;
remove only the Meta handle and restore member-area fallback instead.

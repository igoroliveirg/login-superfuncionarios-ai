# Meta Ads connection

Standalone module for `https://login.superfuncionarios.ai/integracoes/meta/`.
Reuses the existing member-area login. Does not redeploy or modify member-area.

## Included

- Facebook Login for Business with browser-bound, single-use OAuth state.
- Supabase verified session as tenant identity; every query scoped to that user.
- AES-256-GCM encrypted Meta token in local SQLite; root-only encryption key.
- Account selection validated against accounts actually authorized in Meta.
- Read-only spend, impressions, clicks, leads and ROAS directly from Meta.
- Reconnect, local disconnect, signed deauthorization and data-deletion endpoints.
- No campaign mutations, automated spend, AI generation or CRM attribution yet.

`ads_management` is part of the configured login for future campaign management;
this release never invokes a write endpoint in the Marketing API.

## Runtime / verification

Node 22.13+; no package installation needed. `npm test` runs deterministic tests.
Tests inject fake upstreams and do not spend money, publish ads or create accounts.
Production OAuth consent and live Insights must be verified separately.

## Deployment

Upload this folder to `/opt/meta-ads/releases/<release-id>` on `imersao-ia-vps`.
Run `python3 deploy.py` as root from that directory. It creates the protected
environment once, builds the service, checks readiness, backs up Caddy, validates
the isolated route, and restores Caddy on failure. Existing releases are retained.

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

App still in development: external customers require the relevant Meta review,
access level and publication. Do not present the integration as released to all
customers until the real OAuth and review have been completed.

## Rollback

Restore the exact `Caddyfile.before-meta-ads-*` backup created by this release,
validate and reload Caddy. Keep current data and environment for recovery.
Do not restore an old full Caddy backup if other services changed afterward;
remove only the Meta handle and restore member-area fallback instead.

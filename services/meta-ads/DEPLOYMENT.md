# Deployment status — 2026-09-04

URL: https://login.superfuncionarios.ai/integracoes/meta/

- Host: `imersao-ia-vps`; container `sf-meta-ads`; isolated Compose project.
- Release: `/opt/meta-ads/releases/20260904-oauth-v1`.
- Container healthy; public page HTTP 200; anonymous API status HTTP 401.
- Real authenticated Chrome session recognized by the published page.
- OAuth redirect saved in Meta and its validator confirmed: `This is a valid redirect URI for this application`.
- Existing member-area image unchanged: `login-superfuncionarios-ai:20260901-stack-illustrated`.
- Six automated tests pass on local Node and VPS Node 22.23.2.
- Local synthetic UI verified at mobile width; account selection updates report currency.
- App Secret validated and provisioned through the owner's hidden terminal input; `META_LOGIN_ENABLED=1`. Public readiness returned true and container healthy.
- Real OAuth completed by the owner. Authenticated page shows a connected account with expiry 2026-11-03.
- Real account listing and Insights request completed; the selected account returned no results for the last 7 days. Empty data is not evidence of campaign performance.
- Automatic browser-to-local credential submission was blocked by Chrome. Do not repeat that mechanism; use user-controlled hidden terminal entry for future setup.
- Shared Meta app still unpublished. App review requires icon, proper app-wide privacy/deletion information, category and review evidence. No submission made.

Scope delivered: connection backend + dashboard foundation. Creative generation,
AI recommendations, campaign creation and budget automation are not implemented
in this release. They must not be advertised as available.

Do not replace the shared app's privacy policy/deletion settings with this module's
documents without checking its other use cases (Instagram, WhatsApp, etc.).

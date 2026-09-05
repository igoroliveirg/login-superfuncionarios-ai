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
- No live Meta token received. OAuth/Insights not yet verified against a real account.
- `META_LOGIN_ENABLED=0`: connect button intentionally unavailable until App Secret is securely provisioned.
- Meta requires the owner to re-enter their password to show the App Secret.
- Shared Meta app still unpublished. App review requires icon, proper app-wide privacy/deletion information, category and review evidence. No submission made.

Scope delivered: connection backend + dashboard foundation. Creative generation,
AI recommendations, campaign creation and budget automation are not implemented
in this release. They must not be advertised as available.

Do not replace the shared app's privacy policy/deletion settings with this module's
documents without checking its other use cases (Instagram, WhatsApp, etc.).

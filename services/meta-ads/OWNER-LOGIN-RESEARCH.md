# Meta Ads owner login: research findings

Checked 2026-09-04. Read-only research; no account changes or token operations.

## Confirmed supported path

Meta explicitly supports both **user** and **system user** access tokens for the Marketing API. Its official collection says Standard Access with the relevant `ads_read` / `ads_management` permissions is sufficient when an app manages its own ad account; other people's ad accounts require Advanced Access. This establishes a supported user-token alternative to the blocked system-user onboarding flow. [Meta Marketing API collection](https://www.postman.com/meta/facebook-marketing-api/collection/0zr4mes/facebook-marketing-api-mapi).

The maintained official Business SDK README explicitly describes obtaining a user access token through Facebook Login and using it with Marketing API permissions. It also recommends enabling App Secret Proof for server API calls. [Meta Node Business SDK](https://github.com/facebook/facebook-nodejs-business-sdk/blob/main/README.md).

## Server-side OAuth exchange

Meta's first-party PHP Graph SDK implements the following sequence. The repository is archived (2022), so this is first-party implementation evidence, not confirmation of every current dashboard option. [OAuth2Client source](https://github.com/facebookarchive/php-graph-sdk/blob/5.x/src/Facebook/Authentication/OAuth2Client.php).

1. Authorization code exchange: `/oauth/access_token` with `code`, `redirect_uri`, `client_id`, and `client_secret`.
2. Short-lived token exchange: the same endpoint with `grant_type=fb_exchange_token`, `fb_exchange_token`, `client_id`, and `client_secret`.
3. Token inspection: `/debug_token` with `input_token`, authenticated using the app access token.
4. Read expiration from the returned `expires_in` (the historical SDK also handles `expires`), rather than assuming permanent access.

Keep both exchanges and secrets on the server. Do not put exchanged tokens in the browser or logs. The exchange requires the app secret in addition to its ID and the token/code; receiving an OAuth code alone is insufficient. A user-token integration must preserve expiry and reconnection state rather than labeling the token permanent.

## What remains unverified

- The specific ownership restriction text, “This Meta Business Account owns the app,” was supplied as observed context by the parent task. This research did not independently inspect that authenticated UI.
- The exact current **Facebook Login for Business → Configurations → User access token** creation screens, supported asset/task choices, and OAuth configuration-ID behavior could not be verified against accessible primary documentation. The official [Login for Business guide](https://developers.facebook.com/docs/facebook-login/facebook-login-for-business/) returned HTTP 429 / fetch errors. No secondary article is treated as authority for those steps.
- The current lifetime and refresh rules for the selected Login for Business user-token configuration were not independently verified. The official [long-lived token guide](https://developers.facebook.com/docs/facebook-login/guides/access-tokens/get-long-lived/) was also unavailable. Do not claim “60 days” or automatic renewal until the actual token response and debugger establish its expiration.
- No source found establishes that changing app ownership, moving business assets, or selecting an unrelated portfolio is required. Those changes are not justified by this research.

## Actionable next check

Inspect the existing app's configuration wizard for an explicit **User access token** choice. If available, prepare a separate owner-login configuration with only the required Ads permissions, preserving the existing system-user configuration. Treat using that configuration for portfolio `1947219159112893` (Imersão SF) as an integration test to be verified, not an already-proven fix. After authorized login, inspect token type, app ID, granted scopes and expiry, then perform read-only ad-account discovery and a read of the intended account. Success means actual access to that account, not merely completion of the OAuth dialog.

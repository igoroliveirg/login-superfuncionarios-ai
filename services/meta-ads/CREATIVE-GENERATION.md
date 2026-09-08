# Creative proposals — implementation and activation

## Current capability

The service implements request → saved text proposal → versioned editing → private reference image → generated image variant → exact-version review → PAUSED-only Meta publication. The optional smoke-test mode immediately pauses/deletes the new ad and requires a read confirming DELETED. Each capability has its own opt-in configuration. Implementation is not proof of production activation.

On 2026-09-04 the user authorized the existing VPS OpenAI API credential. A single paid check successfully generated structured text with `gpt-4.1-mini` and a 1024×1024 PNG with `gpt-image-2`, medium quality, using the official repository logo as a reference. The output was visually inspected. No Meta write occurred. The read-only Meta check found the account and 112 eligible website ad sets, but no authorized page; real publication remains pending page authorization.

The user's prompt, chosen goal and the saved business context for the selected account are sent to the provider after explicit consent. CRM contacts, Meta tokens, analytics snapshots and other account contexts are not included. The destination is taken from the approved business context rather than the model's response; subsequent user edits require HTTPS without embedded credentials.

## Activation contract

Production activation is a separate deployment step. A deployment administrator must authorize a provider credential, compatible model and consumption limits, then configure the isolated service process:

- `META_AI_ENABLED=1`
- `META_AI_OPENAI_KEY`: application API credential, not a personal Codex/Hermes OAuth session.
- `META_AI_TEXT_MODEL`: explicitly selected model supporting Responses structured outputs. No automatic paid-model default.
- `META_AI_DAILY_REQUEST_LIMIT`: integer 1–1000, a service-wide request ceiling per UTC day.
- `META_AI_MAX_OUTPUT_TOKENS`: integer 256–4096, provider output cap including reasoning where applicable.

Images additionally require `META_AI_IMAGES_ENABLED=1`, `META_AI_IMAGE_MODEL`, `META_AI_IMAGE_DAILY_LIMIT` (1–100) and `META_AI_IMAGE_QUALITY` (`low`, `medium`, `high`). The image adapter uses the same protected key, fixed OpenAI `/v1/images/edits`, one private PNG/JPEG reference, one 1024×1024 PNG output, a 180-second deadline and no automatic retry. It creates a new proposal rather than overwriting the source. Image attempts use a separate daily quota and interrupted image claims become uncertain after 240 seconds. Uploaded media is encrypted, owner/account-scoped and never exposed via a public URL. Generation can alter branding details; human visual review is required.

`META_AD_PUBLICATION_ENABLED=1` enables exact-version confirmation, never automatic publication or ACTIVE delivery. The user must choose an authorized page/ad set and review image, text, destination and factual claims. Unknown write outcomes are reconciled without creating another ad. Test cleanup uses captured remote IDs even if the connection is removed during the request. A failed read is not proof of deletion; unresolved cleanup is displayed explicitly. Auxiliary creative deletion is reported separately; uploaded image hashes may be shared and are not blindly deleted.

These controls bound requests and output, not a guaranteed currency-denominated spend ceiling. Input is bounded by the business-context validator and 2,000-character prompt. Before enabling, verify current model pricing, availability and the account's billing controls; obtain the spending authorization. Never put credentials in this repository or return them in capabilities. A change to the public provider/model/limits policy invalidates the browser's prior generation consent.

## Persistence, retries and isolation

Proposals and their business-context snapshot are AES-GCM encrypted with owner/account associated data. The stable request ID binds the entire prompt, goal, context revision and provider policy. Duplicate or concurrent submissions reuse one claim without another provider call; a different request while the same account is generating is rejected. Different content under the same ID is rejected.

Global daily usage is reserved in the same SQLite transaction as the claim. Failed/uncertain attempts count conservatively; disconnect cannot reset allowance. No automatic provider retry is performed. A crashed worker becomes `uncertain` on a subsequent history read after 90 seconds. The user can explicitly prepare another generation, with renewed consent and a new ID.

An account-selection change after the provider was called preserves a completed proposal in its original account, but does not return it into the newly selected account's response. Connection expiry/replacement or removal is revalidated; disconnect removes proposals and late callbacks cannot recreate them. Editing requires the current revision and increments it; no edit is publication approval. Original request replay cannot overwrite an edited version.

## Provider contract and verification

Fixed endpoint `https://api.openai.com/v1/responses`, redirect refusal, 45-second deadline, bounded response body, strict JSON schema and local validation. `store:false`, no tools and no URL fetching. Refusal, incomplete output, oversized content, invalid fields and transport errors are sanitized. No upstream body or secret is exposed. This does not assert zero data retention by the provider.

Sources consulted on 04/09/2026:

- [Structured outputs](https://developers.openai.com/api/docs/guides/structured-outputs)
- [Create a response](https://developers.openai.com/api/reference/typescript/resources/responses/methods/create)

Run `npm test` for provider-contract, media, publication, encryption, quota, replay, concurrency, edit, auth/origin/account, interrupted-worker and connection-change coverage. Browser fixtures are synthetic, not real Meta writes. `test/check-live-generation.mjs --authorized-paid-check` makes paid requests and must not be run as part of CI or retried automatically. Production release still requires protected configuration, authenticated smoke verification, page authorization, controlled real publication/cleanup and final isolation/UX audit.

# Project gaps

This file is the frozen gap registry. Each entry records fact, impact, next step, and acceptance criteria like an issue.

There are three states:

- `implementation gap`: behavior or interface not fully wired.
- `unverified`: not enough evidence to confirm parity.
- `out of scope`: not connected by this repository and needs no remediation.

## Implementation gaps

### Some `coverParams` input never reaches the model or renderer

- Labels: `implementation-gap`, `post-cover`
- State: example data includes `backgroundUrl`, `gradientColor`, `maskRange`, `maskOpacity`, `backgroundBlur`. `parseFeed` keeps only `coordinateText`, `textColor`, `fontSize`, and `fluid`; `TextCover` reads only `textColor` and `fontSize`.
- Impact: writing these fields downstream does not change rendering.
- Next: check the upstream field source and actual effect, then fill in the protocol model, rendering, and tests.
- Acceptance: valid fields change cover rendering, covered by browser tests.

### Layered cover composition for the Closure onboarding post is not implemented

- Labels: `implementation-gap`, `post-cover`
- State: layered composition such as background image and gradient mask is not fully replicated.
- Impact: the affected text post covers only render in the current simplified form.
- Next: implement layered covers from the upstream asset structure.
- Acceptance: background, mask, and text layers match upstream evidence, with a recorded browser comparison.

### The public example music post has no static captured frame

- Labels: `implementation-gap`, `example-feed`
- State: the music post in `public/example/posts/posts.json` has no `coverUrl`.
- Impact: the public example cannot show the handoff from the music card's static captured frame to the detail WebGL fluid field. That behavior is currently covered by `tests/browser/controlledFeedFixture.ts`.
- Next: add a rights-clear cover image to the public example, or accept that the example does not cover this behavior.
- Acceptance: the public example music post shows the captured-frame handoff on a real page, or this entry closes as a design choice.

### `schemaVersion` has no validation effect

- Labels: `implementation-gap`, `feed-protocol`
- State: `posts.json` keeps a top-level `schemaVersion`, which `parseFeed` does not read.
- Impact: any value triggers no version check or migration.
- Next: implement version validation, or remove the field from templates and examples.
- Acceptance: protocol behavior matches the docs, with tests covering version input.

### `pic` and `music` may lack their media

- Labels: `implementation-gap`, `feed-validation`
- State: `parseFeed` does not require an image for `pic` posts or a music resource for `music` posts.
- Impact: posts without media reach the render layer; the result depends on components.
- Next: add an optional strict validation mode and keep the current lenient parsing as default.
- Acceptance: strict mode reports missing media; default mode is unchanged.

### Runtime volume sync and mute interfaces are not connected

- Labels: `implementation-gap`, `audio`
- State: upstream `AudioManager` code has `syncGameVolumes`, `getVolumes`, and player-level `mute`. This replica exposes only read-only `musicVolume`, `sfxVolume`, and `voiceVolume` after initialization.
- Impact: the host cannot sync volumes at runtime or mute through the audio manager.
- Next: add runtime volume sync interfaces per upstream evidence.
- Acceptance: volume changes propagate to BGM and post players, with unit tests covering update order.

### Aspect-ratio scaling and rotation handling are incomplete

- Labels: `implementation-gap`, `layout`
- State: upstream has logic that picks width- or height-based scaling by the 1920:1080 ratio plus rotation handling. This replica's `useDesignScale` only sets `--ricc-unit` from `innerWidth / 1920`.
- Impact: under height-constrained or rotated layouts, dimensions may differ from upstream.
- Next: add the width, height, and rotation conditions per upstream logic.
- Acceptance: covers at least wide, narrow-tall, and rotated inputs, with recorded browser comparison.

## Unverified

### Accessibility behavior not audited

- Labels: `verification`, `accessibility`
- State: components contain some aria text and keyboard interaction but no full audit.
- Impact: focus order, screen-reader text, contrast, and keyboard paths are not confirmed.
- Next: audit the page paths once.
- Acceptance: an issue list is produced; fixed items have automated or manual verification records.

### Font fidelity not compared

- Labels: `verification`, `font`
- State: Noto Sans SC shares the same origin as the original Source Han Sans; a full rendering comparison is not done.
- Impact: glyph shapes, widths, and line breaks may differ from the official page.
- Next: run rendering comparisons on key pages.
- Acceptance: recorded font source, substitution reason, and screenshot differences for key pages.

### Real devices and in-game WebView not accepted

- Labels: `verification`, `webview`
- State: automated verification mainly runs in Chromium.
- Impact: input, audio, scaling, and GPU behavior on real devices and inside the game container are unconfirmed.
- Next: accept the core paths on a target Android device and in the in-game WebView.
- Acceptance: recorded devices, container versions, test results, and difference screenshots.

## Out of scope

### Official post, category, emoji, and authentication APIs

- Labels: `out-of-scope`, `upstream-api`
- State: upstream scripts reference `/api/posts`, `/api/categories`, `/api/emojis`, and authentication logic. This repository does not connect to a real server.
- Handling: keep the frontend-only repository boundary. Downstream projects may connect services in their own business layer.
- Close condition: this entry is a scope statement and does not enter the implementation plan.

## Closed boundary questions

- npm publishing form: the repository is consumed as a GitHub clone; packages stay `private` and `workspace:*`.
- Example content testing: tests only check protocol parsing, unique ids, and existing local references, not example text or asset lists.
- Single-card generator: not provided or maintained in this freeze.
- Inline emoji asset clearance is handled by the `@ricc-wc/arknights-emojis-stickers-icons` dependency itself; this repository only records the pinned reference.

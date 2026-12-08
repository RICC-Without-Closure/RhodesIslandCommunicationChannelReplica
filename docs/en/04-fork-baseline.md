# Frozen baseline, forks, and collaboration

This repository uses one fixed WebView snapshot as the replica baseline. Fidelity fixes, downstream forks, and long-lived derivative branches must state which baseline they are built on.

## WebView baseline

| Item | Value |
| --- | --- |
| Baseline date | 2026-12-02 |
| Page | `https://ak-webview.hypergryph.com/page/communication-channel` |
| Captured at | `2026-12-02T13:16:28.841Z` |
| WebView asset path | `m114Lb9F2RNzXrZy/communication_channel/` |
| Main script | `index.b5507e.js` |
| Main script SHA-256 | `5f21b2ccc0e2becb1afe479a2eac9a24aa3b9c9efadad6fa6db7bed09d7c6fbd` |
| Main stylesheet | `index.b74254.css` |
| Main stylesheet SHA-256 | `5ae930d5ac9117c3e3fb6da0f273a826cffb59e5e18b2c14e1266f0bfa15240b` |

`@ricc-wc/arknights-emojis-stickers-icons` is pinned to commit `c3c63be58abb3eb8b12e945dae40a028fbec09a2` in [`apps/replica/package.json`](../../apps/replica/package.json).

After an upstream WebView update, record the new page, scripts, and hashes first, then establish a new baseline. Behavior notes must name the baseline they apply to.

## Official behavior retained in this baseline

These records apply to the `5f21b2cc` capture above. They are not a task list. Check the corresponding official behavior before changing them. Track implementation problems and progress in [GitHub Issues](https://github.com/RICC-Without-Closure/rhodes-island-communication-channel-replica/issues), not a second backlog in the docs.

### Four text-cover parameters have no rendering effect

Official normalization and component calls pass `gradientColor`, `maskRange`, `maskOpacity`, and `backgroundBlur`, but final SVG component `K` does not read them. A field in the protocol is not evidence that a gradient, mask, or blur must be added.

Together with `backgroundUrl` and `coordinateText`, these four fields are records of server-side composition. An official text post ships both a baked `coverUrl` plate image and `coverParams`: `backgroundUrl` is the pre-composition source image, and the four parameters record the compositor inputs (gradient base color, mask range/opacity, background blur). The client only paints the baked image and draws the title on top with `textColor` and `fontSize`; `coordinateText` is preserved by normalization (falling back to `title`) and has no client-side read. Captured values such as the `#23c7c9` gradient or the 94/100 mask describe the rendering recipe, not a client contract.

- Data evidence: official feed captures show `type: "text"` posts carrying both `coverUrl` (finished PNG) and `coverParams.backgroundUrl` (source image) plus the compositor parameters; demo data with `coverUrl` and `backgroundUrl` both `null` renders a plain-color plate.
- Source: `hR`, `sQ`, and `K` in `index.b5507e.js`. `K` occupies zero-based UTF-16 character offsets `192575–193930` and does not read the four parameters; `coordinateText` is written but never read during normalization.
- Verification: hold the title, background, text color, and font size fixed; switch gradient black/white, mask range 0/100, mask opacity 0/1, and blur 0/100. On 2026-12-04, local offline replay in Chromium/SwiftShader at 1440x1000 with reduced motion produced identical complete cover SVGs.
- Retain: do not add client-side composition for these fields. This path consumes an already rendered background image; the old missing-layered-composition claim is not implementation evidence. `textColor` and `fontSize` are still applied by the client and are out of this section's scope.

### Portrait rotation depends on the mobile UA

Page assembly disables auto-rotation on desktop and keeps viewport-based rotation on mobile. Desktop portrait does not rotate. Do not expand this to every portrait viewport for layout consistency.

- Source: `e2` in module `7044`, the mobile-UA check in page assembly, and the scaling function at character offsets `203538–203759`.
- Verification: at 390x844, a desktop UA stays in portrait with a 3.25px unit. An Android UA rotates 90 degrees, uses logical dimensions 844x390, and a 5.77778px unit. Rotation rounds odd dimensions up to even values and scales logical dimensions against 1920:1080.
- Retain: reproduce the existing triggers and coordinate mapping rather than adding responsive rules.

### Behavior checked against the main-branch implementation

On 2026-12-04, local offline replay in Chromium/SwiftShader supplied identical inputs to the current implementation and the frozen official page:

| Condition | Matching official and replica result |
| --- | --- |
| Desktop, 1920x720 | No rotation; 10.6667px unit |
| Desktop, 390x844 | No rotation; 3.25px unit |
| Android UA, 390x844 | 90-degree rotation; logical size 844x390; top 227px, left -227px; 5.77778px unit |
| Resize the same Android page to 844x390 | No rotation; clear top/left; 5.77778px unit |
| Resize the same Android page to 391x845 | Round logical size to 846x392; 5.80741px unit |
| Likes from Alpha, Beta, Gamma, Delta with the same 16px/20px font | At 220px, all names; at 110px, “Alpha、Beta等4人点赞”; at 55px and 20px, “4人点赞” |

Layout comparison checked `body` dimensions, offsets, rotation matrix, and the `html` font size. Like comparison checked rendered text. `tests/browser/fidelity.spec.ts` covers scaling, consecutive viewport changes, rotated detail and carousel interactions, image-viewer return, and like toggling. Native game WebView and real-device acceptance were not run in this pass.

## Branch naming

Downstream forks and long-lived derivative branches use the WebView baseline date and the main-script hash prefix:

```text
fork/2026-12-02-5f21b2cc/<topic>
```

Examples:

```text
fork/2026-12-02-5f21b2cc/doujin-feed
fork/2026-12-02-5f21b2cc/layout-experiment
```

## What the main repository accepts

Suitable for the main repository:

- fidelity fixes backed by evidence;
- fixes for defects in this implementation;
- documentation errors, broken links, and rights-notice corrections;
- engineering fixes that introduce no new third-party rights risk;
- template or protocol fixes that improve downstream consumption.

Not suitable for the main repository:

- downstream business backends, accounts, authentication, or publishing systems;
- subjective visual redesigns and operations features;
- game assets without redistribution rights or complete official builds;
- implementations claiming official behavior without evidence;
- text, assets, or business customization for a single fork.

## How to work on a fork

1. Fork or clone the whole repository.
2. Create a branch in the baseline format.
3. To change demo input, edit `public/example/posts/posts.json` and the assets under `public/example/`.
4. To change assembly, edit `apps/replica/`. It is a minimal assembly example; modify it directly or follow it to write a new host.
5. To combine package capabilities, use each package's `exports` in `package.json`.
6. To report a defect in the main repository, file an Issue or PR with a minimal reproduction.
7. Mark capabilities added downstream as downstream implementations in downstream docs.

## Official snapshot and replay tool

[RICC-Without-Closure/arknights-ricc-webview-extractor](https://github.com/RICC-Without-Closure/arknights-ricc-webview-extractor) captures the official page's static resources and replays them locally. Compare against the frozen snapshot and hashes recorded here; a new capture does not automatically replace the baseline.

This is the planned public repository URL. The repository has not been uploaded yet.

## PR rules

A pull request states:

- the change type: fidelity, defect, docs, or engineering boundary;
- official evidence or a minimal reproduction;
- the verification commands actually run;
- items skipped or unverified;
- any new third-party assets or license obligations.

The template is at `.github/pull_request_template.md`. Contribution rules live in the root [CONTRIBUTING.md](../../CONTRIBUTING.md).

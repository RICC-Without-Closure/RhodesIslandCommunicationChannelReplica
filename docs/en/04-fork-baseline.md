# Frozen baseline, forks, and collaboration

This repository uses one fixed WebView snapshot as the replica baseline. Fidelity fixes, downstream forks, and long-lived derivative branches must state which baseline they are built on.

## WebView baseline

| Item | Value |
| --- | --- |
| Baseline date | 2027-01-01 |
| Page | `https://ak-webview.hypergryph.com/page/communication-channel` |
| Captured at | `2027-01-01T08:18:39.257Z` |
| WebView asset path | `m114Lb9F2RNzXrZy/communication_channel/` |
| Main script | `index.3e65bc.js` |
| Main script SHA-256 | `88055449a7c19584aaea814633c818dc1dceb19e506e1591d9b7c875b4517921` |
| Main stylesheet | `index.599d21.css` |
| Main stylesheet SHA-256 | `24fb4a45482014bf3abd3b0516bc7c7000cea3390f4d6947078cba864e8a81f2` |
| Site archive | `site-20270101T081839Z-19ccd5e1fdc0` (SHA-256 `19ccd5e1fdc0…`) |

Previous frozen era: `2026-12-02` / main script `index.b5507e.js` (`5f21b2cc…`) / stylesheet `index.b74254.css` (`5ae930d5…`). Update inventory: workspace [`docs/replica-baseline-2027-01-01-plan/`](../../../docs/replica-baseline-2027-01-01-plan/README.md).

`@ricc-wc/arknights-emojis-stickers-icons` is pinned to commit `c3c63be58abb3eb8b12e945dae40a028fbec09a2` in [`apps/replica/package.json`](../../apps/replica/package.json).

After an upstream WebView update, record the new page, scripts, and hashes first, then establish a new baseline. Behavior notes must name the baseline they apply to.

## Official behavior retained in this baseline

Unless noted otherwise, these records apply to the `88055449` capture above. Items carried forward from `5f21b2cc` with no contrary evidence in this capture stay listed; check the official page before changing them. Track implementation problems and progress in [GitHub Issues](https://github.com/RICC-Without-Closure/rhodes-island-communication-channel-replica/issues), not a second backlog in the docs.

### Four text-cover parameters have no rendering effect

Official normalization and component calls pass `gradientColor`, `maskRange`, `maskOpacity`, and `backgroundBlur`, but final SVG component `K` does not read them. A field in the protocol is not evidence that a gradient, mask, or blur must be added.

Together with `backgroundUrl` and `coordinateText`, these four fields are records of server-side composition. An official text post ships both a baked `coverUrl` plate image and `coverParams`: `backgroundUrl` is the pre-composition source image, and the four parameters record the compositor inputs (gradient base color, mask range/opacity, background blur). The client only paints the baked image and draws the title on top with `textColor` and `fontSize`; `coordinateText` is preserved by normalization (falling back to `title`) and has no client-side read. Captured values such as the `#23c7c9` gradient or the 94/100 mask describe the rendering recipe, not a client contract.

- Data evidence: official feed captures show `type: "text"` posts carrying both `coverUrl` (finished PNG) and `coverParams.backgroundUrl` (source image) plus the compositor parameters; demo data with `coverUrl` and `backgroundUrl` both `null` renders a plain-color plate.
- Source: text-cover normalization and SVG component path in `index.3e65bc.js` (and the prior-era `index.b5507e.js`). Finished cover image as base plus client-only `textColor`/`fontSize` still hold for this capture. Do not reuse character offsets from the old main script.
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

## Mainline and baseline freezes

`main` always takes the next increment that tracks the **current or next** official WebView. It does not pin a historical official presentation forever.

To freeze one official presentation: after `main` matches that capture’s evidence, **copy `main` as it stands** into a freeze ref named with the baseline date plus the official artifact hash used for the replica (same identity as the table above: the first 8 hex digits of the main-script SHA-256; the site archive hash may be recorded in the baseline table for cross-checks):

```text
baseline/2026-12-02-5f21b2cc
```

Working habit:

- **Different freeze refs** preserve how the official page looked in different periods, and the replica tree claimed to match that period. To inspect the baseline before a given date, check out `baseline/<date>-<hash>`.
- **Multiple commits on `main` within one period** are the replica iteration against **one** WebView capture; those commits need not be moved onto a side branch before the freeze.
- After a freeze, `main` keeps adding alignment work for the next official change. A new capture does not rewrite the baseline table by itself; update the table when the repository adopts the new era, then cut a new freeze ref.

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

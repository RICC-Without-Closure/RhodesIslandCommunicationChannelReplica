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

## PR rules

A pull request states:

- the change type: fidelity, defect, docs, or engineering boundary;
- official evidence or a minimal reproduction;
- the verification commands actually run;
- items skipped or unverified;
- any new third-party assets or license obligations.

The template is at `.github/pull_request_template.md`. Contribution rules live in the root [CONTRIBUTING.md](../../CONTRIBUTING.md).

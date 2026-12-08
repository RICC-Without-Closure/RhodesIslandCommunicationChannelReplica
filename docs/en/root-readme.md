<h1 align="center">Rhodes Island Communication Channel Replica</h1>

<p align="center">
  <img src="../../public/logo.svg" alt="RICC logo" width="160">
</p>

<p align="center">
  <a href="https://github.com/RICC-Without-Closure/rhodes-island-communication-channel-replica/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/RICC-Without-Closure/rhodes-island-communication-channel-replica/ci.yml?branch=main&amp;style=flat-square" alt="CI"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-PolyForm--Noncommercial--1.0.0-orange?style=flat-square" alt="License: PolyForm Noncommercial 1.0.0"></a>
  <a href="../../package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.13.0-blue?style=flat-square" alt="Node"></a>
  <a href="../../package.json"><img src="https://img.shields.io/badge/pnpm-10.33.0-orange?style=flat-square" alt="pnpm"></a>
</p>

<p align="center">An unofficial frontend reimplementation of the Rhodes Island communication channel.</p>

<p align="center"><i>“Greetings, netizens of Terra, this is the Doctor of Rhodes Island. Word is a whole lot of our internal channel's content has leaked out lately, and you all came running with popcorn for the tea. People keep sliding into my DMs about it, so, um, I just snuck into Closure's office PC and yoinked the source code of her Rhodes Island communication channel platform. Shhh, don't tell he%ajsksjdsndfmqd ...wait no, what do you MEAN you want a cut in LMD?! ...AAAAAA nope nope nope I'm sorry I'm sorry.”</i><br>
<sub>—— OOC apology</sub></p>

<p align="center">
  English ·
  <a href="../../README.md">简体中文</a> ·
  <a href="../zh-hant/root-readme.md">繁體中文</a> ·
  <a href="../ja/root-readme.md">日本語</a> ·
  <a href="../ko/root-readme.md">한국어</a>
</p>

<p align="center">
  <img src="../../public/example-page.png" alt="Example page screenshot" width="420">
</p>

This repository is an unofficial frontend reimplementation of the Rhodes Island Communication Channel, an in-game WebView page of Arknights published by Hypergryph. It was written independently from page analysis. As of December 2, 2026, the channel operates only on the Chinese mainland server; other servers have not launched this kind of community operation. Markers in the obfuscated page identify React 18.3.1 and Three.js in the original; this reimplementation uses Vite, TypeScript 6.0.3, and similar tooling.

The repository is frontend-only: it does not connect to accounts, authentication, posting, or any server side.

## Contents

- `packages/`: channel capability packages covering the feed data protocol, scoped styles, controlled React components, global audio arbitration, and two independent render pipelines (Three.js background and WebGL music cover).
- `apps/replica`: a minimal assembly example that combines the public packages into a full channel page through one config table. Downstream projects may modify it or write their own host following the same pattern.
- `public/example/`: demo input for the example. `posts/posts.json` is frontend demo data; post illustrations carry the artists' watermarks, avatars are placeholder SVGs, and audio is a two-second test tone.
- `packages/channel-assets/assets/`: channel UI, audio, and Three.js background assets; the global BGM is `assets/audio/our-life.mp3`. Asset rights belong to their holders; see [NOTICE](../../NOTICE).

Maintenance rules, replica boundaries, the frozen baseline, and fork rules live in the [English guide](README.md). The agent guide and the low-barrier remix entry are in [AGENTS.md](../../AGENTS.md).

## Run

Requires Node 22.13.0 or later and pnpm 10.33.0.

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm dev` always serves `http://127.0.0.1:8795/`. Stop the old process before restarting so hot reload does not mix stale modules.

Development startup reuses prepared fonts and builds packages incrementally when sources or dependencies change. The first font preparation downloads and verifies TeX Gyre Heros from the official GUST archive, cached in `.cache/fonts`. Run `pnpm prepare:fonts` to repeat the full verification.

`pnpm build` writes `dist/`. Then run `pnpm preview` from the repository root to preview the output.

## The assembly example

`apps/replica/example.config.ts` collects the assembly inputs:

- `text`: component UI text; templates interpolate with `{name}`.
- `feed`: read from `public/example/posts/posts.json` at runtime.
- `emojis`: emoji shortcode mapping.
- `assetsUrl`: UI image map resolved from `channel-assets`; without it, components fall back to built-in vectors or text.
- `background`: Three.js background asset map resolved from `channel-assets`; without it there is no animated background.

`posts.json` references media with relative paths resolved against the data file's own URL; example media is stored in `pic/`, `avatar/`, and `voice/` subfolders. Fields and templates are documented in [Example feed and asset templates](01-example-feed.md).

Inline emoji render through the `@ricc-wc/arknights-emojis-stickers-icons` dependency, pinned to commit `c3c63be` of `RICC-Without-Closure/arknights-emojis-stickers-icons`. The build bundles the emoji images into the frontend output; rights notices live in that package. Unregistered shortcodes render as plain text.

The following switches belong to the local example only, not to upstream behavior:

- `demoCategoriesEnabled` enables the "text, music, picture" frontend demo categories for `#` assets and local filtering. Upstream scripts reference category, post, and emoji endpoints; this repository does not connect to those services.
- `startupFailureDemo` is a full-page startup failure demo for development, off by default. When enabled it shows `initial-error.svg`, a network error note, and error code `1005`; production builds ignore this switch.

## Packages

| Package | Role |
| --- | --- |
| `channel-protocol` | Post/Feed model validation, resource URL rules, restricted rich text, text types and interpolation |
| `channel-assets` | Framework-neutral channel asset corpus and canonical file-name manifest |
| `channel-text` | Example Simplified Chinese UI text table |
| `channel-styles` | CSS scoped to `.ricc-root`; sizes use the `--ricc-unit` container unit |
| `channel-react` | Controlled React components and hooks; data, text, assets, and events come from the host |
| `channel-audio` | Playback arbitration between global BGM and post players; holds no media files |
| `background-threejs` | Standalone Three.js background pipeline; no React dependency |
| `music-webgl` | Standalone WebGL music cover pipeline; no React or Three.js dependency |

Every package except `channel-react` is framework-free. React and React DOM are peer dependencies of `channel-react`.

Each pipeline keeps its GLSL sources in its own `src/shaders/`; see the [background package](../../packages/background-threejs/README.md) and [music package](../../packages/music-webgl/README.md) for loading and header conventions. Full package roles and host constraints are documented in [Package boundaries and consumption](02-package-boundaries.md).

## Checks

```powershell
pnpm typecheck
pnpm lint
pnpm test
pnpm check:boundaries
pnpm test:e2e
```

`test:e2e` builds first, then verifies the example's rendering and interaction in Chromium. Browser tests use a controlled feed fixture; `tests/example-public.test.ts` checks the public example JSON and local references.

Shader rendering regression covers 1440px and 390px viewports and uses SwiftShader by default. On Windows you can run a D3D11 check after building; test attachments record the GPU reported by the browser:

```powershell
$env:RICC_WEBGL_BACKEND = "d3d11"
pnpm exec playwright test shaders.spec.ts
Remove-Item Env:RICC_WEBGL_BACKEND
```

## License and contributing

[LICENSE](../../LICENSE) | [NOTICE](../../NOTICE) | [COMMERCIAL](../../COMMERCIAL.md) | [Third-party notices](../../THIRD_PARTY_NOTICES.md) | [Contributing](../../CONTRIBUTING.md) | [AGENTS](../../AGENTS.md)

---

> This document was written and translated with AI assistance. Native-speaker review is pending.

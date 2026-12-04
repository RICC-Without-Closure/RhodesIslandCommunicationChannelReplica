# Package boundaries and consumption

This repository is consumed as a whole GitHub clone, not as published npm packages. All workspace packages stay `private` and use `workspace:*` for internal dependencies. Downstream projects clone the repository and run, modify, or assemble their own host inside the monorepo.

## Package roles

| Package | Role | Host constraint |
| --- | --- | --- |
| `@ricc-replica/channel-protocol` | Post/Feed models, resource URL rules, restricted rich text, UI text types | pure TypeScript, no framework |
| `@ricc-replica/channel-assets` | channel UI, audio, and Three.js background assets plus the canonical file-name manifest | no framework; no playback, rendering, or orchestration behavior |
| `@ricc-replica/channel-text` | example Simplified Chinese UI text table | pure TypeScript, no framework |
| `@ricc-replica/channel-styles` | styles scoped to `.ricc-root`; sizes use `--ricc-unit` | host imports the CSS and provides fonts |
| `@ricc-replica/channel-react` | controlled React components and hooks | React and React DOM are peer dependencies |
| `@ricc-replica/channel-audio` | playback arbitration between global BGM and post audio | no framework; holds no media files |
| `@ricc-replica/background-threejs` | Three.js background pipeline | depends on Three.js, not React; ships no default scene files |
| `@ricc-replica/music-webgl` | native WebGL music cover pipeline | no React or Three.js dependency |

Cross-package consumption uses only the `exports` of each `package.json`. Files inside `src/` are not a public interface.

## Host inputs

A host combining the public components, hooks, styles, and protocol parsing functions provides:

- a complete `ChannelText` table;
- post data and category data;
- emoji mappings;
- UI, audio, and background asset URLs; the default resolves from `channel-assets`, and the host may replace individual URLs;
- container width and the `--ricc-unit` scaling policy;
- handlers for open, close, like, refresh, and similar events.

Components have no hardcoded text, do not fetch data on their own, and do not write business state outside the host. This freeze ships no single-card generator template.

## Where `apps/replica` sits

`apps/replica` is a minimal assembly example showing how to combine the public packages into a full channel page:

- `apps/replica/example.config.ts` collects text, feed, and emoji input, and resolves UI, audio, and background files from `channel-assets` into URLs.
- `apps/replica/src/app/App.tsx` wires layout, filtering, detail state, like preferences, and audio orchestration.
- `public/example/posts/posts.json` provides the example's demo data.

Downstream projects may modify this example or write their own host under the same boundaries.

## Style and asset boundaries

- Styles only apply inside `.ricc-root`.
- Sizes use `--ricc-unit`; `apps/replica` computes it from both dimensions against 1920:1080 and updates the `html` font size. Mobile portrait rotates `body` under the official conditions; gestures and media transitions use logical coordinates. This page-level behavior lives in [`useDesignScale.ts`](../../apps/replica/src/app/useDesignScale.ts) and [`shell.css`](../../apps/replica/src/shell.css), not the shared style package.
- `channel-styles` ships no font files; the host imports fonts.
- `channel-assets` exports asset files through `./assets/*` and the canonical file-name manifest through its root entry.
- `channel-react` and `background-threejs` consume host-provided URL maps keyed by manifest names.
- `channel-audio` only receives player instances and does not read BGM files directly.
- Emoji images come from the `@ricc-wc/arknights-emojis-stickers-icons` dependency, pinned in `apps/replica/package.json`.

## Verification boundaries

`pnpm build:packages` uses TypeScript project references for incremental compilation. Each package keeps build information in `dist/.tsbuildinfo`; unchanged packages skip compilation. GLSL wrappers are checked separately and written only when their content changes. Use `pnpm build:packages --force` to rebuild every package.

`pnpm test` checks that the feed parses, post ids are unique, relative references map to real files under `public/`, and the `channel-assets` manifest matches the package files. Browser behavior tests use the controlled feed in `tests/browser/controlledFeedFixture.ts`. Forks may replace the example text, images, avatars, audio, and directory layout.

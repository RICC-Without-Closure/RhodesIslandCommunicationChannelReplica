# @ricc-replica/background-threejs

Framework-independent Three.js background pipeline. It loads assets from an explicit directory and knows nothing about posts or React. Canonical scene files are supplied by `@ricc-replica/channel-assets`; hosts may provide replacement URLs using the same manifest keys.

Entry point: `mountBackground(host, assetsUrl, onFailure, signal?)` returning `pause`, `resume`, `resize` and `dispose`.

The grid's GLSL sources live in `src/shaders/`. `ShaderMaterial` supplies precision, `position`, transformation matrices and the WebGL 2 compatibility header. The vertex source provides those three built-in declarations under `#ifndef SHADER_TYPE` for standalone IDE validation; Three.js defines `SHADER_TYPE` before inserting the source, so this fallback is excluded at runtime. Do not prepend `#version`, add unguarded duplicate built-ins or add the WebGL 1 derivatives extension. Three.js uses WebGL 2, where `fwidth` is available.

`src/shaders.d.ts` types raw imports as strings, not GLSL validation. Run `pnpm build:packages` at the repository root to emit TypeScript and generate JavaScript shader string modules in `dist/shaders/`. Package consumers need no raw-file loader. Edit the GLSL source, not generated output. `tests/browser/shaders.spec.ts` checks the actual site's program linking and grid framebuffer changes.

See the root README for usage and license.

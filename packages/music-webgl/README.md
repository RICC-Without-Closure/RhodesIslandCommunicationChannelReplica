# @ricc-replica/music-webgl

Framework-independent WebGL music cover pipeline. No React and no Three.js dependency.

Entry points: `createFluidRenderer`, `FLUID_DEFAULTS`, `mergeFluidParams`.

Detail mode measures the canvas's square parent stage. The centered canvas displays at its logical downsampled size through `--fluid-detail-size`; its compensated mask produces a disc diameter equal to half the stage width. CSS clipping uses the same radius through `--fluid-detail-mask`, leaving the surrounding background to the host. Display size and drawing-buffer resolution are separate. Stretching this canvas to fill the stage doubles the visible disc.

The flow shader reimplements the analyzed mathematical behavior: triangular simplex noise with modulo-289 permutation and 41 gradient directions, octave-weighted fbm, two-stage domain warping and HSL palette mixing. Scalar corner evaluation and a sector-based HSL conversion keep the implementation separate from the captured shader's vectorized source. The noise seed, octave drift, thresholds and color parameters follow the reference so the visual pattern stays comparable. This is not a clean-room or legal clearance claim.

GLSL sources live in `src/shaders/`. Native WebGL 1 owns the shader header: both files start with `#version 100`, the vertex shader declares its attribute and varying, and the fragment shader declares float precision. The explicit version also prevents standalone IDE validators from assuming desktop GLSL 110. Do not add Three.js built-ins or GLSL 300 syntax. `src/shaders.d.ts` types raw imports as strings; it does not validate GLSL syntax.

Run `pnpm build:packages` from the repository root. `tools/build-packages.mjs` converts raw imports into generated JavaScript string modules in `dist/shaders/`, so package consumers need no Vite-specific loader. GLSL-only changes update these modules even when TypeScript skips compilation; unchanged outputs are not rewritten. Edit GLSL sources, not generated modules. `tests/browser/shaders.spec.ts` checks compilation, linking, actual framebuffer changes and animation in Chromium.

`tests/browser/fluid-reference.spec.ts` compares GPU pixels for default, real-post, color-override and six-octave parameters at fixed times. It reads reference GLSL from an explicitly supplied local capture; reference source is never copied into this package or its build. Without that input the comparison is skipped. After building, run from the frontend repository root:

```powershell
$env:RICC_REFERENCE_SCRIPT = (Resolve-Path "../resources/arknights-ricc-webview-extractor/out/site/index.b5507e.js").Path
$env:RICC_WEBGL_BACKEND = "d3d11"
pnpm exec playwright test fluid-reference.spec.ts
Remove-Item Env:RICC_REFERENCE_SCRIPT, Env:RICC_WEBGL_BACKEND
```

The comparison allows floating-point differences. It checks the shader at fixed inputs, not every GPU, the entire page or the static preview's capture time.

See the root README for usage and license.
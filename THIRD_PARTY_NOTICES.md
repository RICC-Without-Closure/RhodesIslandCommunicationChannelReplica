# Third-party notices

This file only registers third-party asset license texts shipped with the repository and the rights boundary. npm dependencies are declared by `package.json` and `pnpm-lock.yaml`; their license texts are generated into `dist/licenses/npm/` at build time and are not re-registered here.

## Fonts

Font license texts are kept in `licenses/`. The font files themselves do not ship with the source repository: Noto Sans SC 500/700 and Source Code Pro 500 come in through fontsource packages, and TeX Gyre Heros Regular is downloaded from the official [GUST release](https://www.gust.org.pl/projects/e-foundry/tex-gyre/heros) archive and verified by SHA-256 at build time, cached in `.cache/fonts`.

- Noto Sans SC: [NotoSansSC-OFL.txt](licenses/NotoSansSC-OFL.txt). It shares the same origin as the original Source Han Sans; rendering comparison progress is tracked in [project gaps](docs/en/05-project-gaps.md).
- Source Code Pro: [SourceCodePro-OFL.txt](licenses/SourceCodePro-OFL.txt).
- TeX Gyre Heros: [GFL](licenses/TeXGyreHeros-GFL.txt), [LPPL-1.3c](licenses/LPPL-1.3c.txt), [README](licenses/TeXGyreHeros-README.txt), [MANIFEST](licenses/TeXGyreHeros-MANIFEST.txt).

## Third-party asset exclusion

Game brands, logos, buttons, backgrounds, textures, decorative images, posts, models, and other third-party assets do not belong to this project and are outside its license. Asset locations on the upstream page are maintained in the [root README](README.md); they are used only to restore the channel appearance, and rights belong to their respective holders. This project grants no license over these assets and sets no limit on keeping or using them; use boundaries are between the user and the rights holders.

The music fluid-field GLSL is reimplemented from analyzed mathematical behavior; source organization and comparison scope are documented in the [music package](packages/music-webgl/README.md). This does not constitute a legal clearance conclusion for the whole repository and does not grant distribution of third-party media in it.

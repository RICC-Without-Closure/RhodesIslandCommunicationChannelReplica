<h1 align="center">Rhodes Island Communication Channel Replica</h1>

<p align="center">
  <img src="public/logo.svg" alt="RICC logo" width="160">
</p>

<p align="center">
  <a href="https://github.com/RICC-Without-Closure/rhodes-island-communication-channel-replica/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/RICC-Without-Closure/rhodes-island-communication-channel-replica/ci.yml?branch=main&amp;style=flat-square" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-PolyForm--Noncommercial--1.0.0-orange?style=flat-square" alt="License: PolyForm Noncommercial 1.0.0"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.13.0-blue?style=flat-square" alt="Node"></a>
  <a href="package.json"><img src="https://img.shields.io/badge/pnpm-10.33.0-orange?style=flat-square" alt="pnpm"></a>
</p>

<p align="center">罗德岛动态频道的非官方前端重实现。</p>

<p align="center"><i>“泰拉大地上的各位网友们好，这里是罗德岛的博士，听说最近我们的内部频道传出去了很多内容，各位都想吃瓜体验一下，还有人私下给我发消息问我，嗯嗯，我刚刚潜入了可露希尔的办公电脑，然后拿到了她的罗德岛动态频道平台的源码，嘘，别让%ajsksjdsndfmqd……错了，啥叫你要龙门币抽成？！……啊啊啊啊别别别错了。”</i><br>
<sub>—— OOC致歉</sub></p>

<p align="center">
  <a href="docs/en/root-readme.md">English</a> ·
  简体中文 ·
  <a href="docs/zh-hant/root-readme.md">繁體中文</a> ·
  <a href="docs/ja/root-readme.md">日本語</a> ·
  <a href="docs/ko/root-readme.md">한국어</a>
</p>

<p align="center">
  <img src="public/example-page.png" alt="组装例子页面截图" width="420">
</p>

本仓库是《明日方舟》游戏内 WebView 页面"罗德岛动态频道"（Rhodes Island Communication Channel）的非官方前端重实现，依据页面分析独立编写。截至 2026 年 12 月 2 日，该频道仅在中国大陆服运营，其他服务器未展开此类社区运营。混淆页面标记显示原页面使用 React 18.3.1 与 Three.js；本重实现使用 Vite、TypeScript 6.0.3 等工程栈。

仓库是纯前端工程，不接入账号、鉴权、发帖等服务端。

## 仓库内容

- `packages/`：频道能力包，覆盖 feed 数据协议、作用域样式、受控 React 组件、全局音频仲裁，以及 Three.js 背景、WebGL 音乐封面两条独立渲染管线。
- `apps/replica`：最小组装例子，用一张配置表把公开包组合成完整频道页。下游可以修改它，也可以参照它写自己的宿主。
- `public/example/`：例子的演示输入。`posts/posts.json` 是前端演示数据；示例帖插图带画师水印，头像是占位 SVG，音频是两秒测试音。
- `packages/channel-assets/assets/`：频道界面、音频和 Three.js 背景资源，全局 BGM 是 `assets/audio/our-life.mp3`。素材权利归各自权利人，见 [NOTICE](NOTICE)。

维护细则、复刻边界、冻结基线和 fork 规则见[简体中文文档](docs/zh-hans/README.md)；面向 agent 的维护说明和低门槛二创入口见 [AGENTS.md](AGENTS.md)。

## 运行

需要 Node 22.13.0 及更高版本、pnpm 10.33.0。

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm dev` 固定使用 `http://127.0.0.1:8795/`。重启前先结束已有进程，避免热更新混入旧模块。

开发启动复用已准备好的字体，分包按源码和依赖变化增量编译。首次准备 TeX Gyre Heros 时从 GUST 官方归档下载并校验，缓存于 `.cache/fonts`；`pnpm prepare:fonts` 可重新执行完整校验。

`pnpm build` 输出 `dist/`，随后在仓库根目录执行 `pnpm preview` 预览构建产物。

## 组装例子

`apps/replica/example.config.ts` 收集组装输入：

- `text`：组件界面文案，模板用 `{name}` 插值。
- `feed`：运行时读取 `public/example/posts/posts.json`。
- `emojis`：表情短码映射。
- `assetsUrl`：由 `channel-assets` 解析出的 UI 贴图映射；缺省时组件使用内置矢量或文字兜底。
- `background`：由 `channel-assets` 解析出的 Three.js 背景资源映射；缺省时没有动态背景。

`posts.json` 用相对路径引用媒体，按数据文件自身 URL 解析；示例媒体按 `pic/`、`avater/`、`voice/` 子目录存放。字段和模板见[示例数据与素材模板](docs/zh-hans/01-example-feed.md)。

行内表情由 `@ricc-wc/arknights-emojis-stickers-icons` 依赖包查询渲染，固定为 `RICC-Without-Closure/arknights-emojis-stickers-icons` 的 commit `c3c63be`。构建会把依赖包中的表情图像纳入前端产物，权利声明见该包。未注册短码按原文本显示。

以下开关只属于本地例子，不属于上游行为：

- `demoCategoriesEnabled` 开启"文字、音乐、图片"三个前端演示分类，用于展示 `#` 素材和本地筛选。上游脚本存在分类、帖子和表情端点引用；本仓库未接入这些服务。
- `startupFailureDemo` 是开发环境的整页初始化异常演示，默认关闭。开启后显示 `initial-error.svg`、网络异常说明和错误码 `1005`；生产构建忽略此开关。

## 包

| 包 | 职责 |
| --- | --- |
| `channel-protocol` | Post/Feed 模型校验、资源地址规则、受限富文本解析、文案类型与插值 |
| `channel-assets` | 技术中立的频道资源语料与 canonical 文件名 manifest |
| `channel-text` | 示例中文界面文案表 |
| `channel-styles` | 只作用于 `.ricc-root` 的 CSS，尺寸使用 `--ricc-unit` 容器单位 |
| `channel-react` | 受控 React 组件与 hooks，数据、文案、资源和事件由宿主传入 |
| `channel-audio` | 全局 BGM 与帖子播放器的播放仲裁，不持有具体媒体文件 |
| `background-threejs` | 独立 Three.js 背景管线，不依赖 React |
| `music-webgl` | 独立原生 WebGL 音乐封面管线，不依赖 React 或 Three.js |

除 `channel-react` 外，其他包不依赖框架。React 与 React DOM 是 `channel-react` 的 peer dependency。

两条渲染管线的 GLSL 源码各自在包内 `src/shaders/` 维护，加载与头部约定见[背景包](packages/background-threejs/README.md)和[音乐包](packages/music-webgl/README.md)。包职责与宿主约束的完整说明见[包边界与消费方式](docs/zh-hans/02-package-boundaries.md)。

## 检查

```powershell
pnpm typecheck
pnpm lint
pnpm test
pnpm check:boundaries
pnpm test:e2e
```

`test:e2e` 先构建再用 Chromium 验证组装例子的渲染和交互。浏览器行为测试使用受控 feed fixture；`tests/example-public.test.ts` 检查公开示例 JSON 和本地引用。

Shader 渲染回归覆盖 1440px 与 390px 视口，默认使用 SwiftShader。Windows 上可在构建后运行 D3D11 检查，测试附件记录浏览器实际报告的 GPU：

```powershell
$env:RICC_WEBGL_BACKEND = "d3d11"
pnpm exec playwright test shaders.spec.ts
Remove-Item Env:RICC_WEBGL_BACKEND
```

## 许可与贡献

[LICENSE](LICENSE) | [NOTICE](NOTICE) | [额外商业许可](COMMERCIAL.md) | [第三方声明](THIRD_PARTY_NOTICES.md) | [贡献指南](CONTRIBUTING.md) | [AGENTS](AGENTS.md)

# 包边界与消费方式

本仓库按完整 GitHub 仓库消费，不按 npm 包发布。所有工作区包保持 `private`，内部依赖使用 `workspace:*`。下游克隆仓库后在 monorepo 中运行、修改或组装自己的宿主。

## 包职责

| 包                                 | 职责                                                          | 宿主约束                                        |
| ---------------------------------- | ------------------------------------------------------------- | ----------------------------------------------- |
| `@ricc-replica/channel-protocol`   | Post/Feed 模型、资源 URL 规则、受限富文本、界面文案类型       | 纯 TypeScript，无框架依赖                       |
| `@ricc-replica/channel-assets`     | 频道 UI、音频和 Three.js 背景资源及 canonical 文件名 manifest | 无框架依赖，不包含播放、渲染或编排行为          |
| `@ricc-replica/channel-text`       | 示例中文界面文案表                                            | 纯 TypeScript，无框架依赖                       |
| `@ricc-replica/channel-styles`     | 只作用于 `.ricc-root` 的样式，尺寸使用 `--ricc-unit`          | 由宿主导入 CSS 并提供字体                       |
| `@ricc-replica/channel-react`      | 受控 React 组件和 hooks                                       | React 与 React DOM 是 peer dependency           |
| `@ricc-replica/channel-audio`      | 全局 BGM 与帖子音频的播放仲裁                                 | 无框架依赖，不持有具体媒体文件                  |
| `@ricc-replica/background-threejs` | Three.js 背景管线                                             | 依赖 Three.js，不依赖 React，不持有默认场景文件 |
| `@ricc-replica/music-webgl`        | 原生 WebGL 音乐封面管线                                       | 不依赖 React 或 Three.js                        |

跨包消费只使用 `package.json` 的 `exports`。`src/` 内部文件不是公开接口。

## 宿主输入

宿主组合公开导出的组件、hooks、样式和协议解析函数时提供：

- 完整 `ChannelText` 文案表；
- 帖子数据和分类数据；
- 表情映射；
- UI、音频和背景资源 URL。默认实现从 `channel-assets` 解析，宿主可以替换其中的 URL；
- 容器宽度和 `--ricc-unit` 缩放策略；
- 打开、关闭、点赞、刷新等事件处理。

组件不写死文案，不主动读取网络数据，也不把业务状态写回宿主之外。当前冻结版本不提供单卡生成器模板。

## `apps/replica` 的位置

`apps/replica` 是一个最小组装例子，展示如何把公开包组合成完整频道页：

- `apps/replica/example.config.ts` 收集文案、feed、emoji，并把 `channel-assets` 中的 UI、音频和背景文件解析成 URL。
- `apps/replica/src/app/App.tsx` 连接布局、筛选、详情状态、点赞偏好和音频编排。
- `public/example/posts/posts.json` 提供这个例子的演示数据。

下游可以修改这个例子，也可以按同一边界写自己的宿主。

## 样式和资产边界

- 样式只影响 `.ricc-root` 内部。
- 尺寸使用 `--ricc-unit`；`apps/replica` 按 1920:1080 的宽高约束计算该单位，并同步 `html` 字号。移动端竖屏按官方条件旋转 `body`，手势和媒体过渡使用旋转后的逻辑坐标。页面级处理位于 [`useDesignScale.ts`](../../apps/replica/src/app/useDesignScale.ts) 和 [`shell.css`](../../apps/replica/src/shell.css)，不属于通用样式包。
- `channel-styles` 不内置字体文件，字体由宿主导入。
- `channel-assets` 通过 `./assets/*` 导出资源文件，通过根入口导出 canonical 文件名 manifest。
- `channel-react` 和 `background-threejs` 使用 manifest 中的文件名消费宿主传入的 URL 映射。
- `channel-audio` 只接收播放器实例，不直接读取 BGM 文件。
- 表情图像来自 `@ricc-wc/arknights-emojis-stickers-icons` 依赖包，依赖版本固定在 `apps/replica/package.json`。

## 验证边界

`pnpm build:packages` 使用 TypeScript project references 增量编译。构建信息保存在各包的 `dist/.tsbuildinfo`，未变化的包跳过编译；GLSL 包装模块单独检查，仅在内容变化时写入。`pnpm build:packages --force` 强制重编全部分包。

`pnpm test` 检查 feed 可解析、帖子 id 不重复、相对引用能映射到 `public/` 中真实存在的文件，并检查 `channel-assets` manifest 与包内文件一致。浏览器行为测试使用 `tests/browser/controlledFeedFixture.ts` 提供的受控 feed。fork 可以替换示例文案、图片、头像、音频和目录结构。

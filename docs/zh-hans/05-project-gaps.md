# 项目缺口

本文是冻结版缺口清单。每条按 Issue 记录事实、影响、下一步和验收标准。

状态只有三类：

- `实现缺口`：行为或接口没有接完整。
- `未验证`：还没有足够证据确认一致性。
- `范围外`：本仓库不接入，后续也不需要消缺。

## 实现缺口

### `coverParams` 的部分输入没有进入模型和渲染

- 标签：`implementation-gap`、`post-cover`
- 现状：示例数据包含 `backgroundUrl`、`gradientColor`、`maskRange`、`maskOpacity`、`backgroundBlur`。`parseFeed` 只保留 `coordinateText`、`textColor`、`fontSize` 和 `fluid`，`TextCover` 只读取 `textColor` 与 `fontSize`。
- 影响：下游写入这些字段不会改变渲染结果。
- 下一步：核对上游字段来源和实际效果，再补协议模型、渲染和测试。
- 验收：有效字段能改变封面渲染，浏览器测试覆盖该行为。

### 可露希尔入驻帖的分层封面合成未实现

- 标签：`implementation-gap`、`post-cover`
- 现状：背景图、渐变遮罩等分层合成效果没有完整还原。
- 影响：相关文字帖封面只能使用当前简化渲染。
- 下一步：按上游资源结构实现分层封面。
- 验收：背景、遮罩和文字层级与上游证据一致，并有浏览器对照记录。

### 公开示例音乐帖没有静态捕获帧

- 标签：`implementation-gap`、`example-feed`
- 现状：`public/example/posts/posts.json` 的音乐帖没有 `coverUrl`。
- 影响：公开示例不能展示音乐卡片静态捕获帧到详情 WebGL 流场的交接。该行为目前由 `tests/browser/controlledFeedFixture.ts` 覆盖。
- 下一步：为公开示例补一张权利清晰的封面图，或接受示例不覆盖该行为。
- 验收：公开示例音乐帖能在真实页面展示静态捕获帧交接，或本条作为设计选择关闭。

### `schemaVersion` 没有校验效果

- 标签：`implementation-gap`、`feed-protocol`
- 现状：`posts.json` 顶层保留 `schemaVersion`，`parseFeed` 不读取它。
- 影响：写入任何值都不会触发版本检查或迁移。
- 下一步：实现版本校验，或从模板和示例中移除该字段。
- 验收：协议行为与文档一致，测试覆盖版本输入。

### `pic` 和 `music` 可以缺少对应媒体

- 标签：`implementation-gap`、`feed-validation`
- 现状：`parseFeed` 不强制 `pic` 帖存在图片，也不强制 `music` 帖存在音乐资源。
- 影响：空媒体帖子能进入渲染层，最终表现取决于组件。
- 下一步：增加可选严格校验模式，保留当前宽容解析作为默认行为。
- 验收：严格模式能报告缺失媒体，默认模式行为不变。

### 运行时音量同步和静音接口未接入

- 标签：`implementation-gap`、`audio`
- 现状：上游 `AudioManager` 代码中存在 `syncGameVolumes`、`getVolumes` 和播放器级 `mute` 方法。本复刻初始化后只暴露只读 `musicVolume`、`sfxVolume`、`voiceVolume`。
- 影响：宿主不能在运行时同步音量，也不能通过音频管理器统一静音。
- 下一步：按上游证据补运行时音量同步接口。
- 验收：音量变化能同步到 BGM 和帖子播放器，单元测试覆盖更新顺序。

### 宽高比缩放和旋转处理未接完整

- 标签：`implementation-gap`、`layout`
- 现状：上游存在按 1920:1080 宽高比选择宽度或高度缩放的逻辑和旋转处理。本复刻的 `useDesignScale` 只按 `innerWidth / 1920` 设置 `--ricc-unit`。
- 影响：高度受限或旋转载荷下，版面尺寸可能与上游不一致。
- 下一步：按上游逻辑补宽度、高度和旋转条件。
- 验收：至少覆盖宽屏、窄高和旋转输入，并记录浏览器对照结果。

## 未验证

### 无障碍行为未审计

- 标签：`verification`、`accessibility`
- 现状：组件包含部分 aria 文本和键盘交互，没有完整审计。
- 影响：不能确认焦点顺序、屏幕阅读器文本、对比度和键盘路径是否完整。
- 下一步：按页面路径做一次无障碍审计。
- 验收：输出问题清单；已修复项有自动或人工验证记录。

### 字体保真未对照

- 标签：`verification`、`font`
- 现状：Noto Sans SC 与原版 Source Han Sans（思源黑体）同源，完整渲染对照尚未完成。
- 影响：字形、字宽和换行位置可能与官方页面不同。
- 下一步：对关键页面做渲染对照。
- 验收：记录字体来源、替换原因和关键页面截图差异。

### 真机与游戏内 WebView 未验收

- 标签：`verification`、`webview`
- 现状：自动验证主要在 Chromium 中运行。
- 影响：真实设备和游戏内容器中的输入、音频、缩放和 GPU 行为仍未确认。
- 下一步：在目标 Android 设备和游戏内 WebView 中验收核心路径。
- 验收：记录设备、容器版本、测试结果和差异截图。

## 范围外

### 官方帖子、分类、表情和鉴权接口

- 标签：`out-of-scope`、`upstream-api`
- 现状：上游脚本存在 `/api/posts`、`/api/categories`、`/api/emojis` 和鉴权逻辑引用。本仓库不接入真实服务端。
- 处理：保持纯前端仓库边界。下游可以在自己的业务层接入服务。
- 关闭条件：本条是范围声明，不进入实现计划。

## 已关闭的边界问题

- npm 发布形态：仓库按 GitHub 克隆消费，包保持 `private` 和 `workspace:*`。
- 示例内容测试：测试只检查协议解析、id 唯一和本地引用存在，不检查示例文案或素材清单。
- 单卡生成器：本次冻结不提供，也不维护相关模板。
- 行内表情素材清理由 `@ricc-wc/arknights-emojis-stickers-icons` 依赖包自身负责，本仓库只记录固定引用。

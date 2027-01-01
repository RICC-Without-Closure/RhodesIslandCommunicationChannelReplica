# 官方行为与复刻口径

本文列出已按上游证据复刻的行为。页面、资源路径和哈希见[冻结基线、fork 与协作](04-fork-baseline.md)。未列出的交互不视为已完成官方对照。

## 已复刻行为

- 音乐详情打开时全局 BGM 让位，帖子音频互斥，暂停使用音量斜坡，后台恢复有延迟。实现见 [`packages/channel-audio/src/manager.ts`](../../packages/channel-audio/src/manager.ts) 与 [`packages/channel-audio/src/player.ts`](../../packages/channel-audio/src/player.ts)。
- 音乐卡片信息流预览使用静态捕获帧，详情页使用独立 WebGL 流场。数据提供 `coverUrl` 或宿主提供捕获帧时走该路径。实现见 [`packages/music-webgl/README.md`](../../packages/music-webgl/README.md)。
- 音乐封面打开和关闭时使用独立媒体代理做过渡，不直接移动卡片内的实时画布。实现见 `channel-react` 的封面过渡组件。
- 详情背景遮罩在测量阶段保持透明，随后以 0.32 秒渐入（减少动画时为 80ms）；代理返回阶段以 0.42 秒渐出。媒体层保留独立的 0.12 秒交接，不使用遮罩的时长。实现见 [`PostDetail.tsx`](../../packages/channel-react/src/components/post/PostDetail.tsx) 和 [`main.css`](../../packages/channel-styles/src/main.css)。
- 分类标签使用逐字删除再逐字输入的打字机效果。实现见 [`useTypewriter.ts`](../../packages/channel-react/src/features/feed/useTypewriter.ts)。
- 溢出文本使用连续循环 marquee。实现见 [`Marquee.tsx`](../../packages/channel-react/src/components/post/Marquee.tsx)。
- 瀑布流入场按行错峰，向下滚动和向上滚动使用不同入场处理。实现见 [`useEntryMotion.ts`](../../packages/channel-react/src/features/feed/useEntryMotion.ts)。
- 页面按 1920:1080 的宽高约束缩放；移动端竖屏旋转 90 度，桌面竖屏保持原方向。旋转后的轮播、刷新和媒体过渡按逻辑坐标工作。实现见 [`useDesignScale.ts`](../../apps/replica/src/app/useDesignScale.ts) 和 [`viewport.ts`](../../packages/channel-react/src/features/viewport.ts)。
- 卡片点赞区显示 `likedBy` 姓名，点赞后把本人名称放在最前；按两行可用空间缩减姓名，放不下时显示计数。实现见 [`Like.tsx`](../../packages/channel-react/src/components/post/Like.tsx)。
- 信息流卡片摘要（`88055449`）：非音乐帖取 `content` 去首尾空白后至多两行（`split(/\r?\n/, 2)`）；剥除标记后若无可见文本则不渲染摘要。渲染走富文本默认 `rich`（`s4`，class `BmIMGe`），不再使用旧基线 `sK`+`mode:"plain"`，也不再写 `data-ellipsize`。CSS 对 `>br` 隐藏、对 `>span` 行钳。详情默认仍为 `rich`。
- 详情点赞文案对齐官方 `h7`：全量姓名拼接、无头像墙；本人点赞时青色自名前置。实现见 [`Like.tsx`](../../packages/channel-react/src/components/post/Like.tsx) 的 detail 分支。
- 音乐卡片标题/描述为单行 ellipsis（非 Marquee）；详情音乐说明仍用 Marquee。依据卡片 `ChNYM4` / `RzWPj9`。
- 详情多图箭头在端点不挂载；Lightbox 底栏（含单图 `1/1`）始终显示。
- 封面作者角标（`88055449`）：`sbui9L` 几何与半透明 `:before`；`canvas[data-author-backdrop]` 从封面 `img[data-author-source]`（或文字封面 SVG image）采样模糊铺底；多图卡附加 `_X4slz` 宽度约束。

具体差异、复现和处理进度统一放在 [GitHub Issues](https://github.com/RICC-Without-Closure/rhodes-island-communication-channel-replica/issues)。本文件记录当前实现，基线中需要保留的官方行为见[冻结基线](04-fork-baseline.md#本基线保留的官方行为)。

## `apps/replica` 的本地演示输入

`apps/replica` 是最小组装例子。以下输入属于这个例子：

- `demoCategoriesEnabled` 生成“文字、音乐、图片”三个前端演示分类。见 [`example.config.ts`](../../apps/replica/example.config.ts)。
- `startupFailureDemo` 在开发环境显示整页错误演示。见 [`example.config.ts`](../../apps/replica/example.config.ts)。
- 下拉刷新显示本地反馈，不请求帖子服务。见 [`App.tsx`](../../apps/replica/src/app/App.tsx)。
- `public/example/posts/posts.json` 是前端演示数据。

## 未接入的服务

上游脚本中存在帖子、分类、表情和鉴权端点引用。本仓库不接入账号、登录、鉴权、帖子、分类、点赞、发布、审核或运营后台服务。这些服务不属于前端复刻的实现范围。

## 新增行为口径

文档和 PR 需要区分三类来源：

1. 上游复刻：有基线证据；
2. 本仓库工程兜底：为了托管或构建运行的本地处理；
3. 下游新增：fork 或业务层自己实现的能力。

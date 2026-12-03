# 官方行为与复刻口径

本文列出已按上游证据复刻的行为。页面、资源路径和哈希见[冻结基线、fork 与协作](04-fork-baseline.md)。未列出的交互不视为已完成官方对照。

## 已复刻行为

- 音乐详情打开时全局 BGM 让位，帖子音频互斥，暂停使用音量斜坡，后台恢复有延迟。实现见 [`packages/channel-audio/src/manager.ts`](../../packages/channel-audio/src/manager.ts) 与 [`packages/channel-audio/src/player.ts`](../../packages/channel-audio/src/player.ts)。
- 音乐卡片信息流预览使用静态捕获帧，详情页使用独立 WebGL 流场。数据提供 `coverUrl` 或宿主提供捕获帧时走该路径。实现见 [`packages/music-webgl/README.md`](../../packages/music-webgl/README.md)。
- 音乐封面打开和关闭时使用独立媒体代理做过渡，不直接移动卡片内的实时画布。实现见 `channel-react` 的封面过渡组件。
- 分类标签使用逐字删除再逐字输入的打字机效果。实现见 [`useTypewriter.ts`](../../packages/channel-react/src/features/feed/useTypewriter.ts)。
- 溢出文本使用连续循环 marquee。实现见 [`Marquee.tsx`](../../packages/channel-react/src/components/post/Marquee.tsx)。
- 瀑布流入场按行错峰，向下滚动和向上滚动使用不同入场处理。实现见 [`useEntryMotion.ts`](../../packages/channel-react/src/features/feed/useEntryMotion.ts)。

设备、GPU、字体和网络状态的完整对照仍未完成，未验证项见[项目缺口](05-project-gaps.md)。

## `apps/replica` 的本地演示输入

`apps/replica` 是最小组装例子。以下输入属于这个例子：

- `demoCategoriesEnabled` 生成“文字、音乐、图片”三个前端演示分类。见 [`example.config.ts`](../../apps/replica/example.config.ts)。
- `startupFailureDemo` 在开发环境显示整页错误演示。见 [`example.config.ts`](../../apps/replica/example.config.ts)。
- 下拉刷新显示本地反馈，不请求帖子服务。见 [`App.tsx`](../../apps/replica/src/app/App.tsx)。
- `public/example/posts/posts.json` 是前端演示数据。

## 未接入的服务

上游脚本中存在帖子、分类、表情和鉴权端点引用。本仓库不接入账号、登录、鉴权、帖子、分类、点赞、发布、审核或运营后台服务。接口边界见[项目缺口](05-project-gaps.md)。

## 新增行为口径

文档和 PR 需要区分三类来源：

1. 上游复刻：有基线证据；
2. 本仓库工程兜底：为了托管或构建运行的本地处理；
3. 下游新增：fork 或业务层自己实现的能力。

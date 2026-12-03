# 冻结基线、fork 与协作

本仓库以一个固定的 WebView 快照为复刻基线。保真修正、下游 fork 和长期二创分支都要写明自己基于哪个基线。

## WebView 基线

| 项 | 值 |
| --- | --- |
| 基线日期 | 2026-12-02 |
| 页面 | `https://ak-webview.hypergryph.com/page/communication-channel` |
| 抓取时间 | `2026-12-02T13:16:28.841Z` |
| WebView 资源路径 | `m114Lb9F2RNzXrZy/communication_channel/` |
| 主脚本 | `index.b5507e.js` |
| 主脚本 SHA-256 | `5f21b2ccc0e2becb1afe479a2eac9a24aa3b9c9efadad6fa6db7bed09d7c6fbd` |
| 主样式 | `index.b74254.css` |
| 主样式 SHA-256 | `5ae930d5ac9117c3e3fb6da0f273a826cffb59e5e18b2c14e1266f0bfa15240b` |

`@ricc-wc/arknights-emojis-stickers-icons` 在 [`apps/replica/package.json`](../../apps/replica/package.json) 中固定到提交 `c3c63be58abb3eb8b12e945dae40a028fbec09a2`。

上游 WebView 更新后，先记录新的页面、脚本和哈希，再建立新基线。行为说明需要带上对应基线。

## 分支命名

下游 fork 或长期二创分支使用 WebView 基线日期和主脚本哈希前缀：

```text
fork/2026-12-02-5f21b2cc/<主题>
```

示例：

```text
fork/2026-12-02-5f21b2cc/doujin-feed
fork/2026-12-02-5f21b2cc/layout-experiment
```

## 主仓库接收范围

适合提交主仓库的内容：

- 有证据支持的保真修正；
- 本项目实现缺陷修复；
- 文档错误、链接错误和权利声明修正；
- 不引入新第三方权利风险的工程修复；
- 改善下游消费的模板或协议修正。

不适合提交主仓库的内容：

- 下游业务后端、账号、鉴权或发布系统；
- 主观视觉改造和运营功能；
- 无权再分发的游戏素材或官方完整构建；
- 没有证据却声称是官方行为的实现；
- 针对单一 fork 的文案、素材或业务定制。

## fork 工作方式

1. fork 或 clone 完整仓库。
2. 按基线格式建立分支。
3. 改演示输入时编辑 `public/example/posts/posts.json` 和 `public/example/` 下的素材。
4. 改组装方式时编辑 `apps/replica/`。它是最小组装例子，可以直接改，也可以参照它写新的宿主。
5. 组合包能力时使用各包 `package.json` 的 `exports`。
6. 发现主仓库缺陷时，用最小复现发 Issue 或 PR。
7. 下游新增能力在下游文档中标注为下游实现。

## PR 基本口径

Pull Request 需要说明：

- 修改类型：保真、缺陷、文档或工程边界；
- 官方证据或最小复现；
- 实际运行的验证命令；
- 跳过或未验证的项目；
- 新增的第三方素材或许可义务。

模板位于 `.github/pull_request_template.md`。贡献规则以根目录 [CONTRIBUTING.md](../../CONTRIBUTING.md) 为准。

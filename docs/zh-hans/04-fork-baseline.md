# 冻结基线、fork 与协作

本仓库以一个固定的 WebView 快照为复刻基线。保真修正、下游 fork 和长期二创分支都要写明自己基于哪个基线。

## WebView 基线

| 项 | 值 |
| --- | --- |
| 基线日期 | 2027-01-01 |
| 页面 | `https://ak-webview.hypergryph.com/page/communication-channel` |
| 抓取时间 | `2027-01-01T08:18:39.257Z` |
| WebView 资源路径 | `m114Lb9F2RNzXrZy/communication_channel/` |
| 主脚本 | `index.3e65bc.js` |
| 主脚本 SHA-256 | `88055449a7c19584aaea814633c818dc1dceb19e506e1591d9b7c875b4517921` |
| 主样式 | `index.599d21.css` |
| 主样式 SHA-256 | `24fb4a45482014bf3abd3b0516bc7c7000cea3390f4d6947078cba864e8a81f2` |
| 站点归档 | `site-20270101T081839Z-19ccd5e1fdc0`（SHA-256 `19ccd5e1fdc0…`） |

上一冻结时代：`2026-12-02` / 主脚本 `index.b5507e.js`（`5f21b2cc…`）/ 主样式 `index.b74254.css`（`5ae930d5…`）。换代清单见工作区 [`docs/replica-baseline-2027-01-01-plan/`](../../../docs/replica-baseline-2027-01-01-plan/README.md)。

`@ricc-wc/arknights-emojis-stickers-icons` 在 [`apps/replica/package.json`](../../apps/replica/package.json) 中固定到提交 `c3c63be58abb3eb8b12e945dae40a028fbec09a2`。

上游 WebView 更新后，先记录新的页面、脚本和哈希，再建立新基线。行为说明需要带上对应基线。

## 本基线保留的官方行为

以下记录若未另行标注，适用于上表中的 `88055449` 基线。从 `5f21b2cc` 沿用且本采集未改证据的条目仍保留，修改前先核对官方是否已经改变该行为。具体实现问题和进度使用 [GitHub Issues](https://github.com/RICC-Without-Closure/rhodes-island-communication-channel-replica/issues)，不在文档中另存缺口清单。

### 文字封面的四个参数不产生渲染效果

`gradientColor`、`maskRange`、`maskOpacity`、`backgroundBlur` 会经过官方数据归一化和组件传参，但最终 SVG 组件 `K` 不读取它们。不能因为协议保留了字段，就为其新增渐变、遮罩或模糊效果。

这四个字段连同 `backgroundUrl`、`coordinateText` 属于服务端合成记录。官方文字帖同时下发烘好的成品图 `coverUrl` 与 `coverParams`：`backgroundUrl` 是合成前的原始底图，四个参数记录合成输入（渐变底色、遮罩范围/透明度、底图模糊）。客户端只把成品图铺底，再用 `textColor`、`fontSize` 现场绘制标题；`coordinateText` 仅随归一化保留（缺省回退 `title`），没有客户端读取点。抓包中这些参数的值（如 `#23c7c9` 渐变、94/100 遮罩）对应出图工艺，不是客户端渲染约定。

- 数据依据：官方 feed 中 `type: "text"` 帖子同时携带 `coverUrl`（成品 PNG）与 `coverParams.backgroundUrl`（原始底图）加合成参数；演示数据中 `coverUrl`、`backgroundUrl` 均为 `null` 时输出纯色底板铭牌。
- 代码依据：`index.3e65bc.js`（及上一时代 `index.b5507e.js`）中文字封面归一化与 SVG 组件路径；成品图铺底、客户端只应用 `textColor`/`fontSize` 的结论在本采集中仍成立。偏移以当前主脚本为准，不沿用旧文件的字符偏移。
- 行为验证：固定标题、背景、文字颜色和字号，分别传入黑/白渐变色、0/100 遮罩范围、0/1 遮罩透明度、0/100 背景模糊。2026-12-04 在本机离线回放、Chromium/SwiftShader、1440×1000、减少动画开启时，两次输出的完整封面 SVG 相同。
- 保留方式：不为这些字段补客户端合成。该路径使用已渲染的背景图；不能把旧的“分层合成缺失”判断当成实现依据。`textColor`、`fontSize` 仍由客户端应用，不在本节范围内。

### 竖屏旋转取决于移动端 UA

官方页面在桌面禁用自动旋转，在移动端保留按视口宽高决定旋转的分支。桌面竖屏不旋转，不能为了统一布局而扩成“所有竖屏都旋转”。

- 代码依据：模块 `7044` 的 `e2` 和页面装配处的移动端 UA 判断；缩放函数位于字符偏移 `203538–203759`。
- 行为验证：同为 390×844，桌面 UA 保持纵向、单位为 3.25px；Android UA 旋转 90 度，逻辑尺寸为 844×390、单位为 5.77778px。旋转分支把奇数尺寸向上补到偶数，并按逻辑宽高的 1920:1080 约束缩放。
- 保留方式：按原有触发条件和坐标换算还原，不另设响应式规则。

### 主分支实现的行为对照

2026-12-04 在本机 Chromium/SwiftShader 离线回放中，对当前实现与冻结官方页面提供相同输入，得到以下一致结果：

| 条件 | 官方与当前实现 |
| --- | --- |
| 桌面 1920×720 | 不旋转，单位 10.6667px |
| 桌面 390×844 | 不旋转，单位 3.25px |
| Android UA 390×844 | 旋转 90 度，逻辑尺寸 844×390，top 227px、left -227px，单位 5.77778px |
| 同一 Android 页面改为 844×390 | 恢复不旋转，清除 top/left，单位 5.77778px |
| 同一 Android 页面改为 391×845 | 逻辑尺寸补为 846×392，单位 5.80741px |
| Alpha、Beta、Gamma、Delta 四位点赞用户，统一 16px/20px 字体 | 宽 220px 显示全部姓名；110px 显示“Alpha、Beta等4人点赞”；55px 和 20px 显示“4人点赞” |

布局对照检查了 `body` 尺寸、偏移、旋转矩阵和 `html` 字号；点赞对照检查了实际显示文本。`tests/browser/fidelity.spec.ts` 覆盖缩放、连续尺寸变化、旋转后的详情与轮播、大图返回和点赞切换。原生游戏 WebView 与真实设备未在本轮验收。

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

## 主线与基线冻结

`main` 始终承接**当前/下一版**官方 WebView 的复刻增量，不把某个历史官方呈现锁死在主线上。

冻结某一版官方呈现时：在 `main` 已对齐该版证据后，**直接从当时的 `main` 复制**出冻结标记，名称使用基线日期 + 复刻所依据的官方产物哈希（与上表一致，取主脚本 SHA-256 前 8 位；需要时可在基线表中另记站点归档哈希作对照）：

```text
baseline/2026-12-02-5f21b2cc
```

习惯口径：

- **不同冻结标记**保全官方在不同时期的呈现，以及复刻仓在宣称对齐该时期时的代码状态；查看“某日期前的基线内容”时 checkout 对应 `baseline/<日期>-<哈希>`。
- **同一时期在 `main` 上的多笔 commit** 是对着**同一次** WebView 产物做的复刻迭代；冻结前不必把这些 commit 拆到旁路分支。
- 冻结完成后，`main` 继续增加下一版官方变更的对齐工作；新采集不自动改写本页基线表，换代时再更新上表并另做新的冻结标记。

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

## 官方快照与离线对照工具

[RICC-Without-Closure/arknights-ricc-webview-extractor](https://github.com/RICC-Without-Closure/arknights-ricc-webview-extractor) 用于采集官方页面静态快照并在本机离线回放。对照时使用本页记录的冻结快照与哈希，不以新采集结果自动替换基线。

此链接是预定公开仓库地址，目前尚未上传。

## PR 基本口径

Pull Request 需要说明：

- 修改类型：保真、缺陷、文档或工程边界；
- 官方证据或最小复现；
- 实际运行的验证命令；
- 跳过或未验证的项目；
- 新增的第三方素材或许可义务。

模板位于 `.github/pull_request_template.md`。贡献规则以根目录 [CONTRIBUTING.md](../../CONTRIBUTING.md) 为准。

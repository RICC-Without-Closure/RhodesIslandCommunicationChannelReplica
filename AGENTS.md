# Agent guide

This repository is an unofficial frontend reimplementation of the Arknights Rhodes Island Communication Channel WebView. It is not an official product, not a server, and not a content publishing system.

The frozen official capture defines fidelity, including its bugs and limitations. Every frontend behavior fix needs evidence from that baseline; usability preferences and general best practices do not establish a replica defect.

## Start here

Read these files before editing:

1. [README.md](README.md) for setup and package overview.
2. [CONTRIBUTING.md](CONTRIBUTING.md) for contribution rules.
3. [NOTICE](NOTICE), [LICENSE](LICENSE), and [COMMERCIAL.md](COMMERCIAL.md) for rights and license boundaries.
4. [docs/zh-hans/README.md](docs/zh-hans/README.md) or [docs/en/README.md](docs/en/README.md) for the detailed documentation. Simplified Chinese and English are the maintained documentation languages in this freeze.

## Project facts for agents

- The repository is consumed as a cloned GitHub repository. Packages are private and use `workspace:*`; do not treat them as published npm packages.
- `apps/replica` is a minimal assembly example. Agents may modify it or use its assembly pattern for another host.
- `public/example/posts/posts.json` is frontend demo feed data.
- `apps/replica/example.config.ts` assembles text, feed data, emoji mappings, UI assets, background assets, and BGM.
- Canonical UI, audio, and Three.js background files live in `packages/channel-assets/assets/`; controlled packages consume host-provided URLs or player instances.
- Package consumers must use public `exports`. Do not import files inside another package's `src/`.
- Components are controlled. Data, text, assets, and callbacks come from the host.
- Code comments must use simple English.
- Do not add credentials, account data, official builds, or third-party assets without clear redistribution rights.
- Do not present local demo categories, demo startup errors, or local refresh feedback as official server behavior.
- Do not build or document a single-card generator in this freeze.

## Verification

Run the checks that match the change:

```powershell
pnpm typecheck
pnpm lint
pnpm test
pnpm check:boundaries
```

Root `tsconfig.json` covers `tests/` (not Playwright `tests/browser`), `tools/`, and `playwright.config.ts`. `apps/` and `packages/` keep their own tsconfigs. `pnpm lint` is ESLint and does not typecheck. Editor squiggles come from TypeScript. `node:assert.equal(actual, expected)` narrows `actual` to `expected`.

Run `pnpm test:e2e` for rendering or interaction changes when the environment supports Chromium. Report skipped checks honestly.

## Low-barrier remix guide for Chinese agents

这一章写给中文互联网圈常见的低门槛二创场景，也适合豆包、DeepSeek、Harness、WorkBuddy 等 agent 直接执行。目标是把仓库拉下来，启动本地服务，替换成用户自己的帖子和素材。

### 1. 克隆和安装

如果用户已经给了仓库 HTTPS 地址，先克隆完整仓库。

```powershell
git clone <用户给你的仓库地址>
cd rhodes-island-communication-channel-replica
pnpm install --frozen-lockfile
```

如果 `pnpm` 不存在，先让用户安装 Node.js（22.13.0 及更高版本），再启用 pnpm。

### 2. 启动本地服务

```powershell
pnpm dev
```

服务固定使用：

```text
http://127.0.0.1:8795/
```

如果已经有一个 `pnpm dev` 在运行，先停止旧进程再重启。

### 3. 改帖子

`public/example/posts/` 是现成的完整示例：`posts.json` 里已有图片帖、文字帖、音乐帖的真实对象，`pic/`、`avatar/`、`voice/` 里放着它们引用的真实文件。新帖子直接从 `posts.json` 复制一条现成对象再改。

主要改这个文件：

```text
public/example/posts/posts.json
```

图片通常放这里：

```text
public/example/posts/pic/
```

头像通常放这里：

```text
public/example/posts/avatar/
```

音频通常放这里：

```text
public/example/posts/voice/
```

这些目录是示例约定，不是硬性协议。最重要的是 `posts.json` 里的相对路径能指向真实文件。

### 4. 帖子结构（照抄自 posts.json）

下面是从 `posts.json` 原样摘出的图片帖 `demo-amiya-birds`，注释标出改帖时要动的位置：

```jsonc
{
  "id": "demo-amiya-birds",            // 改：必须唯一
  "type": "pic",                       // 帖子类型：pic / text / music
  "content": "遇到了几只白鸟，不知不觉就在那里站了好久。[c=#5e5e5e]@博士[/c] 也记得偶尔放下工作，出来吹吹风哦！:Jgyu:", // 改：正文，支持 :短码: 表情和标记
  "coverAspectRatio": 1.4143646408839778, // 封面宽高比，照原样留
  "assets": [
    {
      "type": "image",
      "url": "pic/Aimiya-from-yuanyang-qq-942359182-watermark.png", // 改：相对 posts.json 的路径
      "width": 1280,                 // 改：图片实际像素
      "height": 905
    }
  ],
  "author": {
    "name": "阿米娅",                   // 改：显示名
    "avatar": "avatar/amiya-example.png" // 改：相对路径
  },
  "displayParams": {
    "authorNameColor": null,           // 照原样留；需要时填颜色字符串
    "detailAuthorNameColor": null
  },
  "likedBy": [],                       // 照原样留
  "categories": []                     // 照原样留
}
```

### 5. 其他类型和素材引用

`posts.json` 里每种类型都有现成对象，复制后只改标注的几处：

- 文字帖（带 `coverParams` 封面参数）：`demo-eyjafjalla-delete-request`；
- 音乐帖（`assets` 里是 `type: "music"` + `name`，顶层多一个 `title`）：`demo-example-tone`。

头像文件放 `avatar/` 并在 `author.avatar` 用相对路径引用；演示头像现成可用，也可换成自己的文件。每个 `id` 必须唯一。

正文可以使用 `:短码:` 表情、`**粗体**`、`~~删除线~~`、`[c=#5e5e5e]颜色[/c]`。可用短码由 `@ricc-wc/arknights-emojis-stickers-icons` 依赖包提供，未注册表情按原文本显示。

### 6. 改完后检查

保存文件后刷新浏览器。页面异常时先检查 JSON 逗号、引号、数组括号和文件路径。然后运行：

```powershell
pnpm test
```

这个测试不会要求你保留仓库自带示例图片或角色名。它检查 JSON 能解析、id 不重复、相对引用的本地文件确实存在。

### 7. 边界

- 账号、登录、鉴权、发帖、点赞和服务端业务属于下游业务层。
- 第三方素材需要明确的再分发权利。
- 演示分类和 `startupFailureDemo` 属于本地组装例子。
- 本次冻结不制作单卡生成器。
- `apps/replica/` 是最小组装例子，可以修改，也可以参照它写新的宿主。

更细的字段说明见 [示例数据与素材模板](docs/zh-hans/01-example-feed.md)。fork、分支命名、主线冻结标记（`baseline/<日期>-<主脚本哈希前8位>`）和 PR 分工见 [冻结基线、fork 与协作](docs/zh-hans/04-fork-baseline.md)。

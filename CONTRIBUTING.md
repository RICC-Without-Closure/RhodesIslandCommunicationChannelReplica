# Contributing / 贡献指南

This repository maintains an unofficial frontend reimplementation of the official channel. Accepted: fidelity fixes, bug fixes, compatibility fixes, and documentation improvements. Community business features, subjective visual changes, and downstream customization belong in downstream repositories. For the frozen baseline, fork branch naming, and what the main repository accepts, see [Frozen baseline, forks, and collaboration](docs/en/04-fork-baseline.md) / [冻结基线、fork 与协作](docs/zh-hans/04-fork-baseline.md).

本仓库维护官方频道的非官方前端重实现。接受保真修正、缺陷修复、兼容性修复和文档改进。社区业务功能、主观视觉改造和下游定制请在下游仓库维护。冻结基线、fork 分支命名和主仓库收纳范围见 [冻结基线、fork 与协作](docs/zh-hans/04-fork-baseline.md)。

## Language / 语言

- Issues and Discussions may use Chinese or English; Simple English is recommended.

  Issue 和 Discussion 可以使用中文或英文，推荐 simple English。

- Pull requests may use Chinese or English; Simple English is recommended.

  Pull Request 可以使用中文或英文，推荐 simple English。

- Code comments use Simple English.

  代码注释使用 simple English。

## Code boundaries / 代码边界

- Packages are consumed through `package.json` `exports`; do not import internal files across packages.

  包通过 `package.json` 的 exports 消费，不跨包引用内部文件。

- Packages other than `channel-react` do not depend on React or Vue.

  `channel-react` 之外的包不依赖 React 或 Vue。

- Components have no hardcoded text, fetch no network data, and keep no state outside the host; text comes in through `ChannelProvider`'s `text`.

  组件不写死文案、不读取网络数据、不保存状态到宿主之外；文案通过 `ChannelProvider` 的 `text` 传入。

- Styles only apply inside `.ricc-root`; sizes use `--ricc-unit`.

  样式只作用于 `.ricc-root`，尺寸使用 `--ricc-unit`。

- Unregistered emoji shortcodes render as plain text; do not invent placeholder content for missing assets.

  未注册的表情短码按原文本渲染，不为缺失资源发明占位内容。

## Not accepted / 不接收的内容

- Credentials, account data, official complete builds, or assets without redistribution rights.

  凭据、账号数据、官方完整构建、无权再分发的素材。

- Third-party assets such as game logos, buttons, icons, backgrounds, and textures; see [NOTICE](NOTICE).

  游戏 Logo、按钮、图标、背景、纹理等第三方素材，见 [NOTICE](NOTICE)。

- Server, authentication, or content-publishing facilities. This repository is frontend-only.

  服务端、鉴权或内容发布设施。本仓库是纯前端仓库。

## Verification / 验证

Run the check commands in the README before submitting, and state in the PR which checks ran and which did not.

提交前运行 README 中的检查命令，并在 PR 中写明执行结果和未运行的项目。

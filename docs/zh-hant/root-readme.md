<h1 align="center">Rhodes Island Communication Channel Replica</h1>

<p align="center">
  <img src="../../public/logo.svg" alt="RICC logo" width="160">
</p>

<p align="center">
  <a href="https://github.com/RICC-Without-Closure/rhodes-island-communication-channel-replica/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/RICC-Without-Closure/rhodes-island-communication-channel-replica/ci.yml?branch=main&amp;style=flat-square" alt="CI"></a>
  <a href="../../LICENSE"><img src="https://img.shields.io/badge/license-PolyForm--Noncommercial--1.0.0-orange?style=flat-square" alt="License: PolyForm Noncommercial 1.0.0"></a>
  <a href="../../package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.13.0-blue?style=flat-square" alt="Node"></a>
  <a href="../../package.json"><img src="https://img.shields.io/badge/pnpm-10.33.0-orange?style=flat-square" alt="pnpm"></a>
</p>

<p align="center">羅德島動態頻道的非官方前端重新實作。</p>

<p align="center"><i>「泰拉大地上的各位網友大家好，這裡是羅德島的博士。聽說最近我們的內部頻道傳出去了很多內容，各位都想吃瓜體驗，還有人私訊問我。嗯嗯，我剛剛潛進可露希爾的辦公電腦，拿到了她的羅德島動態頻道平台原始碼，噓，別讓%ㄇㄨㄋㄎㄜㄐㄋㄎㄘㄏ……不對，什麼叫你要龍門幣抽成？！……啊啊啊母湯母湯我錯了。」</i><br>
<sub>—— OOC致歉</sub></p>

<p align="center">
  <a href="../en/root-readme.md">English</a> ·
  <a href="../../README.md">简体中文</a> ·
  繁體中文 ·
  <a href="../ja/root-readme.md">日本語</a> ·
  <a href="../ko/root-readme.md">한국어</a>
</p>

<p align="center">
  <img src="../../public/example-page.png" alt="組裝範例頁面截圖" width="420">
</p>

本倉庫是鷹角網路發行的《明日方舟》遊戲內 WebView 頁面「羅德島動態頻道」（Rhodes Island Communication Channel）的非官方前端重新實作，依據頁面分析獨立編寫。截至 2026 年 12 月 2 日，此社群頻道僅在大陸服營運，其他伺服器均未展開此類社群經營。混淆頁面標記顯示原頁面使用 React 18.3.1 與 Three.js；本重實作採用 Vite、TypeScript 6.0.3 等工程棧。

這是純前端倉庫：沒有伺服器、沒有帳號驗證、沒有內容發布流水線。倉庫提供資料協議、作用域樣式、React 元件和兩個獨立渲染管線，`apps/replica` 是最小組裝範例，用一張設定表把這些能力裝配成完整頻道頁。

預設範例在執行時讀取 `public/example/posts/posts.json`，媒體按 `pic/`、`avater/`、`voice/` 子目錄分類。頻道正規素材集中在 `packages/channel-assets/assets/`，全域 BGM 是 `assets/audio/our-life.mp3`。遊戲相關素材的權利歸各自權利人，見 [NOTICE](../../NOTICE)。

## 運行

需要 Node 22.13.0 及更高版本、pnpm 10.33.0。

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

開發啟動會重用已準備的字型，並按原始碼與依賴變化增量編譯分包。執行 `pnpm build` 後，可在倉庫根目錄執行 `pnpm preview` 預覽產物。

`apps/replica/example.config.ts` 收集這個範例的組裝輸入，介面文案、帖子資料、表情映射和資源目錄都在這一張表裡。元件不寫死文案，未註冊的表情短碼按原文本顯示。

詳細的包說明、檢查命令、素材位置、依賴與貢獻規則見[簡體中文說明](../../README.md)或 [English guide](../en/README.md)。

[LICENSE](../../LICENSE) | [NOTICE](../../NOTICE) | [COMMERCIAL](../../COMMERCIAL.md) | [第三方聲明](../../THIRD_PARTY_NOTICES.md) | [貢獻指南](../../CONTRIBUTING.md) | [AGENTS](../../AGENTS.md)

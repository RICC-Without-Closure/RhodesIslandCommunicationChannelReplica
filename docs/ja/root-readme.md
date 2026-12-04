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

<p align="center">ロドス・アイランド・コミュニケーション・チャンネルの非公式フロントエンド再実装。</p>

<p align="center"><i>「テラのネット民のみんな、こんにちは。ロドスのドクターです。最近、うちの内部チャンネルの内容がかなり外に流れたらしく、みんな野次馬根性丸出しで見に来てるみたいだね。DMまで送ってくる人もいて、ええと、私はさっきクロージャのオフィスのPCに忍び込んで、彼女のロドス・コミュニケーションチャンネルプラットフォームのソースコードを入手しました。しーっ、誰にも言うなよ%あjsksjdsんdfmqd……違う、龍門幣でピンハネするってどういうこと?! ……あああ待って待ってごめんって。」</i><br>
<sub>—— キャラ崩壊のお詫び</sub></p>

<p align="center">
  <a href="../en/root-readme.md">English</a> ·
  <a href="../../README.md">简体中文</a> ·
  <a href="../zh-hant/root-readme.md">繁體中文</a> ·
  日本語 ·
  <a href="../ko/root-readme.md">한국어</a>
</p>

<p align="center">
  <img src="../../public/example-page.png" alt="組み立て例ページのスクリーンショット" width="420">
</p>

ハイパーグリフが発行する『アークナイツ』ゲーム内 WebView ページ「ロドス・アイランド・コミュニケーション・チャンネル」（Rhodes Island Communication Channel）のページ分析に基づく独立した再実装です。2026年12月2日時点では、このコミュニティチャンネルは中国大陸サーバーでのみ運営されており、他の地域サーバーではこの種のコミュニティ運営は展開されていません。難読化されたページのマーカーからは、元ページが React 18.3.1 と Three.js を使用していることを確認しました。この再実装では別途 Vite と TypeScript 6.0.3 などのエンジニアリングスタックを採用しています。

『アークナイツ』ロドス・アイランド・コミュニケーション・チャンネルの非公式フロントエンド再実装です。データプロトコル、スコープ付きスタイル、React コンポーネント、2 つの独立したレンダリングパイプラインを提供します。`apps/replica` は 1 つの設定テーブルで組み立てられた最小限の組立例です。

このリポジトリはフロントエンドのみです。サーバー、認証、コンテンツ公開パイプラインはありません。

既定の例は実行時に `public/example/posts/posts.json` を読み込み、メディアは `pic/`、`avater/`、`voice/` のサブフォルダに分類されます。チャンネルの正規素材は `packages/channel-assets/assets/` に集約され、全体 BGM は `assets/audio/our-life.mp3` です。素材の配置と依存関係は[英語の説明](../en/root-readme.md)を参照してください。ゲーム素材の権利は各権利者に帰属します。[NOTICE](../../NOTICE) をご確認ください。

## 実行

Node 22.13.0 以上、pnpm 10.33.0 が必要です。

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

開発起動時は準備済みのフォントを再利用し、ソースと依存関係の変更に応じてパッケージを増分ビルドします。`pnpm build` の後、リポジトリのルートで `pnpm preview` を実行すると成果物をプレビューできます。

`apps/replica/example.config.ts` はこの例の組立入力を集めたファイルです。画面テキスト、投稿データ、絵文字マッピング、素材ディレクトリはこのテーブルにあります。コンポーネントに固定のテキストはなく、未登録の絵文字ショートコードはそのままのテキストとして表示されます。

## 詳細文書

- [English guide](../en/README.md)
- [简体中文文档](../zh-hans/README.md)

[LICENSE](../../LICENSE) | [NOTICE](../../NOTICE) | [COMMERCIAL](../../COMMERCIAL.md) | [サードパーティ通知](../../THIRD_PARTY_NOTICES.md) | [貢献ガイド](../../CONTRIBUTING.md) | [AGENTS](../../AGENTS.md)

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

<p align="center">로도스 커뮤니케이션 채널의 비공식 프론트엔드 재구현입니다.</p>

<p align="center"><i>“테라의 네티즌 여러분, 안녕하세요. 로도스 아일랜드의 박사입니다. 최근 우리 내부 채널 내용이 밖으로 꽤 새어 나갔다고 들었는데, 다들 팝콘 들고 구경하러 오셨더군요. DM까지 보내시는 분들도 있더라고요. 음, 방금 클로저의 사무실 PC에 몰래 들어가 그녀의 로도스 커뮤니케이션 채널 플랫폼 소스 코드를 슬쩍 가져왔습니다. 쉿, 들키지 않%ㅏㅓㅁ니아ㅓㄴㅁ…… 아니, 용문폐로 수수료를 떼겠다는 게 무슨 소리야?! ……아아아 잠깐만, 잘못했어요.”</i><br>
<sub>—— 캐붕 사과</sub></p>

<p align="center">
  <a href="../en/root-readme.md">English</a> ·
  <a href="../../README.md">简体中文</a> ·
  <a href="../zh-hant/root-readme.md">繁體中文</a> ·
  <a href="../ja/root-readme.md">日本語</a> ·
  한국어
</p>

<p align="center">
  <img src="../../public/example-page.png" alt="조립 예시 페이지 스크린샷" width="420">
</p>

하이퍼그리프가 발행하는 『명일방주』 게임 내 WebView 페이지인 로도스 커뮤니케이션 채널(Rhodes Island Communication Channel)의 페이지 분석을 바탕으로 독립적으로 재구현했습니다. 2026년 12월 2일 기준으로는 이 커뮤니티 채널이 중국 본토 서버에서만 운영되며, 다른 지역 서버에서는 이런 형태의 커뮤니티 운영이 진행되지 않았습니다. 난독화된 페이지의 표식에서는 원본 페이지가 React 18.3.1과 Three.js를 사용함을 확인했습니다. 이 재구현은 별도로 Vite와 TypeScript 6.0.3 등의 엔지니어링 스택을 사용합니다.

『명일방주』 로도스 커뮤니케이션 채널의 비공식 프론트엔드 재구현입니다. 데이터 프로토콜, 스코프 스타일, React 컴포넌트와 두 개의 독립 렌더링 파이프라인을 제공합니다. `apps/replica`는 하나의 설정 테이블로 조립된 최소 조립 예제입니다.

이 저장소는 프론트엔드 전용입니다. 서버, 인증, 콘텐츠 배포 파이프라인이 없습니다.

기본 예제는 실행 중 `public/example/posts/posts.json`을 읽으며, 미디어는 `pic/`, `avater/`, `voice/` 하위 폴더로 분류됩니다. 채널의 정규 에셋은 `packages/channel-assets/assets/`에 모여 있으며, 전역 BGM은 `assets/audio/our-life.mp3`입니다. 에셋 위치와 의존성은 [영어 안내](../en/root-readme.md)를 참고하세요. 게임 에셋의 권리는 각 권리자에게 있습니다. [NOTICE](../../NOTICE)를 참고하세요.

## 실행

Node 22.13.0 이상, pnpm 10.33.0이 필요합니다.

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

개발 시작 시 준비된 폰트를 재사용하고 소스와 의존성 변경에 따라 패키지를 증분 빌드합니다. `pnpm build` 후 저장소 루트에서 `pnpm preview`를 실행하면 빌드 결과를 미리 볼 수 있습니다.

`apps/replica/example.config.ts`는 이 예제의 조립 입력을 모은 파일입니다. 화면 텍스트, 게시글 데이터, 이모지 매핑, 에셋 디렉터리가 이 테이블에 있습니다. 컴포넌트에는 하드코딩된 텍스트가 없으며, 등록되지 않은 이모지 단축코드는 원래 텍스트 그대로 표시됩니다.

## 문서 더 보기

- [English guide](../en/README.md)
- [简体中文文档](../zh-hans/README.md)

[LICENSE](../../LICENSE) | [NOTICE](../../NOTICE) | [COMMERCIAL](../../COMMERCIAL.md) | [서드파티 고지](../../THIRD_PARTY_NOTICES.md) | [기여 가이드](../../CONTRIBUTING.md) | [AGENTS](../../AGENTS.md)

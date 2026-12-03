# Official behavior and replica rules

This file lists behavior replicated against upstream evidence. See [Frozen baseline, forks, and collaboration](04-fork-baseline.md) for the page, asset paths, and hashes. Interactions not listed here are not considered verified against the official page.

## Replicated behavior

- When a music detail opens, the global BGM yields; post audio is mutually exclusive; pauses use a volume ramp; background resume has a delay. See [`packages/channel-audio/src/manager.ts`](../../packages/channel-audio/src/manager.ts) and [`packages/channel-audio/src/player.ts`](../../packages/channel-audio/src/player.ts).
- Music cards use a static captured frame in the feed preview and an independent WebGL fluid field on the detail page. That path runs when the data provides `coverUrl` or the host provides a captured frame. See [`packages/music-webgl/README.md`](../../packages/music-webgl/README.md).
- Music cover open and close transition through an independent media proxy instead of moving the live canvas inside the card. See the cover transition component in `channel-react`.
- Category labels use a typewriter effect that deletes then retypes character by character. See [`useTypewriter.ts`](../../packages/channel-react/src/features/feed/useTypewriter.ts).
- Overflowing text uses a continuous looping marquee. See [`Marquee.tsx`](../../packages/channel-react/src/components/post/Marquee.tsx).
- Waterfall entry staggers by row and uses different entry handling for downward and upward scrolling. See [`useEntryMotion.ts`](../../packages/channel-react/src/features/feed/useEntryMotion.ts).

Full comparison across devices, GPUs, fonts, and network states is not done; unverified items are tracked in [Project gaps](05-project-gaps.md).

## Local demo inputs of `apps/replica`

`apps/replica` is the minimal assembly example. These inputs belong to that example:

- `demoCategoriesEnabled` generates the three frontend demo categories "text, music, picture". See [`example.config.ts`](../../apps/replica/example.config.ts).
- `startupFailureDemo` shows a full-page error demo in development. See [`example.config.ts`](../../apps/replica/example.config.ts).
- Pull-to-refresh shows local feedback and does not call a post service. See [`App.tsx`](../../apps/replica/src/app/App.tsx).
- `public/example/posts/posts.json` is frontend demo data.

## Services not connected

Upstream scripts reference post, category, emoji, and authentication endpoints. This repository does not connect to account, login, authentication, post, category, like, publishing, moderation, or operations backend services. The interface boundary is recorded in [Project gaps](05-project-gaps.md).

## Rules for new behavior

Docs and PRs distinguish three sources:

1. upstream replica: backed by baseline evidence;
2. local engineering fallback: local handling needed for hosting or building;
3. downstream addition: implemented by a fork or business layer.

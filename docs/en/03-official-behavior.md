# Official behavior and replica rules

This file lists behavior replicated against upstream evidence. See [Frozen baseline, forks, and collaboration](04-fork-baseline.md) for the page, asset paths, and hashes. Interactions not listed here are not considered verified against the official page.

## Replicated behavior

- When a music detail opens, the global BGM yields; post audio is mutually exclusive; pauses use a volume ramp; background resume has a delay. See [`packages/channel-audio/src/manager.ts`](../../packages/channel-audio/src/manager.ts) and [`packages/channel-audio/src/player.ts`](../../packages/channel-audio/src/player.ts).
- Music cards use a static captured frame in the feed preview and an independent WebGL fluid field on the detail page. That path runs when the data provides `coverUrl` or the host provides a captured frame. See [`packages/music-webgl/README.md`](../../packages/music-webgl/README.md).
- Music cover open and close transition through an independent media proxy instead of moving the live canvas inside the card. See the cover transition component in `channel-react`.
- The detail backdrop stays transparent during measurement, then fades in over 0.32 seconds (80ms with reduced motion); it fades out over 0.42 seconds during proxy return. The media layer keeps its separate 0.12-second handoff. See [`PostDetail.tsx`](../../packages/channel-react/src/components/post/PostDetail.tsx) and [`main.css`](../../packages/channel-styles/src/main.css).
- Category labels use a typewriter effect that deletes then retypes character by character. See [`useTypewriter.ts`](../../packages/channel-react/src/features/feed/useTypewriter.ts).
- Overflowing text uses a continuous looping marquee. See [`Marquee.tsx`](../../packages/channel-react/src/components/post/Marquee.tsx).
- Waterfall entry staggers by row and uses different entry handling for downward and upward scrolling. See [`useEntryMotion.ts`](../../packages/channel-react/src/features/feed/useEntryMotion.ts).
- The page scales against both dimensions of a 1920:1080 design. Mobile portrait rotates 90 degrees; desktop portrait keeps its orientation. Carousel gestures, refresh, and media transitions use logical coordinates after rotation. See [`useDesignScale.ts`](../../apps/replica/src/app/useDesignScale.ts) and [`viewport.ts`](../../packages/channel-react/src/features/viewport.ts).
- Card likes show names from `likedBy`, with the current user's name first while liked. Names fit within two lines; overflow uses the official count text. See [`Like.tsx`](../../packages/channel-react/src/components/post/Like.tsx).
- Feed card excerpt (`88055449`): for non-music posts, take trimmed `content` with at most two lines (`split(/\r?\n/, 2)`); omit the excerpt when stripped markup has no visible text. Render with default rich `s4` (`BmIMGe`), not the prior-era `sK` + `mode:"plain"`, and do not set `data-ellipsize`. CSS hides `>br` and line-clamps `>span`. Detail still defaults to `rich`.
- Detail like caption matches official `h7`: full name join, no avatar strip; cyan self name first when liked. See the detail branch of [`Like.tsx`](../../packages/channel-react/src/components/post/Like.tsx).
- Music card title/description use single-line ellipsis (not Marquee); detail music captions still use Marquee. Evidence: card `ChNYM4` / `RzWPj9`.
- Detail gallery arrows are unmounted at the ends; the lightbox chrome (including single-image `1/1`) always shows.
- Cover author chip (`88055449`): `sbui9L` metrics plus translucent `:before`; `canvas[data-author-backdrop]` samples a blurred region from cover `img[data-author-source]` (or text-cover SVG image); multi-image cards add `_X4slz` width constraint.

Specific differences, reproductions, and progress belong in [GitHub Issues](https://github.com/RICC-Without-Closure/rhodes-island-communication-channel-replica/issues). This file describes the current implementation. Official behavior retained for fidelity is recorded in the [frozen baseline](04-fork-baseline.md#official-behavior-retained-in-this-baseline).

## Local demo inputs of `apps/replica`

`apps/replica` is the minimal assembly example. These inputs belong to that example:

- `demoCategoriesEnabled` generates the three frontend demo categories "text, music, picture". See [`example.config.ts`](../../apps/replica/example.config.ts).
- `startupFailureDemo` shows a full-page error demo in development. See [`example.config.ts`](../../apps/replica/example.config.ts).
- Pull-to-refresh shows local feedback and does not call a post service. See [`App.tsx`](../../apps/replica/src/app/App.tsx).
- `public/example/posts/posts.json` is frontend demo data.

## Services not connected

Upstream scripts reference post, category, emoji, and authentication endpoints. This repository does not connect to account, login, authentication, post, category, like, publishing, moderation, or operations backend services. These services are outside the frontend replica's scope.

## Rules for new behavior

Docs and PRs distinguish three sources:

1. upstream replica: backed by baseline evidence;
2. local engineering fallback: local handling needed for hosting or building;
3. downstream addition: implemented by a fork or business layer.

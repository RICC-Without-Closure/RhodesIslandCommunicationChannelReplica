# @ricc-replica/channel-react

Controlled React components and hooks. Data, text, assets and callbacks all come from the host. React and React DOM are peer dependencies.

Entry points: `ChannelProvider`, `PostCard`, `PostDetail`, `PostDetailContent`, `PictureViewer`, `useMasonry`.

Components have no hardcoded text. Pass a complete `ChannelText` table to `ChannelProvider`.

Pass `assetsUrl` through image consumers, including `PictureGallery`, to `Media`. Image loading uses `refresh-spinner.svg`, failed images use `image-error.svg`, and avatars use `avatar-default.png`. Without an asset base, loading uses the CSS spinner and failed images retain an accessible retry button.

`StartupLoading` accepts a host-supplied error message and asset base. In that state it hides the progress meter, stops completion, and shows `initial-error.svg` with the message as a full-screen startup failure. The stroked message is measured and painted on a canvas after font loading at device-pixel backing resolution.

On detail close, the independent media proxy starts returning to its card at the same time that the panel and backdrop begin their 160 ms fade-out. Neither animation waits for the other. Reduced-motion and missing-return-target fallbacks close without requiring the return animation.

See the root README for usage and license.
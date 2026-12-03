export const channelAssets = {
  audio: {
    ourLife: "our-life.mp3",
  },
  background: {
    threejs: {
      scene: "scene.glb",
      outline: "outline.json",
      orbit: "orbit.svg",
      starburst: "starburst.svg",
      static: "static.png",
    },
  },
  ui: {
    avatarDefault: "avatar-default.png",
    back: "back.png",
    categoryAll: "category-all.png",
    categoryButton: "category-button.png",
    categoryFavorites: "category-favorites.png",
    circularSpinner: "circular-spinner.png",
    coverGradient: "cover-gradient.png",
    imageError: "image-error.svg",
    initialError: "initial-error.svg",
    likeActive: "like-active.png",
    likeInactive: "like-inactive.png",
    logo: "logo.png",
    play: "play.png",
    postCoverLogo: "post-cover-logo.png",
    refreshSpinner: "refresh-spinner.svg",
  },
} as const;

export type ChannelAudioAssetName =
  (typeof channelAssets.audio)[keyof typeof channelAssets.audio];
export type ChannelBackgroundThreejsAssetName =
  (typeof channelAssets.background.threejs)[keyof typeof channelAssets.background.threejs];
export type ChannelUiAssetName =
  (typeof channelAssets.ui)[keyof typeof channelAssets.ui];

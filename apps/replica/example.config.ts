import type { ChannelText, Feed } from "@ricc-replica/channel-protocol";
import { parseEmojis } from "@ricc-replica/channel-protocol";
import {
  assets as emojiAssets,
  usages as emojiUsages,
} from "@ricc-wc/arknights-emojis-stickers-icons";
import { channelAssets } from "@ricc-replica/channel-assets";
import type {
  ChannelBackgroundThreejsAssetName,
  ChannelUiAssetName,
} from "@ricc-replica/channel-assets";
import ourLifeUrl from "@ricc-replica/channel-assets/assets/audio/our-life.mp3";
import avatarDefaultUrl from "@ricc-replica/channel-assets/assets/ui/avatar-default.png?url";
import backUrl from "@ricc-replica/channel-assets/assets/ui/back.png?url";
import categoryAllUrl from "@ricc-replica/channel-assets/assets/ui/category-all.png?url";
import categoryButtonUrl from "@ricc-replica/channel-assets/assets/ui/category-button.png?url";
import categoryFavoritesUrl from "@ricc-replica/channel-assets/assets/ui/category-favorites.png?url";
import circularSpinnerUrl from "@ricc-replica/channel-assets/assets/ui/circular-spinner.png?url";
import coverGradientUrl from "@ricc-replica/channel-assets/assets/ui/cover-gradient.png?url";
import imageErrorUrl from "@ricc-replica/channel-assets/assets/ui/image-error.svg?url";
import initialErrorUrl from "@ricc-replica/channel-assets/assets/ui/initial-error.svg?url";
import likeActiveUrl from "@ricc-replica/channel-assets/assets/ui/like-active.png?url";
import likeInactiveUrl from "@ricc-replica/channel-assets/assets/ui/like-inactive.png?url";
import logoUrl from "@ricc-replica/channel-assets/assets/ui/logo.png?url";
import playUrl from "@ricc-replica/channel-assets/assets/ui/play.png?url";
import postCoverLogoUrl from "@ricc-replica/channel-assets/assets/ui/post-cover-logo.png?url";
import refreshSpinnerUrl from "@ricc-replica/channel-assets/assets/ui/refresh-spinner.svg?url";
import sceneGlbUrl from "@ricc-replica/channel-assets/assets/background/threejs/scene.glb?url";
import outlineJsonUrl from "@ricc-replica/channel-assets/assets/background/threejs/outline.json?url";
import orbitSvgUrl from "@ricc-replica/channel-assets/assets/background/threejs/orbit.svg?url";
import starburstSvgUrl from "@ricc-replica/channel-assets/assets/background/threejs/starburst.svg?url";
import staticPngUrl from "@ricc-replica/channel-assets/assets/background/threejs/static.png?url";
import { text } from "@ricc-replica/channel-text";
import { loadExampleFeed } from "./src/app/exampleFeed.ts";

export interface ExampleConfig {
  feed: Feed;
  text: ChannelText;
  emojis?: Record<string, string>;
  assetsUrl?: import("@ricc-replica/channel-react").AssetBase;
  bgmUrl?: string;
  background?: {
    assetsUrl: string | Record<string, string>;
    fallbackImage?: string;
  };
  startupFailureDemo?: {
    enabled: boolean;
    code: number;
  };
}

const base = new URL(import.meta.env.BASE_URL, document.baseURI).href;

const emojiImageModules = import.meta.glob("@emoji-package/images/**/*.png", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;
function emojiImageUrl(file: string): string | undefined {
  const key = Object.keys(emojiImageModules).find((k) => k.endsWith(file));
  return key ? emojiImageModules[key] : undefined;
}
const emojiMap: Record<string, string> = {};
for (const asset of emojiAssets.list()) {
  const shortcode = asset.references?.webviewShortcode;
  if (shortcode && asset.role === "image") {
    const url = emojiImageUrl(asset.file);
    if (url) emojiMap[shortcode] = url;
  }
}
for (const usage of emojiUsages.list()) {
  const first = Object.values(usage.images)[0];
  if (first) {
    const url = emojiImageUrl(first.file);
    if (url) emojiMap[usage.id] = url;
  }
}
const emojiData = { emojis: emojiMap };
const emojiBase = base;

const uiAssets = {
  [channelAssets.ui.avatarDefault]: avatarDefaultUrl,
  [channelAssets.ui.back]: backUrl,
  [channelAssets.ui.categoryAll]: categoryAllUrl,
  [channelAssets.ui.categoryButton]: categoryButtonUrl,
  [channelAssets.ui.categoryFavorites]: categoryFavoritesUrl,
  [channelAssets.ui.circularSpinner]: circularSpinnerUrl,
  [channelAssets.ui.coverGradient]: coverGradientUrl,
  [channelAssets.ui.imageError]: imageErrorUrl,
  [channelAssets.ui.initialError]: initialErrorUrl,
  [channelAssets.ui.likeActive]: likeActiveUrl,
  [channelAssets.ui.likeInactive]: likeInactiveUrl,
  [channelAssets.ui.logo]: logoUrl,
  [channelAssets.ui.play]: playUrl,
  [channelAssets.ui.postCoverLogo]: postCoverLogoUrl,
  [channelAssets.ui.refreshSpinner]: refreshSpinnerUrl,
} satisfies Record<ChannelUiAssetName, string>;

const backgroundAssets = {
  [channelAssets.background.threejs.scene]: sceneGlbUrl,
  [channelAssets.background.threejs.outline]: outlineJsonUrl,
  [channelAssets.background.threejs.orbit]: orbitSvgUrl,
  [channelAssets.background.threejs.starburst]: starburstSvgUrl,
  [channelAssets.background.threejs.static]: staticPngUrl,
} satisfies Record<ChannelBackgroundThreejsAssetName, string>;

// Frontend demo only, not an official category service or integration model.
// Disable to use the feed categories as shipped in the release data.
const demoCategoriesEnabled = true;
const demoCategories = {
  text: { id: 1, name: "文字" },
  music: { id: 2, name: "音乐" },
  pic: { id: 3, name: "图片" },
};
// Deliberate startup failure for local dev acceptance, never for production builds.
const startupFailureDemo = {
  enabled: false,
  code: 1005,
};

export async function loadExampleConfig(): Promise<ExampleConfig> {
  const feed = await loadExampleFeed();
  return {
    text,
    emojis: parseEmojis(emojiData, emojiBase),
    bgmUrl: ourLifeUrl,
    assetsUrl: uiAssets,
    background: {
      assetsUrl: backgroundAssets,
      fallbackImage: staticPngUrl,
    },
    startupFailureDemo: {
      enabled: import.meta.env.DEV && startupFailureDemo.enabled,
      code: startupFailureDemo.code,
    },
    feed: {
      categories: demoCategoriesEnabled
        ? Object.values(demoCategories)
        : feed.categories,
      posts: feed.posts.map((post) => ({
        ...post,
        categories: demoCategoriesEnabled
          ? [demoCategories[post.type].id]
          : post.categories,
      })),
    },
  };
}

export type TextKey =
  | "back" | "all" | "myLikes" | "categories" | "chooseCategory"
  | "openPost" | "postCover" | "imageCount" | "imagePosition" | "imageAlt"
  | "closeImage" | "closeDetail" | "viewImage" | "previousImage" | "nextImage"
  | "like" | "unlike" | "selfName" | "likedOthers" | "likedThis" | "likedThisSuffix" | "likeCountText"
  | "compactLikeCount" | "compactLikeOverflow"
  | "retryImage" | "mediaUnavailable" | "playMusic" | "pauseMusic" | "musicLoadFailed"
  | "refreshUpdated" | "refreshLatest" | "refreshFailed"
  | "loading" | "startupNetworkError" | "posts" | "empty" | "feedEnd"
  | "headerMark" | "channelTitle" | "footerTitle" | "footerBody" | "footerAction"
  | "pictureType" | "textType" | "musicType";

export type ChannelText = Record<TextKey, string>;
export type TextValues = Record<string, string | number>;

export function formatText(template: string, values: TextValues = {}) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    Object.hasOwn(values, key) ? String(values[key]) : match,
  );
}

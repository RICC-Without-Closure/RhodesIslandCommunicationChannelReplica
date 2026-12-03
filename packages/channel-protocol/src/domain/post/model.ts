export interface ImageAsset {
  type: "image";
  url: string;
  width?: number;
  height?: number;
}
export interface Post {
  id: string;
  type: "pic" | "text" | "music";
  title?: string;
  content: string;
  coverUrl?: string;
  coverAspectRatio: number;
  coverParams?: {
    coordinateText?: string;
    textColor?: string;
    fontSize?: number;
    fluid?: {
      hue?: number;
      scale?: number;
      yStretch?: number;
      octaves?: number;
      warp?: number;
      edgePos?: number;
      edgeWidth?: number;
      glowIntensity?: number;
      speed?: number;
      windSpeed?: number;
      colorOverrides?: Record<string, string>;
    };
  };
  assets: ImageAsset[];
  music?: { url: string; name?: string };
  author: { name: string; avatar?: string };
  displayParams: { authorNameColor?: string; detailAuthorNameColor?: string };
  categories: number[];
  likedBy: { name: string; avatar?: string }[];
  extensions?: Record<string, unknown>;
}
export interface Feed {
  posts: Post[];
  categories: { id: number; name: string }[];
}
export interface Manifest {
  schemaVersion: 1;
  version: string;
  data: string;
  pageSize?: number;
}
export type ValidationCode =
  | "invalidObject"
  | "missingText"
  | "unsupportedUrl"
  | "urlCredentials"
  | "invalidVersion"
  | "invalidFeed"
  | "duplicatePost"
  | "unknownPostType"
  | "missingMusic"
  | "missingImage"
  | "invalidCategory"
  | "invalidEmoji"
  | "missingEmoji";

export class ValidationError extends Error {
  constructor(readonly code: ValidationCode) {
    super(code);
  }
}

export function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new ValidationError("invalidObject");
  return value as Record<string, unknown>;
}
function text(value: unknown, required = false): string | undefined {
  if (typeof value !== "string" || (required && !value.trim())) {
    if (required) throw new ValidationError("missingText");
    return undefined;
  }
  return value;
}
export function resourceUrl(value: unknown, base: string): string | undefined {
  if (value == null || value === "") return undefined;
  const url = new URL(text(value, true)!, base);
  if (!["http:", "https:"].includes(url.protocol))
    throw new ValidationError("unsupportedUrl");
  if (url.username || url.password) throw new ValidationError("urlCredentials");
  return url.href;
}
export function parseManifest(value: unknown): Manifest {
  const row = record(value);
  if (
    row.schemaVersion !== 1 ||
    !/^[a-zA-Z0-9_-]{1,100}$/.test(String(row.version))
  )
    throw new ValidationError("invalidVersion");
  const pageSize = Number(row.pageSize);
  return {
    schemaVersion: 1,
    version: row.version as string,
    data: text(row.data, true)!,
    pageSize:
      Number.isInteger(pageSize) && pageSize >= 1 && pageSize <= 200
        ? pageSize
        : undefined,
  };
}
const color = (value: unknown) =>
  typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)
    ? value
    : undefined;
export function parseFeed(value: unknown, base: string): Feed {
  const row = record(value);
  if (!Array.isArray(row.posts) || !Array.isArray(row.categories))
    throw new ValidationError("invalidFeed");
  const ids = new Set<string>();
  const posts = row.posts.map((input): Post => {
    const post = record(input);
    const id = text(post.id, true)!;
    if (ids.has(id)) throw new ValidationError("duplicatePost");
    ids.add(id);
    if (!["pic", "text", "music"].includes(String(post.type)))
      throw new ValidationError("unknownPostType");
    const author = record(post.author);
    const display = post.displayParams ? record(post.displayParams) : {};
    const coverParams = post.coverParams ? record(post.coverParams) : {};
    const music = Array.isArray(post.assets)
      ? post.assets
          .map(record)
          .find((asset) => asset.type === "music" || asset.type === "audio")
      : undefined;
    const musicUrl = music ? resourceUrl(music.url, base) : undefined;
    if (music && !musicUrl) throw new ValidationError("missingMusic");
    const assets = Array.isArray(post.assets)
      ? post.assets.flatMap((input) => {
          const asset = record(input);
          if (asset.type !== "image") return [];
          return [
            {
              type: "image" as const,
              url: resourceUrl(asset.url, base)!,
              width: typeof asset.width === "number" ? asset.width : undefined,
              height:
                typeof asset.height === "number" ? asset.height : undefined,
            },
          ];
        })
      : [];
    if (assets.some((asset) => !asset.url))
      throw new ValidationError("missingImage");
    const ratio = Number(post.coverAspectRatio);
    return {
      id,
      type: post.type as Post["type"],
      title: text(post.title),
      content: text(post.content) ?? "",
      coverUrl: resourceUrl(post.coverUrl, base) ?? assets[0]?.url,
      coverAspectRatio:
        Number.isFinite(ratio) && ratio > 0
          ? Math.min(4, Math.max(0.2, ratio))
          : 0.75,
      coverParams: {
        coordinateText: text(coverParams.coordinateText),
        textColor: color(coverParams.textColor),
        fontSize:
          typeof coverParams.fontSize === "number" &&
          coverParams.fontSize > 0 &&
          coverParams.fontSize <= 200
            ? coverParams.fontSize
            : undefined,
        fluid: (() => {
          if (!coverParams.fluid || typeof coverParams.fluid !== "object")
            return undefined;
          const fluid = coverParams.fluid as Record<string, unknown>;
          const number = (key: string) =>
            typeof fluid[key] === "number" && Number.isFinite(fluid[key])
              ? (fluid[key] as number)
              : undefined;
          const overrides =
            fluid.colorOverrides && typeof fluid.colorOverrides === "object"
              ? Object.fromEntries(
                  Object.entries(
                    fluid.colorOverrides as Record<string, unknown>,
                  ).filter((entry): entry is [string, string] => {
                    return typeof entry[1] === "string";
                  }),
                )
              : undefined;
          return {
            hue: number("hue"),
            scale: number("scale"),
            yStretch: number("yStretch"),
            octaves: number("octaves"),
            warp: number("warp"),
            edgePos: number("edgePos"),
            edgeWidth: number("edgeWidth"),
            glowIntensity: number("glowIntensity"),
            speed: number("speed"),
            windSpeed: number("windSpeed"),
            colorOverrides: overrides,
          };
        })(),
      },
      assets,
      music:
        music && musicUrl
          ? { url: musicUrl, name: text(music.name) }
          : undefined,
      author: {
        name: text(author.name, true)!,
        avatar: resourceUrl(author.avatar, base),
      },
      displayParams: {
        authorNameColor: color(display.authorNameColor),
        detailAuthorNameColor: color(display.detailAuthorNameColor),
      },
      categories: Array.isArray(post.categories)
        ? post.categories.filter((id): id is number => Number.isInteger(id))
        : [],
      likedBy: Array.isArray(post.likedBy)
        ? post.likedBy.flatMap((input) => {
            const user = record(input);
            const name = text(user.name);
            return name
              ? [{ name, avatar: resourceUrl(user.avatar, base) }]
              : [];
          })
        : [],
      extensions:
        post.extensions &&
        typeof post.extensions === "object" &&
        !Array.isArray(post.extensions)
          ? (post.extensions as Record<string, unknown>)
          : undefined,
    };
  });
  const categories = row.categories.map((input) => {
    const item = record(input);
    if (!Number.isInteger(item.id))
      throw new ValidationError("invalidCategory");
    return { id: item.id as number, name: text(item.name, true)! };
  });
  return { posts, categories };
}
export interface FeedPage {
  feed: Feed;
  next: string | null;
}
export function parseFeedPage(value: unknown, base: string): FeedPage {
  const row = record(value);
  return {
    feed: parseFeed(value, base),
    next: row.next == null ? null : text(row.next, true)!,
  };
}
export function parseEmojis(
  value: unknown,
  base: string,
): Record<string, string> {
  const entries = record(record(value).emojis);
  return Object.fromEntries(
    Object.entries(entries).map(([code, url]) => {
      if (!/^[a-zA-Z0-9_-]{1,64}$/.test(code))
        throw new ValidationError("invalidEmoji");
      const resolved = resourceUrl(url, base);
      if (!resolved) throw new ValidationError("missingEmoji");
      return [code, resolved];
    }),
  );
}

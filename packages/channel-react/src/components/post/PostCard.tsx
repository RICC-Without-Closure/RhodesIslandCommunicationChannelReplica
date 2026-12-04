import type { Post } from "@ricc-replica/channel-protocol";
import { channelAssets } from "@ricc-replica/channel-assets";
import { resolveAsset } from "../../features/assets.ts";
import type { AssetBase } from "../../features/assets.ts";
import { Media } from "./Media.tsx";
import { RichText } from "./RichText.tsx";
import { Like } from "./Like.tsx";
import { TextCover } from "./TextCover.tsx";
import { Artwork } from "../channel/Artwork.tsx";
import { Marquee } from "./Marquee.tsx";
import { useChannel } from "../../context/ChannelContext.tsx";
import { FluidCover } from "./FluidCover.tsx";
import { MUSIC_CONTENT_SCALE } from "@ricc-replica/music-webgl";

export interface PostCardProps {
  post: Post;
  emojis?: Record<string, string>;
  favorite: boolean;
  assetsUrl?: AssetBase;
  index: number;
  onOpen: (post: Post, element: HTMLElement) => void;
  onFavorite: (id: string) => void;
}

export function PostCard({
  post,
  emojis,
  favorite,
  assetsUrl,
  onOpen,
  onFavorite,
  index,
}: PostCardProps) {
  const { label } = useChannel();
  return (
    <article
      className="post-card"
      data-post-id={post.id}
      data-post-type={post.type}
    >
      <button
        className="open-post"
        aria-label={label("openPost", { author: post.author.name })}
        onClick={(e) => onOpen(post, e.currentTarget)}
      />
      <div className="card-type">
        {post.type === "pic"
          ? label("pictureType")
          : post.type === "text"
            ? label("textType")
            : label("musicType")}
      </div>
      <div className="card-cover-area">
        <div className="card-author">
          <Media
            src={post.author.avatar}
            alt=""
            className="avatar"
            eager
            variant="avatar"
            assetsUrl={assetsUrl}
          />
          <span style={{ color: post.displayParams.authorNameColor }}>
            {post.author.name}
          </span>
        </div>
        {post.assets.length > 1 && (
          <span
            className="gallery-badge"
            aria-label={label("imageCount", { count: post.assets.length })}
          >
            <svg viewBox="0 0 32 32" fill="none">
              <rect
                x="8"
                y="4"
                width="20"
                height="20"
                rx="2"
                stroke="white"
                strokeWidth="2"
              />
              <rect
                x="3"
                y="9"
                width="20"
                height="20"
                rx="2"
                fill="white"
                stroke="#555"
              />
            </svg>
          </span>
        )}
        <div
          className="post-cover"
          style={{
            aspectRatio:
              post.type === "music" || post.type === "text"
                ? 741 / 509
                : post.coverAspectRatio,
          }}
        >
          {post.type === "text" ? (
            <TextCover post={post} assetsUrl={assetsUrl} emojis={emojis} />
          ) : post.coverUrl ? (
            <Media
              src={post.coverUrl}
              assetsUrl={assetsUrl}
              alt={label("postCover", { author: post.author.name })}
              eager={index < 4}
            />
          ) : (
            <div className="text-cover">
              <h2>{post.title || post.content.slice(0, 50)}</h2>
            </div>
          )}
          {post.type === "music" && !post.coverUrl && (
            <FluidCover
              params={post.coverParams?.fluid}
              playing={false}
              contentScale={MUSIC_CONTENT_SCALE}
              maskEnabled={false}
              lowPower
              className="card-fluid"
            />
          )}
          {post.type === "music" && (
            <Artwork
              base={assetsUrl}
              name={channelAssets.ui.play}
              className="music-play"
              fallback="▶"
            />
          )}
        </div>
        <span
          className="cover-gradient"
          style={
            assetsUrl
              ? {
                  backgroundImage: `url("${resolveAsset(assetsUrl, channelAssets.ui.coverGradient)}")`,
                }
              : undefined
          }
        />
      </div>
      {post.type === "music" && (
        <div className="music-caption">
          <Marquee text={post.title} />
          <Marquee text={post.content} />
        </div>
      )}
      {post.type !== "music" && post.content.trim() && (
        <div className="card-excerpt">
          <RichText content={post.content} emojis={emojis} />
        </div>
      )}
      <Like
        active={favorite}
        likedBy={post.likedBy}
        assetsUrl={assetsUrl}
        onClick={() => onFavorite(post.id)}
      />
    </article>
  );
}

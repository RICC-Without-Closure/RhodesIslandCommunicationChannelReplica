import { useCallback, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { Post } from "@ricc-replica/channel-protocol";
import { stripRichMarkup } from "@ricc-replica/channel-protocol";
import { channelAssets } from "@ricc-replica/channel-assets";
import { resolveAsset } from "../../features/assets.ts";
import type { AssetBase } from "../../features/assets.ts";
import { Media } from "./Media.tsx";
import { RichText } from "./RichText.tsx";
import { Like } from "./Like.tsx";
import { TextCover } from "./TextCover.tsx";
import { Artwork } from "../channel/Artwork.tsx";
import { useChannel } from "../../context/ChannelContext.tsx";
import { FluidCover } from "./FluidCover.tsx";
import { MUSIC_CONTENT_SCALE } from "@ricc-replica/music-webgl";
import {
  AuthorBackdrop,
  type CoverLoadStatus,
} from "./AuthorBackdrop.tsx";

export interface PostCardProps {
  post: Post;
  emojis?: Record<string, string>;
  favorite: boolean;
  assetsUrl?: AssetBase;
  index: number;
  onOpen: (post: Post, element: HTMLElement) => void;
  onFavorite: (id: string) => void;
}

/** Official card excerpt prep in index.3e65bc.js: at most two lines, hide if stripped empty. */
export function cardExcerptMarkup(content: string): string | null {
  const twoLines = content.trim().split(/\r?\n/, 2).join("\n");
  return stripRichMarkup(twoLines).trim() ? twoLines : null;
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
  const coverRef = useRef<HTMLDivElement>(null);
  const [coverStatus, setCoverStatus] = useState<CoverLoadStatus>(
    post.coverUrl || post.type === "text" ? "loading" : "loaded",
  );
  const onCoverStatus = useCallback((status: CoverLoadStatus) => {
    setCoverStatus(status);
  }, []);
  const multiImage = post.type === "pic" && post.assets.length > 1;
  const excerpt = post.type === "music" ? null : cardExcerptMarkup(post.content);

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
        {multiImage && (
          <span
            className="gallery-badge"
            aria-label={label("imageCount", { count: post.assets.length })}
          >
            {/* Official card multi-image badge (index.3e65bc.js / prior sT). */}
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <defs>
                <clipPath id="clip-back">
                  <path
                    d="M0 0h20v20H0V0z M3 4.5a1.5 1.5 0 0 1 1.5-1.5h7a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5H4.5a1.5 1.5 0 0 1-1.5-1.5V4.5z"
                    clipRule="evenodd"
                  />
                </clipPath>
              </defs>
              <g opacity="0.5">
                <rect
                  x="6"
                  y="6"
                  width="10"
                  height="10"
                  rx="1.5"
                  stroke="#fff"
                  strokeWidth="1"
                  fill="none"
                  clipPath="url(#clip-back)"
                />
                <rect
                  x="3"
                  y="3"
                  width="10"
                  height="10"
                  rx="1.5"
                  stroke="#fff"
                  strokeWidth="1"
                  fill="none"
                />
              </g>
            </svg>
          </span>
        )}
        <div
          ref={coverRef}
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
              authorSource
              onStatusChange={onCoverStatus}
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
        <div
          className={`card-author${multiImage ? " is-multi" : ""}`}
          style={
            {
              ["--author-name-color"]: post.displayParams.authorNameColor,
            } as CSSProperties
          }
        >
          <AuthorBackdrop
            coverRef={coverRef}
            type={post.type}
            status={coverStatus}
          />
          <Media
            src={post.author.avatar}
            alt=""
            className="avatar"
            eager
            variant="avatar"
            assetsUrl={assetsUrl}
          />
          <span>{post.author.name}</span>
        </div>
      </div>
      {post.type === "music" && (
        <div className="music-caption">
          <p>{post.title}</p>
          <p>{post.content}</p>
        </div>
      )}
      {excerpt && (
        <div className="card-excerpt">
          <RichText content={excerpt} emojis={emojis} mode="rich" />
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

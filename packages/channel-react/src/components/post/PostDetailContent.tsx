import { useId } from "react";
import type { AssetBase } from "../../features/assets.ts";
import type { Post } from "@ricc-replica/channel-protocol";
import { Media } from "./Media.tsx";
import { RichText } from "./RichText.tsx";
import { Like } from "./Like.tsx";
import { Marquee } from "./Marquee.tsx";

export function PostDetailContent({
  post,
  assetsUrl,
  emojis,
  favorite,
  onFavorite,
  musicPlaying = false,
  titleId,
}: {
  post: Post;
  assetsUrl?: AssetBase;
  emojis?: Record<string, string>;
  favorite: boolean;
  onFavorite: () => void;
  musicPlaying?: boolean;
  titleId?: string;
}) {
  const generatedId = useId();
  return (
    <section className="detail-copy">
      <div className="detail-author">
        <Media
          src={post.author.avatar}
          alt=""
          className="avatar"
          eager
          variant="avatar"
          assetsUrl={assetsUrl}
        />
        <h2
          id={titleId ?? generatedId}
          style={{ color: post.displayParams.detailAuthorNameColor }}
        >
          {post.author.name}
        </h2>
      </div>
      <div className="detail-scroll">
        <div className="detail-content">
          {post.type === "music" ? (
            <div className="music-detail-caption">
              <span
                className={`music-bars ${musicPlaying ? "is-playing" : ""}`}
                aria-hidden="true"
              >
                {[0.68, 1, 0.86, 0.72, 0.5, 0.42].map((height, index) => (
                  <i key={index} style={{ height: `${height * 100}%` }} />
                ))}
              </span>
              <div>
                <Marquee text={post.title} />
                <Marquee text={post.content} />
              </div>
            </div>
          ) : (
            <RichText content={post.content} emojis={emojis} />
          )}
          <Like
            active={favorite}
            assetsUrl={assetsUrl}
            onClick={onFavorite}
            detail
            likedBy={post.likedBy}
          />
        </div>
      </div>
    </section>
  );
}

import { useState } from "react";
import { channelAssets } from "@ricc-replica/channel-assets";
import { Artwork } from "../channel/Artwork.tsx";
import type { AssetBase } from "../../features/assets.ts";
import { useChannel } from "../../context/ChannelContext.tsx";

export function Like({
  active,
  assetsUrl,
  onClick,
  detail = false,
  likedBy = [],
}: {
  active: boolean;
  assetsUrl?: AssetBase;
  onClick: () => void;
  detail?: boolean;
  likedBy?: { name: string; avatar?: string }[];
}) {
  const { label } = useChannel();
  const [mirrored, setMirrored] = useState(active);
  const [animating, setAnimating] = useState(false);
  if (active !== mirrored) {
    setMirrored(active);
    setAnimating(true);
  }
  const animation = animating ? (active ? "is-liking" : "is-unliking") : "";
  return (
    <div className={`like-row ${detail ? "detail-like-row" : ""}`}>
      <button
        className={`favorite ${active ? "active" : ""} ${animation}`}
        aria-label={active ? label("unlike") : label("like")}
        aria-pressed={active}
        onClick={onClick}
      >
        <span
          className="like-visual"
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) setAnimating(false);
          }}
        >
          <span className="like-burst" />
          <Artwork
            base={assetsUrl}
            name={channelAssets.ui.likeInactive}
            className="like-image like-image-inactive"
            fallback={<span className="like-fallback">♟</span>}
          />
          <Artwork
            base={assetsUrl}
            name={channelAssets.ui.likeActive}
            className="like-image like-image-active"
            fallback={<span className="like-fallback">♟</span>}
          />
        </span>
      </button>
      <span className="like-caption">
        {detail && likedBy.length > 0 && (
          <span className="liked-users">
            {likedBy.slice(0, 3).map((user) => (
              <img key={user.name} src={user.avatar} alt="" />
            ))}
            <span className="liked-names">
              {likedBy
                .slice(0, 3)
                .map((user) => user.name)
                .join("、")}
              {likedBy.length > 3
                ? label("likedOthers", { count: likedBy.length })
                : ""}
              {label("likedThisSuffix")}
            </span>
          </span>
        )}
        {active ? (
          <>
            <span className="self-name">{label("selfName")}</span>
            {detail && label("likedThis")}
          </>
        ) : detail && likedBy.length > 0 ? null : (
          <span className="like-empty">{label("like")}</span>
        )}
      </span>
    </div>
  );
}

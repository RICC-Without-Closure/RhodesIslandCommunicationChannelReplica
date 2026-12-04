import { Fragment, useLayoutEffect, useRef, useState } from "react";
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
  totalCount = likedBy.length,
}: {
  active: boolean;
  assetsUrl?: AssetBase;
  onClick: () => void;
  detail?: boolean;
  likedBy?: { name: string; avatar?: string }[];
  totalCount?: number;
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
        {!detail ? (
          <CompactLike active={active} users={likedBy} totalCount={totalCount} />
        ) : (
          <>
            {likedBy.length > 0 && (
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
                {label("likedThis")}
              </>
            ) : likedBy.length > 0 ? null : (
              <span className="like-empty">{label("like")}</span>
            )}
          </>
        )}
      </span>
    </div>
  );
}

function CompactLike({
  active,
  users,
  totalCount,
}: {
  active: boolean;
  users: { name: string }[];
  totalCount: number;
}) {
  const { label } = useChannel();
  const output = useRef<HTMLSpanElement>(null);
  const ruler = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(users.length + Number(active));
  const selfName = label("selfName");
  const names = [...(active ? [selfName] : []), ...users.map((user) => user.name)];
  const count = Math.max(totalCount, names.length);

  useLayoutEffect(() => {
    let disposed = false;
    const measure = () => {
      const target = output.current;
      const measureNode = ruler.current;
      if (!target || !measureNode || target.clientWidth <= 0) return;
      const line = Number.parseFloat(getComputedStyle(target).lineHeight);
      if (!Number.isFinite(line)) return;
      const all = [
        ...(active ? [selfName] : []),
        ...users.map((user) => user.name),
      ];
      const total = Math.max(totalCount, all.length);
      for (let length = all.length; length >= 1; length--) {
        measureNode.textContent =
          all.slice(0, length).join("、") +
          (total > length ? label("compactLikeOverflow", { count: total }) : "");
        if (measureNode.scrollHeight <= 2 * line + 1) {
          setVisible(length);
          return;
        }
      }
      setVisible(0);
    };
    measure();
    const observer = new ResizeObserver(measure);
    if (output.current) observer.observe(output.current);
    void document.fonts.ready.then(() => {
      if (!disposed) measure();
    });
    return () => {
      disposed = true;
      observer.disconnect();
    };
  }, [active, users, totalCount, selfName, label]);

  const shown = names.slice(0, visible);
  return (
    <span className="compact-like">
      <span
        ref={output}
        className={`compact-like-output ${count <= 0 ? "like-empty" : ""}`}
      >
        {shown.length
          ? shown.map((name, index) => (
              <Fragment key={index}>
                {index > 0 && "、"}
                {active && index === 0 ? (
                  <span className="self-name">{name}</span>
                ) : (
                  name
                )}
              </Fragment>
            ))
          : count > 0
            ? label("compactLikeCount", { count })
            : label("like")}
        {shown.length > 0 && count > shown.length
          ? label("compactLikeOverflow", { count })
          : null}
      </span>
      <span ref={ruler} className="compact-like-measure" aria-hidden="true" />
    </span>
  );
}

import { useEffect, useRef, useState } from "react";
import { channelAssets } from "@ricc-replica/channel-assets";
import { resolveAsset } from "../../features/assets.ts";
import type { AssetBase } from "../../features/assets.ts";
import { useChannel } from "../../context/ChannelContext.tsx";
import type { CoverLoadStatus } from "./AuthorBackdrop.tsx";

export function Media({
  src,
  alt,
  className = "",
  eager = false,
  assetsUrl,
  variant = "image",
  authorSource = false,
  onStatusChange,
}: {
  src?: string;
  alt: string;
  className?: string;
  eager?: boolean;
  assetsUrl?: AssetBase;
  variant?: "image" | "avatar";
  /** Mark cover image for official author-backdrop sampling. */
  authorSource?: boolean;
  onStatusChange?: (status: CoverLoadStatus) => void;
}) {
  const { label } = useChannel();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const statusCb = useRef(onStatusChange);
  statusCb.current = onStatusChange;
  const asset = (name: string) => resolveAsset(assetsUrl, name);

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
    setAttempt(0);
    statusCb.current?.("loading");
  }, [src]);

  useEffect(() => {
    if (failed) statusCb.current?.("failed");
    else if (loaded) statusCb.current?.("loaded");
  }, [failed, loaded]);

  if (variant === "avatar") {
    return (
      <div className={`media avatar-media ${className}`}>
        {assetsUrl && (
          <img
            className={`avatar-fallback avatar-fade-fallback${loaded ? " is-hidden" : ""}`}
            src={asset(channelAssets.ui.avatarDefault)}
            alt=""
          />
        )}
        {src && !failed && (
          <img
            key={`${src}-${attempt}`}
            className={`avatar-image avatar-fade-image${loaded ? " is-loaded" : ""}`}
            src={src}
            alt={alt}
            loading={eager ? "eager" : "lazy"}
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
          />
        )}
      </div>
    );
  }
  if (!src)
    return (
      <div className={`media placeholder ${className}`} aria-label={alt}></div>
    );
  return (
    <div className={`media ${loaded ? "loaded" : ""} ${className}`}>
      {!loaded && !failed && (
        <span className="media-load-state" aria-hidden="true">
          {assetsUrl ? (
            <img src={asset(channelAssets.ui.refreshSpinner)} alt="" />
          ) : (
            <i className="spinner-fallback" />
          )}
        </span>
      )}
      {failed ? (
        <div className="media-error">
          <button
            aria-label={label("retryImage")}
            onClick={(e) => {
              e.stopPropagation();
              setFailed(false);
              setAttempt((n) => n + 1);
            }}
          >
            {assetsUrl && (
              <img
                src={asset(channelAssets.ui.imageError)}
                alt={label("mediaUnavailable")}
              />
            )}
            <span className="sr-only">{label("retryImage")}</span>
          </button>
        </div>
      ) : (
        <img
          key={attempt}
          className="media-image"
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          data-author-source={authorSource ? "" : undefined}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

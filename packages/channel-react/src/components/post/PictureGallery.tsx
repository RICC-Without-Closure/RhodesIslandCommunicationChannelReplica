import { useRef } from "react";
import { useChannel } from "../../context/ChannelContext.tsx";
import type { ImageAsset } from "@ricc-replica/channel-protocol";
import type { AssetBase } from "../../features/assets.ts";
import { useCarousel } from "../../features/media/useCarousel.ts";
import { Media } from "./Media.tsx";

export function PictureGallery({
  assetsUrl,
  assets,
  index,
  onChange,
  onOpen,
  author,
  enabled = true,
}: {
  assetsUrl?: AssetBase;
  assets: ImageAsset[];
  index: number;
  onChange: (index: number) => void;
  onOpen: (image: HTMLImageElement) => void;
  author: string;
  enabled?: boolean;
}) {
  const { label} = useChannel();
  const root = useRef<HTMLDivElement>(null);
  const carousel = useCarousel({
    root,
    index,
    count: assets.length,
    onChange,
    wheel: true,
    enabled,
  });
  return (
    <div ref={root} className="detail-gallery" {...carousel.handlers}>
      <div
        className={`detail-gallery-track ${carousel.dragging ? "is-dragging" : ""}`}
        style={{
          transform: `translateX(calc(${-index * 100}% + ${carousel.offset}px))`,
        }}
      >
        {assets.map((asset, slot) => (
          <div
            className="detail-gallery-slide"
            key={`${asset.url}-${slot}`}
            data-active={slot === index ? "" : undefined}
            aria-hidden={slot !== index}
          >
            {Math.abs(slot - index) <= 1 && (
              <div className="detail-image-button">
                <Media
                  assetsUrl={assetsUrl}
                  src={asset.url}
                  alt={label("imageAlt", { author, number: slot + 1 })}
                  eager
                />
                <button
                  className="open-image"
                  aria-label={label("viewImage")}
                  disabled={!enabled || slot !== index}
                  tabIndex={slot === index ? 0 : -1}
                  onClick={(event) => {
                    const image =
                      event.currentTarget.parentElement?.querySelector<HTMLImageElement>(
                        ".media-image",
                      );
                    if (image?.naturalWidth) onOpen(image);
                  }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
      {assets.length > 1 && (
        <div
          className="detail-gallery-controls"
          data-carousel-gesture-ignore=""
        >
          {index > 0 && (
            <button
              className="detail-gallery-arrow is-previous"
              disabled={!enabled}
              aria-label={label("previousImage")}
              onClick={() => carousel.navigate(index - 1)}
            >
              <span />
            </button>
          )}
          <span className="detail-gallery-count" aria-live="polite">
            {label("imagePosition", { current: index + 1, total: assets.length })}
          </span>
          {index < assets.length - 1 && (
            <button
              className="detail-gallery-arrow is-next"
              disabled={!enabled}
              aria-label={label("nextImage")}
              onClick={() => carousel.navigate(index + 1)}
            >
              <span />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

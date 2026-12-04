import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { channelAssets } from "@ricc-replica/channel-assets";
import type { AssetBase } from "../../features/assets.ts";
import { createPortal } from "react-dom";
import { useChannel } from "../../context/ChannelContext.tsx";
import type { ImageAsset } from "@ricc-replica/channel-protocol";
import { useCarousel } from "../../features/media/useCarousel.ts";
import { Artwork } from "../channel/Artwork.tsx";
import { viewportRect } from "../../features/viewport.ts";

function paintedRect(element: HTMLImageElement) {
  const box = viewportRect(element.getBoundingClientRect());
  const ratio =
    element.naturalWidth / element.naturalHeight || box.width / box.height;
  const width = Math.min(box.width, box.height * ratio);
  const height = width / ratio;
  return {
    left: box.left + (box.width - width) / 2,
    top: box.top + (box.height - height) / 2,
    width,
    height,
  };
}

export function PictureViewer({
  assets,
  index,
  onIndexChange,
  source,
  getReturnSource,
  onClose,
  assetsUrl,
  author,
}: {
  assets: ImageAsset[];
  index: number;
  onIndexChange: (index: number) => void;
  source: HTMLImageElement;
  getReturnSource: () => HTMLImageElement | null;
  onClose: () => void;
  assetsUrl?: AssetBase;
  author: string;
}) {
  const { label, portalTarget } = useChannel();
  const dialog = useRef<HTMLDialogElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const clone = useRef<HTMLImageElement>(null);
  const [phase, setPhase] = useState<"opening" | "open" | "closing">("opening");
  const closing = useRef(false);
  const initial = useRef({ source, index });
  useLayoutEffect(() => {
    const rect = paintedRect(initial.current.source);
    Object.assign(clone.current!.style, {
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      height: `${rect.height}px`,
    });
  }, []);
  const carousel = useCarousel({
    index,
    count: assets.length,
    onChange: onIndexChange,
    root: dialog,
    wheel: true,
    enabled: phase === "open",
  });
  useEffect(() => {
    if (phase !== "open") return;
    const key = (event: KeyboardEvent) => {
      if (
        event.isComposing ||
        (event.key !== "ArrowLeft" && event.key !== "ArrowRight")
      )
        return;
      event.preventDefault();
      carousel.navigate(index + (event.key === "ArrowLeft" ? -1 : 1));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [index, phase, carousel.navigate]);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    element
      .querySelector<HTMLButtonElement>(".viewer-close")
      ?.focus({ preventScroll: true });
    return () => {
      element.close();
      initial.current.source
        .closest(".detail-image-button")
        ?.querySelector<HTMLButtonElement>(".open-image")
        ?.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    let animation: Animation | undefined;
    let stopped = false;
    const frame = requestAnimationFrame(() => {
      const from = paintedRect(initial.current.source);
      const to = paintedRect(image.current!);
      const ghost = clone.current!;
      Object.assign(ghost.style, {
        left: `${to.left}px`,
        top: `${to.top}px`,
        width: `${to.width}px`,
        height: `${to.height}px`,
      });
      if (matchMedia("(prefers-reduced-motion: reduce)").matches)
        return setPhase("open");
      animation = ghost.animate(
        [
          {
            transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
            borderRadius: getComputedStyle(initial.current.source).borderRadius,
          },
          { transform: "none", borderRadius: "0px" },
        ],
        { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" },
      );
      void animation.finished
        .catch(() => {})
        .then(() => {
          if (!stopped && !closing.current) setPhase("open");
        });
    });
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      animation?.cancel();
    };
  }, []);
  async function close() {
    if (closing.current) return;
    closing.current = true;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const destination = getReturnSource();
      if (destination?.isConnected && image.current && clone.current) {
        const from = paintedRect(image.current),
          to = paintedRect(destination);
        const ghost = clone.current;
        Object.assign(ghost.style, {
          left: `${from.left}px`,
          top: `${from.top}px`,
          width: `${from.width}px`,
          height: `${from.height}px`,
        });
        setPhase("closing");
        await ghost
          .animate(
            [
              { transform: "none", borderRadius: "0px" },
              {
                transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width}, ${to.height / from.height})`,
                borderRadius: getComputedStyle(destination).borderRadius,
              },
            ],
            {
              duration: 380,
              easing: "cubic-bezier(.2,.8,.2,1)",
              fill: "forwards",
            },
          )
          .finished.catch(() => {});
      }
    }
    onClose();
  }
  return createPortal(
    <dialog
      ref={dialog}
      className={`picture-viewer is-${phase}`}
      aria-label={label("viewImage")}
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void close();
      }}
      {...carousel.handlers}
    >
      <button
        className="viewer-backdrop"
        aria-hidden="true"
        onClick={() => void close()}
        tabIndex={-1}
      />
      <div className="viewer-stage">
        <div
          className={`viewer-track ${carousel.dragging ? "is-dragging" : ""}`}
          style={{
            transform: `translateX(calc(${-100 * index}% + ${carousel.offset}px))`,
          }}
        >
          {assets.map((asset, i) => (
            <div className="viewer-slide" key={`${asset.url}-${i}`}>
              {Math.abs(i - index) <= 1 && (
                <img
                  ref={i === index ? image : undefined}
                  src={asset.url}
                  alt={label("imageAlt", { author, number: i + 1 })}
                  draggable={false}
                />
              )}
            </div>
          ))}
        </div>
      </div>
      <img
        className="viewer-transition"
        ref={clone}
        src={assets[index].url}
        alt=""
      />
      <button
        type="button"
        className="viewer-close"
        data-carousel-gesture-ignore
        aria-label={label("closeImage")}
        onClick={() => void close()}
      >
        <span />
      </button>
      <div className="viewer-controls" data-carousel-gesture-ignore>
        <button
          type="button"
          disabled={index === 0}
          aria-label={label("previousImage")}
          onClick={() => carousel.navigate(index - 1)}
        >
          <Artwork base={assetsUrl} name={channelAssets.ui.back} fallback="←" />
        </button>
        <span className="viewer-divider" />
        <span className="viewer-counter">
          {label("imagePosition", { current: index + 1, total: assets.length })}
        </span>
        <span className="viewer-divider" />
        <button
          type="button"
          disabled={index === assets.length - 1}
          aria-label={label("nextImage")}
          onClick={() => carousel.navigate(index + 1)}
        >
          <Artwork
            base={assetsUrl}
            name={channelAssets.ui.back}
            className="viewer-next"
            fallback="→"
          />
        </button>
      </div>
    </dialog>,
    portalTarget!,
  );
}

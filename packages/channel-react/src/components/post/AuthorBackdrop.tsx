import { useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";

export type CoverLoadStatus = "loading" | "loaded" | "failed";

/**
 * Official card author frosted plate (index.3e65bc.js sU):
 * canvas[data-author-backdrop] samples the cover region behind the chip and fades in.
 */
export function AuthorBackdrop({
  coverRef,
  type,
  status,
}: {
  coverRef: RefObject<HTMLElement | null>;
  type: string;
  status: CoverLoadStatus;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const cover = coverRef.current;
    const chip = canvas?.parentElement;
    if (!canvas || !cover || !chip) return;
    if (type !== "text" && status !== "loaded") return;

    let alive = true;
    let source: CanvasImageSource | null = null;

    const paint = () => {
      if (!alive || !source) return;
      try {
        const painted = sampleAuthorBackdrop(canvas, cover, chip, source);
        if (painted) {
          canvas.dataset.ready = "true";
          return;
        }
      } catch {
        /* keep empty canvas */
      }
      delete canvas.dataset.ready;
      canvas.width = 0;
      canvas.height = 0;
    };

    const onLoadCapture = (event?: Event) => {
      if (type === "text") {
        const image = cover.querySelector("image");
        if (!image) return;
        if (event?.target && event.target !== image) return;
        const href =
          image.getAttribute("href") || image.getAttribute("xlink:href");
        if (!href) return;
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          if (!alive) return;
          source = img;
          paint();
        };
        img.src = href;
        return;
      }
      const img = cover.querySelector("img[data-author-source]");
      if (!(img instanceof HTMLImageElement)) return;
      if (event?.target && event.target !== img) return;
      if (!img.complete || !img.naturalWidth) return;
      source = img;
      paint();
    };

    const resizeObserver = new ResizeObserver(() => paint());
    cover.addEventListener("load", onLoadCapture, true);
    if (type !== "text") onLoadCapture();
    resizeObserver.observe(cover);
    resizeObserver.observe(chip);

    return () => {
      alive = false;
      cover.removeEventListener("load", onLoadCapture, true);
      resizeObserver.disconnect();
      delete canvas.dataset.ready;
      canvas.width = 0;
      canvas.height = 0;
    };
  }, [coverRef, type, status]);

  return (
    <canvas
      ref={canvasRef}
      data-author-backdrop=""
      data-picture-loaded={type === "pic" && status === "loaded" ? "" : undefined}
      aria-hidden="true"
      tabIndex={-1}
      width={0}
      height={0}
      className="author-backdrop"
    />
  );
}

function sampleAuthorBackdrop(
  canvas: HTMLCanvasElement,
  cover: HTMLElement,
  chip: HTMLElement,
  source: CanvasImageSource,
): boolean {
  const pad = 8;
  const coverBox = {
    width: cover.offsetWidth,
    height: cover.offsetHeight,
  };
  const chipBox = {
    left: chip.offsetLeft,
    top: chip.offsetTop,
    width: chip.offsetWidth,
    height: chip.offsetHeight,
  };
  const natural =
    "naturalWidth" in source
      ? {
          naturalWidth: (source as HTMLImageElement).naturalWidth,
          naturalHeight: (source as HTMLImageElement).naturalHeight,
        }
      : null;
  if (
    !natural ||
    Math.min(
      coverBox.width,
      coverBox.height,
      natural.naturalWidth,
      natural.naturalHeight,
      chipBox.width,
      chipBox.height,
    ) <= 0
  ) {
    return false;
  }

  const coverScale = Math.max(
    coverBox.width / natural.naturalWidth,
    coverBox.height / natural.naturalHeight,
  );
  const scaleX = coverScale * 1.01;
  const scaleY = coverScale * 1.01;
  const margin = Math.ceil(3 * pad);
  const left = Math.max(0, chipBox.left - margin);
  const top = Math.max(0, chipBox.top - margin);
  const right = Math.min(coverBox.width, chipBox.left + chipBox.width + margin);
  const bottom = Math.min(
    coverBox.height,
    chipBox.top + chipBox.height + margin,
  );
  if (right <= left || bottom <= top) return false;

  const sx = natural.naturalWidth / 2 + (left - coverBox.width / 2) / scaleX;
  const sy = natural.naturalHeight / 2 + (top - coverBox.height / 2) / scaleY;
  const sw = (right - left) / scaleX;
  const sh = (bottom - top) / scaleY;
  const sampleWidth = Math.ceil((right - left) * 0.5);
  const sampleHeight = Math.ceil((bottom - top) * 0.5);
  const offsetX = (chipBox.left - left) * 0.5;
  const offsetY = (chipBox.top - top) * 0.5;

  const scratch = document.createElement("canvas");
  scratch.width = sampleWidth;
  scratch.height = sampleHeight;
  const scratchCtx = scratch.getContext("2d");
  const ctx = canvas.getContext("2d");
  if (!scratchCtx || !ctx) return false;

  scratchCtx.clearRect(0, 0, sampleWidth, sampleHeight);
  scratchCtx.drawImage(source, sx, sy, sw, sh, 0, 0, sampleWidth, sampleHeight);

  const blurred = document.createElement("canvas");
  blurred.width = sampleWidth;
  blurred.height = sampleHeight;
  const blurCtx = blurred.getContext("2d");
  if (!blurCtx) return false;
  // Official uses a custom stack blur (~radius 4). Canvas filter matches the visible frost.
  blurCtx.filter = `blur(${0.5 * pad}px)`;
  blurCtx.drawImage(scratch, 0, 0);
  blurCtx.filter = "none";

  canvas.width = Math.ceil(0.5 * chipBox.width);
  canvas.height = Math.ceil(0.5 * chipBox.height);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(blurred, -offsetX, -offsetY);
  return true;
}

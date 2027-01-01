import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { Post } from "@ricc-replica/channel-protocol";
import type { AssetBase } from "../../features/assets.ts";
import { TextCover } from "./TextCover.tsx";
import { MUSIC_MASK_RADIUS, musicMaskColor } from "@ricc-replica/music-webgl";
import { viewportRect } from "../../features/viewport.ts";

export type CoverPhase =
  | "measuring"
  | "moving"
  | "handoff"
  | "open"
  | "unsettling"
  | "handback"
  | "returning"
  | "exited";

export type CoverFlipMode = "clipPath" | "transformOnly" | "crossFade";

export interface CoverLayout {
  origin: DOMRect;
  target: DOMRect;
  originRadius: number;
  targetRadius: number;
}

// Captured index.b5507e.js: s8/s9 timings; s7/sW proxy geometry and frame.
const MOVE_MS = { text: 420, pic: 380, music: 380 } as const;
const HANDOFF_MS = 120;
const HANDBACK_MS = 96;
const UNSETTLE_MS = 160;
const MOVE_EASING = "cubic-bezier(.16,1,.3,1)";
const FADE_EASING = "cubic-bezier(.4,0,.2,1)";
const MUSIC_MASK_SOURCE = 72;
const MUSIC_MASK_CLIP = MUSIC_MASK_RADIUS * 100;

export function detectCoverFlip(): CoverFlipMode {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return "crossFade";
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 8;
  if (cores <= 2 || memory <= 2) return "crossFade";
  if (cores <= 4 || memory <= 4) return "transformOnly";
  return "clipPath";
}

function moveMs(post: Post) {
  return MOVE_MS[post.type];
}

function fadeMs(post: Post) {
  return Math.round(0.55 * moveMs(post));
}

function validRect(rect: DOMRect | undefined): rect is DOMRect {
  return !!rect && rect.width > 0 && rect.height > 0;
}

function fitAspect(rect: DOMRect, aspect: number) {
  const current = rect.width / rect.height;
  let { width, height } = rect;
  if (current > aspect) width = height * aspect;
  else height = width / aspect;
  const x = rect.x + (rect.width - width) / 2;
  const y = rect.y + (rect.height - height) / 2;
  return new DOMRect(x, y, width, height);
}

function measureTarget(
  panel: React.RefObject<HTMLDivElement | null>,
  post: Post,
) {
  const stage = panel.current?.querySelector(
    post.type === "music" ? ".music-player" :
      post.type === "text" ? ".detail-text-cover" : ".detail-image-stage",
  );
  const rect = stage ? viewportRect(stage.getBoundingClientRect()) : undefined;
  if (!stage || !validRect(rect)) return undefined;
  const radius = Number.parseFloat(getComputedStyle(stage).borderTopLeftRadius);
  const aspect = post.coverAspectRatio;
  const fitted =
    post.type !== "music" && aspect && aspect > 0 ? fitAspect(rect, aspect) : rect;
  return { rect: fitted, radius: Number.isFinite(radius) ? radius : 0 };
}

function radiusOf(element: Element | null) {
  if (!element) return 0;
  const radius = Number.parseFloat(getComputedStyle(element).borderTopLeftRadius);
  return Number.isFinite(radius) ? radius : 0;
}

export function useCoverTransition({
  post,
  panel,
  origin,
  getReturnSource,
  onExited,
}: {
  post: Post;
  panel: React.RefObject<HTMLDivElement | null>;
  origin: DOMRect;
  getReturnSource: () => Element | null;
  onExited: () => void;
}) {
  const [mode] = useState<CoverFlipMode>(detectCoverFlip);
  const [phase, setPhase] = useState<CoverPhase>("measuring");
  const [layout, setLayout] = useState<CoverLayout>();
  const [closeRequested, setCloseRequested] = useState(false);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const exitedRef = useRef(false);
  const getReturnSourceRef = useRef(getReturnSource);
  getReturnSourceRef.current = getReturnSource;

  useEffect(() => {
    if (mode === "crossFade" && phase === "measuring") setPhase("open");
  }, [mode, phase]);

  useLayoutEffect(() => {
    if (phase !== "measuring") return;
    let r1 = 0;
    let r2 = 0;
    r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => {
        const measured = measureTarget(panel, post);
        if (!measured || !validRect(origin)) {
          setPhase("open");
          return;
        }
        setLayout({
          origin,
          target: measured.rect,
          originRadius: radiusOf(getReturnSourceRef.current()),
          targetRadius: measured.radius,
        });
        requestAnimationFrame(() =>
          setPhase((current) => (current === "measuring" ? "moving" : current)),
        );
      });
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, [phase, panel, origin, post]);

  useEffect(() => {
    if (phase !== "moving") return;
    const timer = setTimeout(() => setPhase("handoff"), moveMs(post) + 120);
    return () => clearTimeout(timer);
  }, [phase, post]);

  useEffect(() => {
    if (phase !== "handoff") return;
    const timer = setTimeout(() => setPhase("open"), HANDOFF_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  const requestClose = useCallback(() => setCloseRequested(true), []);

  useEffect(() => {
    if (closeRequested && phase === "open") setPhase("unsettling");
  }, [closeRequested, phase]);

  useEffect(() => {
    if (phase !== "unsettling") return;
    if (mode === "crossFade") {
      const timer = setTimeout(() => setPhase("exited"), 0);
      return () => clearTimeout(timer);
    }
    const source = getReturnSourceRef.current();
    const target = measureTarget(panel, post);
    const card = source?.isConnected
      ? viewportRect(source.getBoundingClientRect())
      : undefined;
    if (!source || !validRect(card) || !target) {
      const timer = setTimeout(() => setPhase("exited"), UNSETTLE_MS);
      return () => clearTimeout(timer);
    }
    setLayout({
      origin: card,
      target: target.rect,
      originRadius: radiusOf(source),
      targetRadius: target.radius,
    });
    const timer = setTimeout(
      () => setPhase((current) => (current === "unsettling" ? "handback" : current)),
      0,
    );
    return () => clearTimeout(timer);
  }, [phase, mode, panel, post]);

  useEffect(() => {
    if (phase !== "handback") return;
    let r1 = 0;
    let r2 = 0;
    const timer = setTimeout(
      () => setPhase((current) => (current === "handback" ? "returning" : current)),
      HANDBACK_MS,
    );
    r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() =>
        setPhase((current) => (current === "handback" ? "returning" : current)),
      );
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
      clearTimeout(timer);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== "returning") return;
    const timer = setTimeout(() => setPhase("exited"), moveMs(post) + 120);
    return () => clearTimeout(timer);
  }, [phase, post]);

  useEffect(() => {
    if (phase !== "exited" || exitedRef.current) return;
    exitedRef.current = true;
    onExited();
  }, [phase, onExited]);

  useEffect(() => {
    const jump = () => {
      const current = phaseRef.current;
      if (current === "open" || current === "exited") return;
      setPhase(
        current === "unsettling" || current === "handback" || current === "returning"
          ? "exited"
          : "open",
      );
    };
    const onResize = () => jump();
    const onVisibility = () => {
      if (document.visibilityState === "hidden") jump();
    };
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const finishMove = useCallback(() => {
    setPhase((current) =>
      current === "moving" ? "handoff" : current === "returning" ? "exited" : current,
    );
  }, []);
  return { phase, layout, mode, requestClose, finishMove };
}

function animateMove(
  element: HTMLDivElement,
  content: HTMLDivElement | null,
  from: DOMRect,
  to: DOMRect,
  fromRadius: number,
  toRadius: number,
  duration: number,
  post: Post,
  reverse: boolean,
) {
  const scale = to.width / from.width;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  element.style.left = `${from.x}px`;
  element.style.top = `${from.y}px`;
  element.style.width = `${from.width}px`;
  element.style.height = `${from.height}px`;
  // Official s7 + .UvG4lk: music/text proxy uses target dimensions throughout.
  const targetSpace = post.type !== "pic";
  if (targetSpace) {
    element.style.width = `${to.width}px`;
    element.style.height = `${to.height}px`;
  }
  const sourceTransform = targetSpace ? `scale(${1 / scale})` : "none";
  const transform = `translate(${dx}px, ${dy}px) scale(${targetSpace ? 1 : scale})`;
  const sourceRadius = targetSpace ? fromRadius * scale : fromRadius;
  const targetRadius = targetSpace ? toRadius : toRadius / scale;
  const easing = reverse ? FADE_EASING : MOVE_EASING;
  const animation = element.animate(
    [
      { transform: reverse ? transform : sourceTransform, borderRadius: `${reverse ? targetRadius : sourceRadius}px` },
      { transform: reverse ? sourceTransform : transform, borderRadius: `${reverse ? sourceRadius : targetRadius}px` },
    ],
    { duration, easing, fill: "forwards" },
  );
  if (content && post.type === "music") {
    content.animate(
      [
        { clipPath: `circle(${reverse ? MUSIC_MASK_CLIP : MUSIC_MASK_SOURCE}% at 50% 50%)` },
        { clipPath: `circle(${reverse ? MUSIC_MASK_SOURCE : MUSIC_MASK_CLIP}% at 50% 50%)` },
      ],
      { duration, easing, fill: "forwards" },
    );
  }
  return animation;
}

export function CoverTransition({
  phase,
  layout,
  post,
  assetsUrl,
  emojis,
  musicFrameUrl,
  mode,
  onMotionEnd,
}: {
  phase: CoverPhase;
  layout: CoverLayout;
  post: Post;
  assetsUrl?: AssetBase;
  emojis?: Record<string, string>;
  musicFrameUrl?: string;
  mode: CoverFlipMode;
  onMotionEnd: () => void;
}) {
  const node = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = node.current;
    if (!element) return;
    if (phase === "moving") {
      const animation = animateMove(
        element, content.current,
        layout.origin, layout.target,
        layout.originRadius, layout.targetRadius,
        moveMs(post), post, false,
      );
      animation.onfinish = onMotionEnd;
    } else if (phase === "handoff") {
      // Official proxy remains at target during the 120ms media handoff.
    } else if (phase === "unsettling" || phase === "handback") {
      element.getAnimations().forEach((a) => a.cancel());
      const scale = layout.target.width / layout.origin.width;
      element.style.transform = `translate(${layout.target.x - layout.origin.x}px, ${layout.target.y - layout.origin.y}px) scale(${post.type === "pic" ? scale : 1})`;
      element.style.borderRadius = `${post.type === "pic" ? layout.targetRadius / scale : layout.targetRadius}px`;
      element.style.opacity = "1";
    } else if (phase === "returning") {
      element.getAnimations().forEach((a) => a.cancel());
      element.style.opacity = "1";
      const animation = animateMove(
        element, content.current,
        layout.origin, layout.target,
        layout.originRadius, layout.targetRadius,
        moveMs(post), post, true,
      );
      animation.onfinish = onMotionEnd;
      element.animate([{ opacity: 1 }, { opacity: 0 }], {
        delay: moveMs(post) - 80, duration: 80, fill: "forwards",
      });
    }
  }, [phase, layout, post, onMotionEnd]);

  const image = post.assets[0]?.url ?? post.coverUrl;
  return (
    <div ref={node} className={`cover-transition ${post.type === "music" ? "is-music" : ""}`}
      data-phase={phase} data-mode={mode} aria-hidden="true"
      style={{
        transformOrigin: "top left",
        left: layout.origin.x, top: layout.origin.y,
        width: post.type === "pic" ? layout.origin.width : layout.target.width,
        height: post.type === "pic" ? layout.origin.height : layout.target.height,
        transform: post.type === "pic" ? undefined : `scale(${layout.origin.width / layout.target.width})`,
        "--music-mask-color": musicMaskColor(post.coverParams?.fluid?.hue),
      } as React.CSSProperties}>
      <div className="cover-transition-content">
        {post.type === "text" ? (
          <TextCover post={post} assetsUrl={assetsUrl} emojis={emojis} />
        ) : post.type === "music" ? (
          <div className="cover-transition-music-canvas"
            style={{ width: Math.ceil(Math.max(layout.target.width, layout.target.height)),
              height: Math.ceil(Math.max(layout.target.width, layout.target.height)) }}>
            <div ref={content} className="cover-transition-music-mask">
              {(musicFrameUrl || image) && <img src={musicFrameUrl || image} alt="" />}
            </div>
          </div>
        ) : image ? (
          <img src={image} alt="" />
        ) : null}
      </div>
      {post.type === "music" && (
        <>
          <div className="cover-transition-decor" style={{
            width: layout.origin.width, height: layout.origin.height,
            transform: `scale(${layout.target.width / layout.origin.width})`,
            transitionDuration: `${fadeMs(post)}ms`,
          }}>
            <div
              className="card-author"
              style={
                {
                  ["--author-name-color"]: post.displayParams.authorNameColor,
                } as CSSProperties
              }
            >
              {post.author.avatar && (
                <span className="avatar">
                  <img src={post.author.avatar} alt="" />
                </span>
              )}
              <span>{post.author.name}</span>
            </div>
          </div>
          <span className="music-toggle is-entered" aria-hidden="true">
            <span className="music-toggle-icon" />
          </span>
        </>
      )}
    </div>
  );
}

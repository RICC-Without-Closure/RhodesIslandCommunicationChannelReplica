import { createFluidRenderer, FLUID_DEFAULTS } from "./fluidShader.ts";
import type { FluidParams } from "./fluidShader.ts";

export interface FluidOptions {
  params?: Partial<FluidParams>;
  playing: boolean;
  contentScale?: number;
  maskScale?: number;
  lowPower?: boolean;
  maskEnabled?: boolean;
  detail?: boolean;
}

// Official module 3518.vA and module 7258.GO/Wu.
export const MUSIC_CONTENT_SCALE = 0.5 / 0.96;
export const MUSIC_MASK_RADIUS = 0.48 * MUSIC_CONTENT_SCALE;

export function mergeFluidParams(current?: Partial<FluidParams>): FluidParams {
  const merged = { ...FLUID_DEFAULTS };
  if (!current) return merged;
  for (const key of Object.keys(
    FLUID_DEFAULTS,
  ) as (keyof typeof FLUID_DEFAULTS)[]) {
    if (key === "colorOverrides") continue;
    const value = current[key];
    if (typeof value === "number" && Number.isFinite(value))
      merged[key] = value;
  }
  if (current.colorOverrides) merged.colorOverrides = current.colorOverrides;
  return merged;
}

function tweenFlow(
  from: number,
  to: number,
  elapsed: number,
  duration: number,
  delta: number,
) {
  if (duration <= 0 || from === to)
    return { value: to, elapsedSeconds: duration, complete: true };
  const next = Math.min(duration, Math.max(0, elapsed) + Math.min(0.1, Math.max(0, delta)));
  const progress = next / duration;
  return {
    value: from + progress * progress * (3 - 2 * progress) * (to - from),
    elapsedSeconds: next,
    complete: next >= duration,
  };
}

export function mountFluidCover(
  canvas: HTMLCanvasElement,
  initial: FluidOptions,
) {
  const renderer = createFluidRenderer(canvas);
  if (!renderer) return null;
  let state = initial;
  let raf = 0;
  let disposed = false;
  let time = 0;
  let flow = state.playing ? 1 : 0;
  let tweenFrom = flow;
  let tweenTo = flow;
  let tweenElapsed = 0;
  let tweenDuration = 0;
  let lastTimestamp: number | null = null;
  let lastFrame = 0;
  // Official h1: output size o = min(size, ceil(size/2)+2), factor a = o/size,
  // pixelRatio = min(1, 360/o), and both scales become vA/a.
  let detailFactor = 1;
  const resize = () => {
    // The detail canvas is smaller than its stage. Measure the stage so its
    // own display-size update cannot shrink it again on the next frame.
    const sizingElement = state.detail ? canvas.parentElement ?? canvas : canvas;
    const rect = sizingElement.getBoundingClientRect();
    const base = Math.max(1, Math.round(Math.max(rect.width, rect.height)));
    if (state.detail) {
      const output = Math.min(base, Math.ceil(base / 2) + 2);
      detailFactor = output / base;
      canvas.style.setProperty("--fluid-detail-size", `${detailFactor * 100}%`);
      const size = Math.max(1, Math.round(output * Math.min(1, 360 / output)));
      if (canvas.width !== size) canvas.width = size;
      if (canvas.height !== size) canvas.height = size;
      return;
    }
    detailFactor = 1;
    const ratio = initial.lowPower
      ? Math.min(1, 360 / base)
      : Math.min(window.devicePixelRatio || 1, 1.5);
    const size = Math.max(1, Math.round(base * ratio));
    if (canvas.width !== size) canvas.width = size;
    if (canvas.height !== size) canvas.height = size;
  };
  const paint = () => {
    const scale = state.detail ? MUSIC_CONTENT_SCALE / detailFactor : undefined;
    const contentScale = Math.max(scale ?? state.contentScale ?? 1, 0.01);
    const maskScale = state.detail ? scale ?? 1 : state.maskScale ?? 1;
    const maskRadius =
      state.maskEnabled === false ? 0.72 : 0.48 * Math.max(0, maskScale);
    if (state.detail)
      canvas.style.setProperty("--fluid-detail-mask", `${maskRadius * 100}%`);
    canvas.dataset.effectiveContentScale = String(contentScale);
    canvas.dataset.effectiveMaskRadius = String(maskRadius);
    renderer.render(
      mergeFluidParams(state.params),
      time,
      contentScale,
      maskRadius,
    );
  };
  const frame = (timestamp: number) => {
    if (disposed) return;
    if (lastTimestamp !== null && timestamp - lastFrame < 1000 / 30 - 2) {
      raf = requestAnimationFrame(frame);
      return;
    }
    const delta =
      lastTimestamp === null
        ? 0
        : Math.min(0.1, Math.max(0, (timestamp - lastTimestamp) / 1000));
    lastTimestamp = timestamp;
    lastFrame = timestamp;
    const target = state.playing ? 1 : 0;
    if (target !== tweenTo) {
      tweenFrom = flow;
      tweenTo = target;
      tweenElapsed = 0;
      tweenDuration = flow === target ? 0 : target === 1 ? 0.45 : 0.6;
    }
    const previous = flow;
    const tweened = tweenFlow(tweenFrom, tweenTo, tweenElapsed, tweenDuration, delta);
    flow = tweened.value;
    tweenElapsed = tweened.elapsedSeconds;
    time += (delta * (previous + flow)) / 2;
    resize();
    paint();
    raf = requestAnimationFrame(frame);
  };
  resize();
  paint();
  raf = requestAnimationFrame(frame);
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  return {
    update(options: FluidOptions) {
      state = options;
    },
    captureFrame() {
      if (disposed) return null;
      paint();
      try {
        return canvas.toDataURL("image/png");
      } catch {
        return null;
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      renderer.dispose();
    },
  };
}

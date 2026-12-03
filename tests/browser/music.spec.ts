import { test, expect } from "@playwright/test";
import { useControlledFeedFixture } from "./controlledFeedFixture.ts";

test.setTimeout(90000);

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const media: HTMLMediaElement[] = [];
    const play = HTMLMediaElement.prototype.play;
    Object.defineProperty(window, "__media", { value: media });
    HTMLMediaElement.prototype.play = function () {
      if (!media.includes(this)) media.push(this);
      return play.call(this);
    };
  });
  await useControlledFeedFixture(page);
  await page.goto("http://127.0.0.1:8794/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("progressbar")).toHaveCount(0, { timeout: 30000 });
});

test("ordinary detail keeps BGM playing; music actually plays, pauses and reopens", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const backgroundPlaying = () => page.evaluate(() => {
    const media = (window as unknown as { __media: HTMLMediaElement[] }).__media;
    return media.some((a) => a.loop && !a.paused && a.currentTime > 0);
  });
  await page.locator(".channel-title").click();
  await expect.poll(backgroundPlaying).toBe(true);
  await page.locator('[data-post-type="text"] .open-post').first().click();
  await expect(page.locator(".post-detail")).toHaveAttribute("data-cover-phase", "open");
  await expect.poll(backgroundPlaying).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);

  for (let cycle = 0; cycle < 2; cycle++) {
    await page.locator('[data-post-type="music"] .open-post').click();
    await expect(page.locator(".post-detail")).toHaveAttribute("data-cover-phase", "open");
    const audio = page.locator(".music-player audio");
    await expect.poll(() => audio.evaluate((a: HTMLAudioElement) =>
      !a.paused && a.currentTime > 0 && !a.error,
    )).toBe(true);
    await expect.poll(backgroundPlaying).toBe(false);
    await page.locator(".music-hitarea").click();
    await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => a.paused)).toBe(true);
    await expect.poll(backgroundPlaying).toBe(true);
    await page.locator(".music-hitarea").click();
    await expect.poll(() => audio.evaluate((a: HTMLAudioElement) => !a.paused)).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect.poll(backgroundPlaying).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("music proxy uses target geometry and 72-to-25 percent clip, not a new canvas", async ({ page }) => {
  const proxy = page.locator(".cover-transition.is-music");
  // Observe before opening: shader compilation can delay the click response
  // until after the short handoff animation has already finished.
  const evidencePromise = page.evaluate(() => new Promise<{
    frames: unknown[] | null;
    canvasCount: number;
    frame: string | undefined;
    square: { width: number; height: number } | null | undefined;
  }>((resolve) => {
    const read = () => {
      const mask = document.querySelector(
        ".cover-transition.is-music .cover-transition-music-mask",
      );
      const animation = mask?.getAnimations()[0] as Animation | undefined;
      const frames = (animation?.effect as KeyframeEffect | null)?.getKeyframes();
      if (!frames?.length) return false;
      const node = mask!.closest(".cover-transition")!;
      const square = node.querySelector(".cover-transition-music-canvas")
        ?.getBoundingClientRect().toJSON();
      resolve({
        frames: frames.map((k) => k.clipPath),
        canvasCount: node.querySelectorAll("canvas").length,
        frame: (mask!.querySelector("img") as HTMLImageElement)?.src,
        square,
      });
      return true;
    };
    if (read()) return;
    const observer = new MutationObserver(() => {
      if (read()) observer.disconnect();
    });
    observer.observe(document.body, { childList: true, attributes: true, subtree: true });
    setTimeout(() => {
      observer.disconnect();
      resolve({ frames: null, canvasCount: -1, frame: "", square: null });
    }, 5000);
  }));
  await page.locator('[data-post-type="music"] .open-post').click();
  const evidence = await evidencePromise;
  expect(evidence.canvasCount).toBe(0);
  expect(evidence.frame).toBeTruthy();
  expect(evidence.frames).toEqual(["circle(72% at 50% 50%)", "circle(25% at 50% 50%)"]);
  expect(evidence.square).toBeTruthy();
  expect(evidence.square!.width).toBeCloseTo(evidence.square!.height, 2);
  await expect(proxy).toHaveCount(0);
  await expect(page.locator(".detail-fluid")).toHaveAttribute("data-mask-radius", "0.48");
  const scales = await page.locator(".detail-fluid").evaluate((node) => ({
    contentScale: Number(node.dataset.effectiveContentScale),
    maskRadius: Number(node.dataset.effectiveMaskRadius),
  }));
  expect(scales.contentScale).toBeGreaterThan(0.9);
  expect(scales.maskRadius).toBeGreaterThan(0.4);
  expect(scales.maskRadius).toBeLessThan(0.55);
  await page.evaluate(() => {
    (window as unknown as { __returnFrames: Promise<unknown> }).__returnFrames =
      new Promise((resolve) => {
        const observer = new MutationObserver(() => {
          const mask = document.querySelector(
            '.cover-transition[data-phase="returning"] .cover-transition-music-mask',
          );
          const animation = mask?.getAnimations()[0];
          if (!animation) return;
          resolve((animation.effect as KeyframeEffect).getKeyframes().map((f) => f.clipPath));
          observer.disconnect();
        });
        observer.observe(document.body, { childList: true, attributes: true, subtree: true });
      });
  });
  await page.keyboard.press("Escape");
  const frames = await page.evaluate(() =>
    (window as unknown as { __returnFrames: Promise<unknown> }).__returnFrames,
  );
  expect(frames).toEqual(["circle(25% at 50% 50%)", "circle(72% at 50% 50%)"]);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

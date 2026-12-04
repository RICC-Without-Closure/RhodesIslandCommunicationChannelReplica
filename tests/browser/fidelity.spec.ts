import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import {
  controlledFeed,
  useControlledFeedFixture,
} from "./controlledFeedFixture.ts";

const androidUA =
  "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";

async function openFeed(page: Page) {
  await page.goto("http://127.0.0.1:8794/");
  await expect(page.locator(".startup-loading")).toHaveCount(0, {
    timeout: 20000,
  });
}

async function layout(page: Page) {
  return page.evaluate(() => ({
    rotate: document.body.dataset.rotate,
    width: document.body.clientWidth,
    height: document.body.clientHeight,
    top: document.body.style.top,
    left: document.body.style.left,
    transform: getComputedStyle(document.body).transform,
    unit: Number.parseFloat(
      getComputedStyle(document.querySelector(".ricc-root")!).getPropertyValue(
        "--ricc-unit",
      ),
    ),
    htmlUnit: Number.parseFloat(getComputedStyle(document.documentElement).fontSize),
  }));
}

test("height-constrained desktop scaling matches the frozen viewport", async ({
  page,
}) => {
  await useControlledFeedFixture(page);
  await page.setViewportSize({ width: 1920, height: 720 });
  await openFeed(page);
  const value = await layout(page);
  expect(value.rotate).toBe("0");
  expect(value.unit).toBeCloseTo(10.666667, 4);
  expect(value.htmlUnit).toBeCloseTo(10.666667, 4);
});

test("desktop portrait does not enable mobile rotation", async ({ page }) => {
  await useControlledFeedFixture(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await openFeed(page);
  const value = await layout(page);
  expect(value.rotate).toBe("0");
  expect(value.transform).toBe("none");
  expect(value.unit).toBeCloseTo(3.25, 4);
});

for (const reducedMotion of ["no-preference", "reduce"] as const) {
  test(`detail backdrop fades in with ${reducedMotion} motion`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await useControlledFeedFixture(page);
    await openFeed(page);
    const trace = page.evaluate(
      () =>
        new Promise<{ opacity: number; duration: string; property: string }[]>(
          (resolve) => {
            const frames: {
              opacity: number;
              duration: string;
              property: string;
            }[] = [];
            const observer = new MutationObserver(() => {
              const dialog = document.querySelector(".post-detail");
              if (!dialog) return;
              observer.disconnect();
              const start = performance.now();
              const sample = () => {
                const style = getComputedStyle(dialog, "::backdrop");
                frames.push({
                  opacity: Number.parseFloat(style.opacity),
                  duration: style.transitionDuration,
                  property: style.transitionProperty,
                });
                if (performance.now() - start < 500)
                  requestAnimationFrame(sample);
                else resolve(frames);
              };
              sample();
            });
            observer.observe(document.body, { childList: true, subtree: true });
          },
        ),
    );
    await page.locator(".open-post").first().click();
    const frames = await trace;
    expect(frames[0].opacity).toBe(0);
    expect(frames.some((frame) => frame.opacity > 0 && frame.opacity < 1)).toBe(
      true,
    );
    expect(frames.at(-1)!.opacity).toBe(1);
    expect(frames.at(-1)!.duration).toBe(
      reducedMotion === "reduce" ? "0.08s" : "0.32s",
    );
    expect(frames.at(-1)!.property).toBe("opacity");
  });
}

test.describe("Android layout", () => {
  test.use({ userAgent: androidUA, viewport: { width: 390, height: 844 } });

  test("portrait, landscape, and odd portrait sizes follow official dimensions", async ({
    page,
  }) => {
    await useControlledFeedFixture(page);
    await openFeed(page);
    expect(await layout(page)).toMatchObject({
      rotate: "1",
      width: 844,
      height: 390,
      top: "227px",
      left: "-227px",
      transform: "matrix(0, 1, -1, 0, 0, 0)",
    });
    expect((await layout(page)).unit).toBeCloseTo(5.777778, 4);

    await page.setViewportSize({ width: 844, height: 390 });
    await expect.poll(async () => (await layout(page)).rotate).toBe("0");
    expect(await layout(page)).toMatchObject({
      width: 844,
      height: 390,
      top: "",
      left: "",
      transform: "none",
    });

    await page.setViewportSize({ width: 391, height: 845 });
    await expect.poll(async () => (await layout(page)).rotate).toBe("1");
    expect(await layout(page)).toMatchObject({
      width: 846,
      height: 392,
      top: "227px",
      left: "-227px",
    });
    expect((await layout(page)).unit).toBeCloseTo((392 / 1080) * 16, 4);
  });

  test("rotated detail, carousel, image viewer, and return use logical coordinates", async ({
    page,
  }) => {
    await useControlledFeedFixture(page);
    const feed = controlledFeed();
    const first = feed.posts[0];
    first.assets.push({ ...first.assets[0] });
    await page.route("**/example/posts/posts.json", (route) =>
      route.fulfill({ json: feed }),
    );
    await openFeed(page);
    await page.locator(".open-post").first().click();
    const detail = page.locator(".post-detail");
    await expect(detail).toHaveAttribute("data-cover-phase", "open");
    const bounds = await detail.boundingBox();
    expect(bounds!.width).toBeCloseTo(390, 1);
    expect(bounds!.height).toBeCloseTo(844, 1);

    const gallery = detail.locator(".detail-image-stage");
    const box = (await gallery.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.8);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.2, {
      steps: 12,
    });
    await page.mouse.up();
    await expect(detail.locator(".detail-gallery-count")).toHaveText("2/2");
    await expect(detail.locator(".detail-gallery-track")).not.toHaveClass(
      /is-dragging/,
    );
    await page.waitForTimeout(550);
    await detail.locator(".open-image:enabled").click();
    await expect(page.locator(".picture-viewer")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(page.locator(".picture-viewer")).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(detail).toHaveCount(0);
  });
});

test("card names include self only while liked and preserve the official compact text", async ({
  page,
}) => {
  await useControlledFeedFixture(page);
  const feed = controlledFeed();
  const users = ["Alpha", "Beta", "Gamma", "Delta"].map((name) => ({ name }));
  await page.route("**/example/posts/posts.json", (route) =>
    route.fulfill({
      json: {
        ...feed,
        posts: feed.posts.map((post, index) =>
          index === 0 ? { ...post, likedBy: users } : post,
        ),
      },
    }),
  );
  await openFeed(page);
  const card = page.locator(".post-card").first();
  const caption = card.locator(".compact-like-output");
  await expect(caption).toHaveText("Alpha、Beta、Gamma、Delta");
  await expect(card.locator(".liked-users")).toHaveCount(0);
  await card.locator(".favorite").click();
  await expect(caption).toHaveText("Dr.博士、Alpha、Beta、Gamma、Delta");
  await expect(caption.locator(".self-name")).toHaveText("Dr.博士");
  await card.locator(".favorite").click();
  await expect(caption).toHaveText("Alpha、Beta、Gamma、Delta");
  await expect(caption.locator(".self-name")).toHaveCount(0);

  await caption.locator("..").evaluate((node) => {
    node.style.width = "55px";
  });
  await expect(caption).toHaveText("4人点赞");
  const empty = page.locator(".post-card").nth(1);
  await expect(empty.locator(".compact-like-output")).toHaveText("点赞");
  await empty.locator(".favorite").click();
  await expect(empty.locator(".compact-like-output")).toHaveText("Dr.博士");
});

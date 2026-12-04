import { test, expect } from "@playwright/test";
import { useControlledFeedFixture } from "./controlledFeedFixture.ts";

test.beforeEach(async ({ page }) => {
  await useControlledFeedFixture(page);
  await page.goto("http://127.0.0.1:8794/");
  await expect(page.getByRole("progressbar")).toHaveCount(0, {
    timeout: 15000,
  });
  await expect(page.locator(".startup-loading")).toHaveCount(0, {
    timeout: 5000,
  });
});

test("feed renders configured posts with injected text", async ({ page }) => {
  await expect(page.locator(".post-card")).toHaveCount(6);
  await expect(page.locator(".channel-title")).toHaveText(
    "Rhodes Island Communication Channel.",
  );
  await expect(page.locator(".category-label")).toHaveText("全部");
});

test("configured pic posts render authors, web emojis and media", async ({
  page,
}) => {
  const amiya = page.locator('[data-post-id="fixture-pic-amiya"]');
  await expect(amiya.locator("img.emoji")).toHaveCount(1);
  await expect(amiya.locator("img.avatar-image")).toHaveAttribute(
    "src",
    /avatar\.svg/,
  );
  await expect(
    page.locator('[data-post-id="fixture-pic-second"]'),
  ).toBeVisible();
  await expect(page.locator('[data-post-id="fixture-pic-third"]')).toBeVisible();
});

test("host-only demo categories show the third icon and scroll without a scrollbar", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 540 });
  const trigger = page.locator(".category-trigger");
  const menu = page.locator(".category-menu");
  await trigger.click();
  await expect(menu.locator(".category-option")).toHaveCount(5);
  await expect(menu).toHaveCSS("scrollbar-width", "none");
  await expect(menu).toHaveCSS("overflow-y", "auto");
  // Constrain the menu independently of the official height-based page scale.
  await menu.evaluate((node) => {
    node.style.maxHeight = "120px";
  });
  await expect
    .poll(() => menu.evaluate((node) => node.scrollHeight - node.clientHeight))
    .toBeGreaterThan(0);
  await menu.hover();
  await page.mouse.wheel(0, 300);
  await expect
    .poll(() => menu.evaluate((node) => node.scrollTop))
    .toBeGreaterThan(0);
  for (const [name, type, count] of [
    ["文字", "text", 2],
    ["音乐", "music", 1],
    ["图片", "pic", 3],
  ] as const) {
    await menu.getByRole("button", { name, exact: true }).click();
    await expect(page.locator(".post-card")).toHaveCount(count);
    await expect(
      page.locator(`.post-card[data-post-type="${type}"]`),
    ).toHaveCount(count);
    await expect(trigger.locator("img")).toHaveAttribute(
      "src",
      /category-button/,
    );
    await trigger.click();
  }
  await menu.getByRole("button", { name: "全部", exact: true }).click();
  await expect(page.locator(".post-card")).toHaveCount(6);
  await expect(trigger.locator("img")).toHaveAttribute("src", /category-all/);
});

test("text cover renders configured text posts and opens detail", async ({
  page,
}) => {
  const cover = page.locator('[data-post-type="text"] .text-cover-label').first();
  await expect(cover).toHaveText("Rhodes Island");
  await expect(cover).toHaveCSS("font-family", '"Source Code Pro", monospace');
  await page
    .locator('[data-post-id="fixture-text-one"] .open-post')
    .click();
  const detail = page.getByRole("dialog");
  await expect(detail).toBeVisible();
  const source = await page.evaluate(async () => {
    const response = await fetch("example/posts/posts.json");
    return response.json();
  });
  const textPost = source.posts.find(
    (post) => post.id === "fixture-text-one",
  );
  await expect(detail).toContainText(textPost.content.slice(0, 12));
  await expect(detail.locator(".detail-header span").first()).toHaveText(
    "Text.",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("registered emoji renders as image and detail opens from cover", async ({
  page,
}) => {
  await page.locator('[data-post-id="fixture-pic-amiya"] .open-post').click();
  const detail = page.getByRole("dialog");
  await expect(detail).toBeVisible();
  await expect(detail.locator("img.emoji")).toHaveCount(1);
  await expect(detail.locator(".detail-header span").first()).toHaveText(
    "Pic.",
  );
  await expect(detail.locator(".detail-media img").first()).toHaveAttribute(
    "src",
    /image\.svg/,
  );
  await page.keyboard.press("Escape");
});

test("music card opens music detail", async ({ page }) => {
  await page.locator('[data-post-type="music"] .open-post').click();
  const detail = page.getByRole("dialog");
  await expect(detail.locator(".detail-header span").first()).toHaveText(
    "Music.",
  );
  await expect(detail.locator(".music-hitarea")).toBeVisible();
  await page.keyboard.press("Escape");
});

test("favorites filter hides unliked posts", async ({ page }) => {
  await page.locator(".category-trigger").click();
  await page.locator(".category-option", { hasText: "我的赞" }).click();
  await expect(page.locator(".post-card")).toHaveCount(0);
});

test("detail open and close run the cover handoff machine", async ({
  page,
}) => {
  await page
    .locator('[data-post-id="fixture-pic-second"] .open-post')
    .click();
  await expect(page.locator(".cover-transition")).toHaveCount(1);
  const detail = page.getByRole("dialog");
  await expect(detail).toBeVisible();
  await expect(page.locator(".cover-transition")).toHaveCount(0, {
    timeout: 3000,
  });
  await expect(detail.locator(".detail-media")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".cover-transition")).toHaveCount(1, {
    timeout: 2000,
  });
  await expect(page.getByRole("dialog")).toHaveCount(0, { timeout: 3000 });
  await expect(page.locator(".cover-transition")).toHaveCount(0);
});

test("pull refresh shows latest feedback capsule", async ({ page }) => {
  const box = await page.locator(".feed-scroll").boundingBox();
  const x = box!.x + box!.width / 2;
  const y = box!.y + 200;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let step = 1; step <= 10; step++) {
    await page.mouse.move(x, y + step * 15);
    await page.waitForTimeout(16);
  }
  await page.mouse.up();
  await expect(page.locator(".refresh-capsule")).toContainText("已经是最新啦", {
    timeout: 4000,
  });
  await expect(page.locator(".refresh-capsule")).toHaveCount(0, {
    timeout: 5000,
  });
});

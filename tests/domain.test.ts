import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseFeed,
  parseFeedPage,
  parseManifest,
  parseEmojis,
  parseRichText,
  stripRichMarkup,
  formatText,
} from "@ricc-replica/channel-protocol";

test("stripRichMarkup strips style tags and keeps emoji shortcodes", () => {
  assert.equal(
    stripRichMarkup("[c=#0098dc]<仅自身可见>[/c]\n**hi**:CdTc:"),
    "<仅自身可见>\nhi:CdTc:",
  );
  assert.equal(stripRichMarkup("[center]a[/center]~~b~~"), "ab");
});

test("rich text preserves shortcodes, casing and untrusted text without generating HTML", () => {
  const lines = parseRichText(
    "**bold**:CdTc::LlGU:\r\n[center][c=#00aabb]~~hi~~[/c][/center]<script>x</script>",
  );
  assert.equal(lines.length, 2);
  assert.equal(lines[0].tokens[0].bold, true);
  assert.deepEqual(
    lines[0].tokens.slice(1).map((t) => t.emoji),
    ["CdTc", "LlGU"],
  );
  assert.equal(lines[1].centered, true);
  assert.equal(lines[1].tokens[0].color, "#00aabb");
  assert.equal(lines[1].tokens[0].strike, true);
  assert.ok(lines[1].tokens.some((t) => t.text === "<script>x</script>"));
});

test("feed validates IDs and resolves URLs relative to the data file", () => {
  const post = {
    id: "a",
    type: "pic",
    content: "hi",
    coverUrl: "welcome.svg",
    coverAspectRatio: 0.75,
    assets: [],
    author: { name: "n" },
    displayParams: {},
    categories: [],
    likedBy: [],
  };
  const source = { posts: [post], categories: [] };
  const base =
    "https://example.test/ricc/content/posts/releases/v1/posts.json";
  const feed = parseFeed(source, base);
  assert.equal(
    feed.posts[0].coverUrl,
    "https://example.test/ricc/content/posts/releases/v1/welcome.svg",
  );
  assert.equal(feed.posts[0].coverAspectRatio, 0.75);
  assert.throws(
    () =>
      parseFeed({ ...source, posts: [...source.posts, ...source.posts] }, base),
    /duplicatePost/,
  );
  assert.throws(
    () =>
      parseFeed(
        { posts: [{ ...post, coverUrl: "javascript:alert(1)" }], categories: [] },
        base,
      ),
    /unsupportedUrl/,
  );
  assert.throws(
    () => parseManifest({ version: "../escape", schemaVersion: 1 }),
    /invalidVersion/,
  );
  assert.throws(
    () => parseEmojis({ emojis: { x: null } }, base),
    /missingEmoji/,
  );
});

test("feed pages carry a cursor", () => {
  const base = "https://example.test/posts.json";
  const post = { id: "a", type: "text", content: "hi", author: { name: "n" } };
  const page = parseFeedPage(
    { posts: [post, { ...post, id: "b" }], categories: [], next: "b" },
    base,
  );
  assert.equal(page.feed.posts.length, 2);
  assert.equal(page.next, "b");
  assert.equal(parseFeedPage({ posts: [post], categories: [] }, base).next, null);
});

test("text templates interpolate named values only", () => {
  assert.equal(formatText("查看{author}的动态", { author: "A" }), "查看A的动态");
  assert.equal(formatText("{current}/{total}", { current: 1, total: 3 }), "1/3");
  assert.equal(formatText("{missing}"), "{missing}");
});

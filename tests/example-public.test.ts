import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseFeed } from "@ricc-replica/channel-protocol";

const postsUrl = new URL("../public/example/posts/", import.meta.url);
const publicUrl = new URL("../public/", import.meta.url);
const feedBase = "https://example.test/example/posts/posts.json";
const source = JSON.parse(readFileSync(new URL("posts.json", postsUrl), "utf8"));

test("public example feed parses and local referenced files exist", () => {
  const feed = parseFeed(source, feedBase);

  // This test is a template guard, not an upstream content guard. Forks may
  // replace copy, names, file layout, and assets without rewriting the test.
  const ids = new Set<string>();
  const localUrls = new Set<string>();
  for (const post of feed.posts) {
    assert.equal(post.id.trim().length > 0, true);
    assert.equal(ids.has(post.id), false, post.id);
    ids.add(post.id);

    const urls = [
      post.coverUrl,
      post.author.avatar,
      post.music?.url,
      ...post.assets.map((asset) => asset.url),
      ...post.likedBy.map((user) => user.avatar),
    ];
    for (const url of urls) {
      if (!url) continue;
      const parsed = new URL(url);
      if (parsed.origin === "https://example.test") localUrls.add(url);
    }
  }

  for (const url of localUrls) {
    const parsed = new URL(url);
    const pathname = decodeURIComponent(parsed.pathname).replace(/^\/+/, "");
    const fileUrl = new URL(pathname, publicUrl);
    assert.equal(
      fileUrl.href.startsWith(publicUrl.href),
      true,
      `asset escapes public/: ${url}`,
    );
    assert.equal(
      existsSync(fileURLToPath(fileUrl)),
      true,
      `missing local asset: ${url}`,
    );
  }
});

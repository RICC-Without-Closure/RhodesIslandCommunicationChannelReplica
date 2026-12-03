import { parseFeed } from "@ricc-replica/channel-protocol";
import type { Feed } from "@ricc-replica/channel-protocol";

export async function loadExampleFeed(): Promise<Feed> {
  const base = new URL(import.meta.env.BASE_URL, document.baseURI);
  const dataUrl = new URL("example/posts/posts.json", base).href;
  const response = await fetch(dataUrl);
  if (!response.ok)
    throw new Error(`example feed request failed with ${response.status}`);
  return parseFeed(await response.json(), dataUrl);
}

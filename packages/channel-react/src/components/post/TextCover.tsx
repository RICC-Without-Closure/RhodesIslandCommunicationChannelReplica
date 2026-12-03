import type { Post } from "@ricc-replica/channel-protocol";
import { channelAssets } from "@ricc-replica/channel-assets";
import type { AssetBase } from "../../features/assets.ts";
import { Artwork } from "../channel/Artwork.tsx";
import { RichText } from "./RichText.tsx";

export function TextCover({
  post,
  assetsUrl,
  emojis,
}: {
  post: Post;
  assetsUrl?: AssetBase;
  emojis?: Record<string, string>;
}) {
  return (
    <svg
      className="text-cover-svg"
      viewBox="0 0 741 509"
      width="100%"
      height="100%"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <rect width="741" height="509" fill="#d9d9d9" />
      {post.coverUrl && (
        <image
          href={post.coverUrl}
          width="741"
          height="509"
          preserveAspectRatio="none"
        />
      )}
      <foreignObject width="741" height="509">
        <div
          className="text-cover-composition"
          style={{ color: post.coverParams?.textColor ?? "#fff" }}
        >
          <Artwork
            base={assetsUrl}
            name={channelAssets.ui.postCoverLogo}
            className="text-cover-logo"
          />
          <div
            className="text-cover-label"
            style={{ fontSize: post.coverParams?.fontSize ?? 38 }}
          >
            <RichText content={post.title ?? ""} emojis={emojis} />
          </div>
        </div>
      </foreignObject>
    </svg>
  );
}

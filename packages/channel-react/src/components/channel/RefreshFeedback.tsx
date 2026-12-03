import { channelAssets } from "@ricc-replica/channel-assets";
import { useChannel } from "../../context/ChannelContext.tsx";
import type { AssetBase } from "../../features/assets.ts";
import { Artwork } from "./Artwork.tsx";

export interface Feedback {
  type: "updated" | "latest" | "failed";
  authors?: { name: string; avatar?: string }[];
  error?: unknown;
}
export function RefreshFeedback({
  feedback,
  assetsUrl,
  errorText,
}: {
  feedback: Feedback;
  assetsUrl?: AssetBase;
  errorText?: string;
}) {
  const { label } = useChannel();
  return (
    <div
      className={`refresh-feedback is-${feedback.type}`}
      role={feedback.type === "failed" ? "alert" : "status"}
    >
      <div className="refresh-capsule">
        <span className="refresh-logo">
          <Artwork base={assetsUrl} name={channelAssets.ui.logo} />
        </span>
        {feedback.type === "updated" && feedback.authors?.length ? (
          <span className="refresh-authors">
            {feedback.authors.slice(0, 3).map((author) => (
              <img key={author.name} src={author.avatar} alt="" />
            ))}
          </span>
        ) : null}
        <span>
          {label(
            feedback.type === "updated"
              ? "refreshUpdated"
              : feedback.type === "latest"
                ? "refreshLatest"
                : "refreshFailed",
          )}
        </span>
        {errorText && <span className="sr-only">{errorText}</span>}
      </div>
    </div>
  );
}

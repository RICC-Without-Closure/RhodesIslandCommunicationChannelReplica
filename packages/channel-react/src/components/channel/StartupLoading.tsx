import { useEffect, useRef, useState } from "react";
import { channelAssets } from "@ricc-replica/channel-assets";
import { useChannel } from "../../context/ChannelContext.tsx";
import { Artwork } from "./Artwork.tsx";
import type { AssetBase } from "./Artwork.tsx";
import { StrokeText } from "./StrokeText.tsx";

export function StartupLoading({
  progress,
  leaving,
  error,
  assetsUrl,
  onComplete,
  onExited,
}: {
  progress: number;
  leaving: boolean;
  error?: string;
  assetsUrl?: AssetBase;
  onComplete: () => void;
  onExited: () => void;
}) {
  const { label } = useChannel();
  const current = useRef(0);
  const callbacks = useRef({ onComplete, onExited });
  callbacks.current = { onComplete, onExited };
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (leaving || error) return;
    let frame = 0;
    let previous = performance.now();
    const update = (now: number) => {
      const elapsed = Math.min(64, Math.max(0, now - previous));
      previous = now;
      current.current = matchMedia("(prefers-reduced-motion: reduce)").matches
        ? Math.max(current.current, progress)
        : (() => {
            if (progress >= 100)
              return Math.min(100, current.current + (100 * elapsed) / 200);
            const target = Math.min(99, Math.max(current.current, progress));
            return Math.min(
              99,
              99 -
                (99 -
                  (target -
                    (target - current.current) * Math.exp(-elapsed / 100))) *
                  Math.exp(-elapsed / 20000),
            );
          })();
      setValue(Math.round(current.current));
      if (current.current >= 100) callbacks.current.onComplete();
      else frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [progress, leaving, error]);
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => callbacks.current.onExited(), 1000);
    return () => clearTimeout(timer);
  }, [leaving]);
  return (
    <div
      className={`startup-loading ${leaving ? "is-leaving" : ""} ${error ? "has-error" : ""}`}
      aria-label={error ?? label("loading")}
      role={error ? "alert" : "progressbar"}
      aria-valuemin={error ? undefined : 0}
      aria-valuemax={error ? undefined : 100}
      aria-valuenow={error ? undefined : value}
    >
      {!error && (
        <div className="startup-meter">
          <div className="startup-labels">
            <span>{label("loading")}</span>
            <span className={value >= 100 ? "startup-value-blink" : undefined}>
              {value}
            </span>
          </div>
          <div className="startup-track">
            <span style={{ transform: `scaleX(${value / 100})` }} />
          </div>
        </div>
      )}
      {error && (
        <div className="startup-error">
          <Artwork
            base={assetsUrl}
            name={channelAssets.ui.initialError}
            className="startup-error-art"
          />
          <StrokeText
            className="startup-error-message"
            text={error}
            fontSize={34}
            fillColor="#fff"
            borderWidth={1}
            borderColor="#000"
            letterSpacing={2}
            lineHeightRatio={1.6}
            padding={2}
          />
        </div>
      )}
    </div>
  );
}

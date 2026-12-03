import { createPortal } from "react-dom";
import { useChannel } from "../../context/ChannelContext.tsx";

// Gray translucent capsule notice matching the official toast: fixed below the
// channel header, non-interactive, plays a two-second enter-hold-exit cycle.
export function NoticeToast({
  text,
  onDone,
}: {
  text: string;
  onDone?: () => void;
}) {
  const { portalTarget } = useChannel();
  if (!portalTarget) return null;
  return createPortal(
    <div className="notice-toast">
      <div
        className="notice-toast-capsule"
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) onDone?.();
        }}
      >
        <span className="notice-toast-text">{text}</span>
      </div>
    </div>,
    portalTarget,
  );
}

import { createContext, useContext, useMemo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { formatText } from "@ricc-replica/channel-protocol";
import type { ChannelText, TextKey, TextValues } from "@ricc-replica/channel-protocol";

const ChannelContext = createContext<{
  label: (key: TextKey, values?: TextValues) => string;
  portalTarget: HTMLElement | null;
} | null>(null);

export function ChannelProvider({
  children,
  text,
  style,
  className = "",
}: {
  children: ReactNode;
  text: ChannelText;
  style?: CSSProperties;
  className?: string;
}) {
  const [portalTarget, setPortalTarget] = useState<HTMLDivElement | null>(null);
  const value = useMemo(
    () => ({
      label: (key: TextKey, values?: TextValues) => formatText(text[key], values),
      portalTarget,
    }),
    [text, portalTarget],
  );
  return (
    <ChannelContext.Provider value={value}>
      <div className={`ricc-root ${className}`} style={style}>
        {children}
        <div className="ricc-portals" ref={setPortalTarget} />
      </div>
    </ChannelContext.Provider>
  );
}

export function useChannel() {
  const context = useContext(ChannelContext);
  if (!context) throw new Error("Wrap this component in ChannelProvider.");
  return context;
}

import { useEffect, useState } from "react";

export function useChannelFonts() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let stopped = false;
    void Promise.all([
      document.fonts.load('500 16px "Noto Sans SC"'),
      document.fonts.load('700 16px "Noto Sans SC"'),
      document.fonts.load('500 16px "Source Code Pro"'),
      document.fonts.ready,
    ]).finally(() => {
      if (!stopped) setReady(true);
    });
    return () => {
      stopped = true;
    };
  }, []);
  return ready;
}

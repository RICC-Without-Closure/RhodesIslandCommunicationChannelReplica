import { useEffect, useRef, useState } from "react";
import type { BackgroundInstance } from "@ricc-replica/background-threejs";
import type { ExampleConfig } from "../../../example.config.ts";

export function Background({ config, paused, onReady }: {
  config: ExampleConfig["background"];
  paused: boolean;
  onReady: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const instance = useRef<BackgroundInstance>();
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (paused) instance.current?.pause();
    else instance.current?.resume();
  }, [paused]);
  useEffect(() => {
    if (!config || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onReady();
      return;
    }
    const controller = new AbortController();
    void import("@ricc-replica/background-threejs").then(async ({ mountBackground }) => {
      const background = await mountBackground(host.current!, config.assetsUrl,
        () => setActive(false), controller.signal);
      if (controller.signal.aborted) return background.dispose();
      instance.current = background;
      if (pausedRef.current) background.pause();
      setActive(true);
    }).catch(() => {
      if (!controller.signal.aborted) setActive(false);
    }).finally(() => {
      if (!controller.signal.aborted) onReady();
    });
    return () => {
      controller.abort();
      instance.current?.dispose();
      instance.current = undefined;
    };
  }, [config, onReady]);
  return <div className="background" aria-hidden="true" data-background-mode={active ? "webgl" : "static"}>
    {config?.fallbackImage && <img className="static-background" src={config.fallbackImage}
      style={{ visibility: active ? "hidden" : "visible" }} alt="" />}
    <div ref={host} className={`webgl-background ${active ? "ready" : ""}`} />
  </div>;
}

import { useEffect, useRef } from "react";
import { mountFluidCover } from "@ricc-replica/music-webgl";
import type { FluidOptions } from "@ricc-replica/music-webgl";

export function FluidCover({
  className = "",
  ...options
}: FluidOptions & { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const instance = useRef<ReturnType<typeof mountFluidCover>>(null);
  const latest = useRef(options);
  latest.current = options;
  useEffect(() => {
    const element = canvas.current!;
    const driver = mountFluidCover(element, latest.current);
    instance.current = driver;
    if (!driver) element.dataset.fluidFailed = "true";
    return () => {
      driver?.dispose();
      instance.current = null;
    };
  }, [options.lowPower]);
  useEffect(() => {
    instance.current?.update(options);
  });
  return (
    <canvas
      ref={canvas}
      data-content-scale={options.contentScale ?? 1}
      data-mask-radius={options.maskEnabled === false ? 0.72 : 0.48 * (options.maskScale ?? 1)}
      className={`fluid-cover ${className}`}
      aria-hidden="true"
    />
  );
}

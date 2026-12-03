import { useEffect } from "react";

export function useDesignScale() {
  useEffect(() => {
    const resize = () => {
      document
        .querySelector<HTMLElement>(".ricc-root")
        ?.style.setProperty("--ricc-unit", `${(innerWidth / 1920) * 16}px`);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });
    return () => window.removeEventListener("resize", resize);
  }, []);
}

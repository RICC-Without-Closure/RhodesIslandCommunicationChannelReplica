import { useLayoutEffect } from "react";

export function useDesignScale() {
  useLayoutEffect(() => {
    const body = document.body;
    const root = document.querySelector<HTMLElement>(".ricc-root");
    const previous = {
      width: body.style.width,
      height: body.style.height,
      top: body.style.top,
      left: body.style.left,
      rotate: body.dataset.rotate,
      fontSize: document.documentElement.style.fontSize,
      unit: root?.style.getPropertyValue("--ricc-unit") ?? "",
    };
    const mobile =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent,
      );
    let frame = 0;
    let last = 0;
    let key = "";
    const update = () => {
      const rotate = mobile && innerWidth < innerHeight;
      const width = rotate ? innerHeight + (innerHeight % 2) : innerWidth;
      const height = rotate ? innerWidth + (innerWidth % 2) : innerHeight;
      const next = `${width}:${height}:${rotate}`;
      if (next === key) return;
      key = next;
      body.dataset.rotate = rotate ? "1" : "0";
      body.style.width = `${width}px`;
      body.style.height = `${height}px`;
      body.style.top = rotate ? `${(width - height) / 2}px` : "";
      body.style.left = rotate ? `${(height - width) / 2}px` : "";
      body.style.setProperty("--ricc-layout-width", `${width}px`);
      body.style.setProperty("--ricc-layout-height", `${height}px`);
      const unit = 16 * Math.min(width / 1920, height / 1080);
      document.documentElement.style.fontSize = `${unit}px`;
      root?.style.setProperty("--ricc-unit", `${unit}px`);
    };
    const tick = (time: number) => {
      if (time - last >= 160) {
        update();
        last = time;
      }
      frame = requestAnimationFrame(tick);
    };
    update();
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      Object.assign(body.style, {
        width: previous.width,
        height: previous.height,
        top: previous.top,
        left: previous.left,
      });
      if (previous.rotate === undefined) delete body.dataset.rotate;
      else body.dataset.rotate = previous.rotate;
      document.documentElement.style.fontSize = previous.fontSize;
      if (previous.unit) root?.style.setProperty("--ricc-unit", previous.unit);
      else root?.style.removeProperty("--ricc-unit");
      body.style.removeProperty("--ricc-layout-width");
      body.style.removeProperty("--ricc-layout-height");
    };
  }, []);
}

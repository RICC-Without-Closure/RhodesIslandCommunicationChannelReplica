import { useEffect, useRef, useState } from "react";
import type { RefObject, MouseEvent as ReactMouseEvent } from "react";
import { viewportPoint } from "../viewport.ts";

export function usePullRefresh(
  root: RefObject<HTMLElement>,
  enabled: boolean,
  onRefresh: () => void,
) {
  const [distance, setDistance] = useState(0);
  const refresh = useRef(onRefresh);
  const suppressUntil = useRef(0);
  refresh.current = onRefresh;
  useEffect(() => {
    const element = root.current;
    setDistance(0);
    if (!element || !enabled) return;
    let start: { x: number; y: number } | undefined;
    let value = 0;
    const begin = (x: number, y: number) => {
      start = undefined;
      value = 0;
      if (element.scrollTop > 0) return;
      start = { x, y };
      value = 0;
    };
    const move = (x: number, y: number, event: Event) => {
      if (!start) return;
      const dy = y - start.y,
        dx = x - start.x;
      if (Math.abs(dx) > Math.max(8, Math.abs(dy))) {
        start = undefined;
        value = 0;
        element.removeAttribute("data-pull-dragging");
        setDistance(0);
        return;
      }
      value = Math.min(120, Math.max(0, dy) * 0.5);
      if (value > 4) {
        element.setAttribute("data-pull-dragging", "");
        window.getSelection()?.removeAllRanges();
        if (event.cancelable) event.preventDefault();
        suppressUntil.current = Date.now() + 500;
      }
      setDistance(value);
    };
    const end = (cancel = false) => {
      const trigger = !cancel && !!start && value >= 60;
      start = undefined;
      value = 0;
      setDistance(0);
      element.removeAttribute("data-pull-dragging");
      if (trigger) refresh.current();
    };
    const down = (event: MouseEvent) => {
      const point = viewportPoint(event);
      if (event.button === 0) begin(point.x, point.y);
    };
    const mouseMove = (event: MouseEvent) => {
      const point = viewportPoint(event);
      move(point.x, point.y, event);
    };
    const mouseUp = () => end();
    const cancel = () => end(true);
    const touchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return cancel();
      const point = viewportPoint(event.touches[0]);
      begin(point.x, point.y);
    };
    const touchMove = (event: TouchEvent) => {
      if (event.touches.length !== 1) return cancel();
      const point = viewportPoint(event.touches[0]);
      move(point.x, point.y, event);
    };
    element.addEventListener("mousedown", down);
    element.addEventListener("touchstart", touchStart, { passive: true });
    element.addEventListener("touchmove", touchMove, { passive: false });
    element.addEventListener("touchend", mouseUp);
    element.addEventListener("touchcancel", cancel);
    window.addEventListener("mousemove", mouseMove);
    window.addEventListener("mouseup", mouseUp);
    window.addEventListener("blur", cancel);
    return () => {
      element.removeAttribute("data-pull-dragging");
      element.removeEventListener("mousedown", down);
      element.removeEventListener("touchstart", touchStart);
      element.removeEventListener("touchmove", touchMove);
      element.removeEventListener("touchend", mouseUp);
      element.removeEventListener("touchcancel", cancel);
      window.removeEventListener("mousemove", mouseMove);
      window.removeEventListener("mouseup", mouseUp);
      window.removeEventListener("blur", cancel);
    };
  }, [root, enabled]);
  return {
    distance: enabled ? distance : 0,
    onClickCapture: (event: ReactMouseEvent<HTMLElement>) => {
      if (Date.now() > suppressUntil.current) return;
      event.preventDefault();
      event.stopPropagation();
    },
  };
}

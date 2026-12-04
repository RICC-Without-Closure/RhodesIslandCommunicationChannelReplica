import { useEffect, useRef, useState } from "react";
import type {
  PointerEvent as ReactPointerEvent,
  MouseEvent as ReactMouseEvent,
  RefObject,
} from "react";
import { viewportPoint } from "../viewport.ts";

export function useCarousel({
  index,
  count,
  onChange,
  root,
  wheel = false,
  enabled = true,
}: {
  index: number;
  count: number;
  onChange: (index: number) => void;
  root: RefObject<HTMLElement>;
  wheel?: boolean;
  enabled?: boolean;
}) {
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const gesture = useRef<{
    x: number;
    y: number;
    time: number;
    lastX: number;
    lastTime: number;
    velocity: number;
    owner: "pending" | "horizontal" | "vertical";
  }>();
  const suppressed = useRef(0);
  const wheelUntil = useRef(0);
  const latest = useRef({ index, count, onChange });
  latest.current = { index, count, onChange };
  useEffect(() => {
    const cancel = () => {
      if (gesture.current?.owner === "horizontal")
        suppressed.current = Date.now() + 500;
      gesture.current = undefined;
      setDragging(false);
      setOffset(0);
    };
    window.addEventListener("blur", cancel);
    if (!enabled) cancel();
    return () => window.removeEventListener("blur", cancel);
  }, [enabled]);
  const navigate = (next: number) => {
    const current = latest.current;
    current.onChange(Math.max(0, Math.min(current.count - 1, next)));
  };
  useEffect(() => {
    if (!wheel || !enabled) return;
    const element = root.current;
    const handle = (event: WheelEvent) => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        latest.current.count <= 1 ||
        (event.target as Element).closest("[data-carousel-gesture-ignore]")
      )
        return;
      const delta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.deltaY;
      if (Math.abs(delta) < 1) return;
      event.preventDefault();
      const now = Date.now();
      const blocked = now < wheelUntil.current;
      wheelUntil.current = now + 240;
      if (!blocked) {
        const { index, count, onChange } = latest.current;
        onChange(Math.max(0, Math.min(count - 1, index + Math.sign(delta))));
      }
    };
    element?.addEventListener("wheel", handle, { passive: false });
    return () => element?.removeEventListener("wheel", handle);
  }, [root, wheel, enabled]);
  const release = (event: ReactPointerEvent<HTMLElement>, cancel = false) => {
    const start = gesture.current;
    gesture.current = undefined;
    setDragging(false);
    setOffset(0);
    if (!start || start.owner !== "horizontal") return;
    suppressed.current = Date.now() + 500;
    const distance = viewportPoint(event).x - start.x;
    const width = root.current?.clientWidth ?? 0;
    const threshold = Math.min(120, Math.max(48, width * 0.2));
    if (
      !cancel &&
      (Math.abs(distance) >= threshold ||
        (Math.abs(distance) >= 12 &&
          Math.abs(start.velocity) >= 0.5 &&
          Math.sign(distance) === Math.sign(start.velocity)))
    )
      navigate(index + (distance < 0 ? 1 : -1));
  };
  return {
    offset,
    dragging,
    navigate,
    handlers: {
      onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
        if (
          !event.isPrimary ||
          !enabled ||
          event.button !== 0 ||
          count < 2 ||
          (event.target as Element).closest("[data-carousel-gesture-ignore]")
        )
          return;
        const point = viewportPoint(event);
        gesture.current = {
          x: point.x,
          y: point.y,
          time: event.timeStamp,
          lastX: point.x,
          lastTime: event.timeStamp,
          velocity: 0,
          owner: "pending",
        };
      },
      onPointerMove: (event: ReactPointerEvent<HTMLElement>) => {
        const start = gesture.current;
        if (!start || start.owner === "vertical") return;
        const point = viewportPoint(event);
        const dx = point.x - start.x,
          dy = point.y - start.y;
        if (start.owner === "pending") {
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
          start.owner =
            Math.abs(dx) > Math.abs(dy) * 1.1 ? "horizontal" : "vertical";
          if (start.owner === "vertical") return;
          event.currentTarget.setPointerCapture(event.pointerId);
        }
        start.velocity =
          0.55 * start.velocity +
          0.45 *
            Math.max(
              -3,
              Math.min(
                3,
                (point.x - start.lastX) /
                  Math.max(1, event.timeStamp - start.lastTime),
              ),
            );
        start.lastX = point.x;
        start.lastTime = event.timeStamp;
        if (event.cancelable) event.preventDefault();
        suppressed.current = Date.now() + 500;
        setDragging(true);
        setOffset(
          (index === 0 && dx > 0) || (index === count - 1 && dx < 0) ? 0 : dx,
        );
      },
      onPointerUp: (event: ReactPointerEvent<HTMLElement>) => release(event),
      onPointerCancel: (event: ReactPointerEvent<HTMLElement>) =>
        release(event, true),
      onClickCapture: (event: ReactMouseEvent<HTMLElement>) => {
        if (event.detail === 0 || Date.now() > suppressed.current) return;
        event.preventDefault();
        event.stopPropagation();
      },
    },
  };
}

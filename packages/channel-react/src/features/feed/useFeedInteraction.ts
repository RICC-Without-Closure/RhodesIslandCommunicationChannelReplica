import { useEffect, useRef } from "react";
import type { RefObject, MouseEvent as ReactMouseEvent } from "react";

export function useFeedInteraction(
  root: RefObject<HTMLElement>,
  enabled: boolean,
) {
  const suppressUntil = useRef(0);
  useEffect(() => {
    const element = root.current;
    if (!element || !enabled) return;
    let start: { x: number; y: number; id: number } | undefined;
    const down = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return;
      start = { x: event.clientX, y: event.clientY, id: event.pointerId };
    };
    const move = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.id) return;
      if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8)
        suppressUntil.current = Date.now() + 500;
    };
    const end = (event: PointerEvent) => {
      move(event);
      if (event.pointerId === start?.id) start = undefined;
    };
    const cancel = () => {
      start = undefined;
    };
    const prevent = (event: Event) => event.preventDefault();
    element.addEventListener("pointerdown", down, true);
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", end, true);
    window.addEventListener("pointercancel", end, true);
    window.addEventListener("blur", cancel);
    for (const type of ["selectstart", "dragstart", "contextmenu", "copy"])
      element.addEventListener(type, prevent);
    return () => {
      element.removeEventListener("pointerdown", down, true);
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", end, true);
      window.removeEventListener("pointercancel", end, true);
      window.removeEventListener("blur", cancel);
      for (const type of ["selectstart", "dragstart", "contextmenu", "copy"])
        element.removeEventListener(type, prevent);
    };
  }, [root, enabled]);
  return (event: ReactMouseEvent<HTMLElement>) => {
    if (event.detail === 0 || Date.now() > suppressUntil.current) return;
    event.preventDefault();
    event.stopPropagation();
  };
}

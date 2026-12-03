import { useLayoutEffect, useRef, useState } from "react";

export function useMasonry(key: string) {
  const root = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<{
    width: number;
    height: number;
    positions: { x: number; y: number }[];
  }>({ width: 0, height: 0, positions: [] });
  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const measure = () => {
      const gap =
        (parseFloat(
          getComputedStyle(element).getPropertyValue("--ricc-unit"),
        ) || 16) * 3.75;
      const width = Math.floor((element.clientWidth - gap) / 2);
      const heights = [0, 0];
      const positions = [...element.children].map((child) => {
        const column = heights[0] <= heights[1] ? 0 : 1;
        const position = { x: column * (width + gap), y: heights[column] };
        const card = child.firstElementChild;
        heights[column] +=
          (card ? parseFloat(getComputedStyle(card).height) : 0) + gap;
        return position;
      });
      setLayout((previous) => {
        const next = {
          width,
          height: Math.max(0, ...heights) - (positions.length ? gap : 0),
          positions,
        };
        return JSON.stringify(next) === JSON.stringify(previous)
          ? previous
          : next;
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const child of element.children)
      if (child.firstElementChild) observer.observe(child.firstElementChild);
    measure();
    return () => observer.disconnect();
  }, [key]);
  return { root, ...layout };
}

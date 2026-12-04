import { useEffect, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";
import { viewportRect } from "../viewport.ts";

export type EntryState = "pending" | "entering" | "fading" | "settled";

export type WaterfallEntryMotion = "full" | "fadeOnly";

export function detectWaterfallEntryMotion(): WaterfallEntryMotion {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return "fadeOnly";
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 8;
  if (cores <= 2 || memory <= 2) return "fadeOnly";
  return "full";
}

const FULL_MS = 600;
const FADE_MS = 200;
// Official initialEntryDelay: group the first screen by rows within 1 px, then delay rows by 200 ms.
const ROW_STAGGER_MS = 200;
const ROW_TOLERANCE_PX = 1;
// Official trigger: when scrolling down, a card enters after its top crosses the 75% viewport line. When scrolling up, it settles without animation.
const ENTRY_LINE = 0.75;

export function useEntryMotion(
  root: RefObject<HTMLElement | null>,
  ids: string[],
  ready: boolean,
) {
  const motion = useMemo(detectWaterfallEntryMotion, []);
  const states = useRef(new Map<string, EntryState>());
  const firstBatch = useRef<Set<string> | null>(null);
  const timers = useRef(new Map<string, number>());
  const direction = useRef<"down" | "up">("down");
  const lastScrollTop = useRef(0);
  const [, bump] = useState(0);
  const readyRef = useRef(ready);
  readyRef.current = ready;
  const idsKey = ids.join(",");

  useEffect(() => {
    if (ready && firstBatch.current === null) firstBatch.current = new Set(ids);
  }, [ready, ids]);

  useEffect(() => {
    const element = root.current;
    if (!element || !ready) return;
    const scroller = element.closest(".feed-scroll");

    const viewportHeight = () =>
      scroller instanceof HTMLElement ? scroller.clientHeight : window.innerHeight;
    const viewportTop = () =>
      scroller instanceof HTMLElement
        ? viewportRect(scroller.getBoundingClientRect()).top
        : 0;

    const finish = (id: string, delay: number) => {
      const existing = timers.current.get(id);
      if (existing) window.clearTimeout(existing);
      timers.current.set(
        id,
        window.setTimeout(() => {
          const current = states.current.get(id);
          if (current === "entering" || current === "fading") {
            states.current.set(id, "settled");
            bump((value) => value + 1);
          }
        }, delay),
      );
    };

    const promote = (id: string) => {
      const current = states.current.get(id);
      if (current && current !== "pending") return;
      const full = motion === "full" && (firstBatch.current?.has(id) ?? false);
      states.current.set(id, full ? "entering" : "fading");
      finish(id, (full ? FULL_MS : FADE_MS) + 40);
    };

    const entries = () => {
      const list: { id: string; top: number }[] = [];
      for (const child of element.children) {
        const id = child.getAttribute("data-entry-id");
        if (!id) continue;
        if (!states.current.has(id)) states.current.set(id, "pending");
        list.push({
          id,
          top: viewportRect(child.getBoundingClientRect()).top - viewportTop(),
        });
      }
      return list;
    };

    // First screen: stagger rows and start each row after 200 ms.
    const initial = entries();
    const height = viewportHeight();
    const rows = new Map<string, number>();
    let rowIndex = -1;
    let lastY: number | undefined;
    for (const item of initial
      .filter((entry) => entry.top < height)
      .sort((a, b) => a.top - b.top)) {
      if (lastY === undefined || Math.abs(item.top - lastY) > ROW_TOLERANCE_PX) {
        rowIndex += 1;
        lastY = item.top;
      }
      rows.set(item.id, rowIndex);
    }
    for (const item of initial) {
      if (item.top >= height) continue;
      const isFirst = firstBatch.current?.has(item.id) ?? false;
      if (!isFirst) {
        // Non-first items already in the viewport settle without animation.
        states.current.set(item.id, "settled");
        continue;
      }
      const delay = (rows.get(item.id) ?? 0) * ROW_STAGGER_MS;
      if (delay <= 0) {
        promote(item.id);
      } else {
        timers.current.set(
          item.id,
          window.setTimeout(() => {
            if (states.current.get(item.id) === "pending") {
              promote(item.id);
              bump((value) => value + 1);
            }
          }, delay),
        );
      }
    }
    bump((value) => value + 1);

    const scan = () => {
      const heightNow = viewportHeight();
      let changed = false;
      for (const item of entries()) {
        const state = states.current.get(item.id) ?? "pending";
        if (state === "pending") {
          if (direction.current === "up" && item.top < heightNow) {
            // Appearing while scrolling up: settle at once.
            states.current.set(item.id, "settled");
            changed = true;
          } else if (
            direction.current === "down" &&
            item.top <= ENTRY_LINE * heightNow &&
            item.top < heightNow
          ) {
            promote(item.id);
            changed = true;
          }
        } else if (state === "settled" && item.top >= heightNow) {
          // Below the viewport again: return to pending so it can enter again.
          states.current.set(item.id, "pending");
          changed = true;
        }
      }
      if (changed) bump((value) => value + 1);
    };

    const onScroll = () => {
      const top =
        scroller instanceof HTMLElement ? scroller.scrollTop : window.scrollY;
      if (top !== lastScrollTop.current) {
        direction.current = top > lastScrollTop.current ? "down" : "up";
        lastScrollTop.current = top;
      }
      scan();
    };
    lastScrollTop.current =
      scroller instanceof HTMLElement ? scroller.scrollTop : window.scrollY;
    const scrollTarget: HTMLElement | Window =
      scroller instanceof HTMLElement ? scroller : window;
    scrollTarget.addEventListener("scroll", onScroll, { passive: true });
    const resizeObserver = new ResizeObserver(scan);
    resizeObserver.observe(element);
    scan();

    return () => {
      scrollTarget.removeEventListener("scroll", onScroll);
      resizeObserver.disconnect();
      for (const timer of timers.current.values()) window.clearTimeout(timer);
      timers.current.clear();
    };
  }, [root, idsKey, motion, ready]);

  return {
    state(id: string): EntryState {
      if (!ready) return "pending";
      return states.current.get(id) ?? "pending";
    },
  };
}

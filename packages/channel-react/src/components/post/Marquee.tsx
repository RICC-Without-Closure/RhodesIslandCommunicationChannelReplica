import { useEffect, useRef, useState } from "react";

// Official marquee: a continuous WAAPI loop at 20 px/s with no pause.
// Content is copied up to 6 times. Copies are 3 units apart, and the loop distance is one copy width.
const SPEED_PX_PER_S = 20;
const MAX_COPIES = 6;
const OVERFLOW_TOLERANCE_PX = 1;

export function Marquee({
  text,
  className = "",
}: {
  text?: string;
  className?: string;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const measure = useRef<HTMLSpanElement>(null);
  const track = useRef<HTMLSpanElement>(null);
  const firstCopy = useRef<HTMLSpanElement>(null);
  const secondCopy = useRef<HTMLSpanElement>(null);
  const [overflowing, setOverflowing] = useState(false);
  const [copies, setCopies] = useState(2);

  useEffect(() => {
    const outer = box.current;
    const ruler = measure.current;
    if (!outer || !ruler) return;
    const check = () => {
      const overflow =
        ruler.getBoundingClientRect().width - outer.clientWidth >
        OVERFLOW_TOLERANCE_PX;
      setOverflowing((current) => (current === overflow ? current : overflow));
      if (overflow) {
        const copyWidth = ruler.getBoundingClientRect().width;
        if (copyWidth > 0) {
          const needed = Math.min(
            MAX_COPIES,
            Math.max(2, Math.ceil(outer.clientWidth / copyWidth) + 1),
          );
          setCopies((current) => (current === needed ? current : needed));
        }
      }
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(outer);
    observer.observe(ruler);
    return () => observer.disconnect();
  }, [text]);

  useEffect(() => {
    if (!overflowing) return;
    const strip = track.current;
    const first = firstCopy.current;
    const second = secondCopy.current;
    if (!strip || !first || !second) return;
    let animation: Animation | null = null;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = () => {
      animation?.cancel();
      animation = null;
      if (reduced.matches) return;
      const distance = second.offsetLeft - first.offsetLeft;
      if (distance <= 0) return;
      animation = strip.animate(
        [
          { transform: "translate3d(0, 0, 0)" },
          { transform: `translate3d(-${distance}px, 0, 0)` },
        ],
        {
          duration: (distance / SPEED_PX_PER_S) * 1000,
          easing: "linear",
          iterations: Infinity,
        },
      );
    };
    start();
    const observer = new ResizeObserver(start);
    observer.observe(first);
    observer.observe(second);
    const listener = () => start();
    reduced.addEventListener("change", listener);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", listener);
      animation?.cancel();
    };
  }, [overflowing, copies, text]);

  return (
    <span
      ref={box}
      className={`ricc-marquee ${overflowing ? "is-overflowing" : ""} ${className}`}
    >
      <span ref={measure} className="ricc-marquee-measure" aria-hidden="true">
        {text}
      </span>
      {overflowing ? (
        <span ref={track} className="ricc-marquee-track">
          {Array.from({ length: copies }, (_, index) => (
            <span
              key={index}
              ref={index === 0 ? firstCopy : index === 1 ? secondCopy : undefined}
              className="ricc-marquee-copy"
              aria-hidden={index > 0 || undefined}
            >
              {text}
            </span>
          ))}
        </span>
      ) : (
        <span className="ricc-marquee-content">{text}</span>
      )}
    </span>
  );
}

import { useEffect, useRef, useState } from "react";

// Official category label typewriter: 32 ms per character. It removes the old text, then types the new text.
const TICK_MS = 32;

export function useTypewriter(text: string): string {
  const [display, setDisplay] = useState(text);
  const target = useRef(text);

  useEffect(() => {
    target.current = text;
    if (text === display) return;
    let current = display;
    let typing = current.length === 0;
    const timer = window.setInterval(() => {
      const goal = target.current;
      if (!typing) {
        current = current.slice(0, -1);
        typing = current.length === 0;
      } else {
        current = goal.slice(0, current.length + 1);
      }
      setDisplay(current);
      if (typing && current === goal) window.clearInterval(timer);
    }, TICK_MS);
    return () => window.clearInterval(timer);
  }, [text]);

  return display;
}

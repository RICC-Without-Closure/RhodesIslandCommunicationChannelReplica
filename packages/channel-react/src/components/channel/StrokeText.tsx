import { useEffect, useRef, useState } from "react";

export function StrokeText({
  text,
  fontSize,
  fontFamily = "inherit",
  fontWeight = "normal",
  fillColor = "#fff",
  borderWidth = 0,
  borderColor = "#000",
  letterSpacing = 0,
  lineHeightRatio = 1.2,
  padding = 0,
  className = "",
}: {
  text: string;
  fontSize: number;
  fontFamily?: string;
  fontWeight?: string | number;
  fillColor?: string;
  borderWidth?: number;
  borderColor?: string;
  letterSpacing?: number;
  lineHeightRatio?: number;
  padding?: number;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [resizeVersion, setResizeVersion] = useState(0);

  useEffect(() => {
    const resize = () => setResizeVersion((version) => version + 1);
    window.addEventListener("resize", resize, { passive: true });
    return () => window.removeEventListener("resize", resize);
  }, []);

  useEffect(() => {
    const node = canvas.current;
    if (!node || !text) return;
    let cancelled = false;
    void (async () => {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      if (cancelled) return;
      const computed = getComputedStyle(node);
      const unit = parseFloat(computed.fontSize) || 16;
      const scale = unit / 16;
      const sizePx = fontSize * scale;
      const spacingPx = letterSpacing * scale;
      const borderPx = borderWidth * scale;
      const paddingPx = padding * scale;
      const family = fontFamily === "inherit" ? computed.fontFamily : fontFamily;
      const font = `${fontWeight} ${sizePx}px ${family}`;
      await document.fonts?.load(font, text).catch(() => undefined);
      if (cancelled) return;
      const context = node.getContext("2d");
      if (!context) return;
      context.font = font;
      const lines = text.split(/\r?\n/).map((line) => {
        const glyphs = Array.from(line).map((value) => ({
          value,
          width: context.measureText(value).width,
        }));
        const width = spacingPx === 0
          ? context.measureText(line).width
          : glyphs.reduce((sum, glyph) => sum + glyph.width, 0)
            + spacingPx * Math.max(0, glyphs.length - 1);
        return { width, glyphs };
      });
      const probe = context.measureText("国Hg");
      const ascent = probe.actualBoundingBoxAscent || sizePx * 0.8;
      const descent = probe.actualBoundingBoxDescent || sizePx * 0.2;
      const lineAdvance = Math.max(ascent + descent, sizePx * lineHeightRatio);
      const margin = Math.max(0, paddingPx) + Math.max(0, borderPx);
      const width = Math.ceil(
        lines.reduce((widest, line) => Math.max(widest, line.width), 0) + margin * 2,
      );
      const height = Math.ceil(lines.length * lineAdvance + margin * 2);
      if (!width || !height) return;
      const ratio = Math.max(1, Math.min(4, window.devicePixelRatio || 1));
      node.width = Math.ceil(width * ratio);
      node.height = Math.ceil(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.font = font;
      context.lineCap = "round";
      context.lineJoin = "round";
      context.textAlign = "left";
      context.textBaseline = "alphabetic";
      lines.forEach((line, index) => {
        const leading = Math.max(0, lineAdvance - ascent - descent) / 2;
        const baseline = margin + index * lineAdvance + leading + ascent;
        const startX = (width - line.width) / 2;
        const draw = (drawText: (value: string, x: number) => void) => {
          if (spacingPx === 0) {
            drawText(line.glyphs.map((glyph) => glyph.value).join(""), startX);
            return;
          }
          let x = startX;
          for (const glyph of line.glyphs) {
            drawText(glyph.value, x);
            x += glyph.width + spacingPx;
          }
        };
        if (borderPx > 0) {
          context.lineWidth = borderPx * 2;
          context.strokeStyle = borderColor;
          draw((value, x) => context.strokeText(value, x, baseline));
        }
        context.fillStyle = fillColor;
        draw((value, x) => context.fillText(value, x, baseline));
      });
      if (!cancelled) {
        setSize((current) =>
          current.width === width && current.height === height
            ? current
            : { width, height }
        );
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    text,
    fontSize,
    fontFamily,
    fontWeight,
    fillColor,
    borderWidth,
    borderColor,
    letterSpacing,
    lineHeightRatio,
    padding,
    resizeVersion,
  ]);

  return (
    <>
      <canvas
        ref={canvas}
        className={className}
        style={{ width: size.width, height: size.height }}
        aria-hidden="true"
      />
      <span className="sr-only">{text}</span>
    </>
  );
}

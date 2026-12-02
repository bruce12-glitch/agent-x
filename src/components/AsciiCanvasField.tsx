import { useEffect, useRef } from "react";
import { computeAsciiWaveIntensity } from "../utils/fireEngine";

interface AsciiCanvasFieldProps {
  mode: "ember" | "radial";
  className?: string;
}

const ASCII_RAMP = " .·:-=+*x#";
const COLOR_BUCKETS = 12;

// Pre-computed RGBA lookup tables eliminate per-cell string allocations every frame
const EMBER_HOT_COLORS = Array.from({ length: COLOR_BUCKETS }, (_, i) => {
  const val = 0.62 + (i / (COLOR_BUCKETS - 1)) * 0.38;
  return `rgba(250, 93, 25, ${(0.18 + val * 0.34).toFixed(3)})`;
});
const EMBER_COOL_COLORS = Array.from({ length: COLOR_BUCKETS }, (_, i) => {
  const val = 0.14 + (i / (COLOR_BUCKETS - 1)) * 0.48;
  return `rgba(190, 190, 190, ${(0.08 + val * 0.18).toFixed(3)})`;
});
const RADIAL_HOT_COLORS = Array.from({ length: COLOR_BUCKETS }, (_, i) => {
  const val = 0.62 + (i / (COLOR_BUCKETS - 1)) * 0.38;
  return `rgba(250, 93, 25, ${(0.12 + val * 0.22).toFixed(3)})`;
});
const RADIAL_COOL_COLORS = Array.from({ length: COLOR_BUCKETS }, (_, i) => {
  const val = 0.14 + (i / (COLOR_BUCKETS - 1)) * 0.48;
  return `rgba(190, 190, 190, ${(0.06 + val * 0.14).toFixed(3)})`;
});

/**
 * Firecrawl-inspired real-time Canvas 2D ASCII wave field.
 * Zero idle CPU: completely cancels requestAnimationFrame when scrolled offscreen
 * or when the browser tab is hidden, and uses pre-baked color LUTs for zero GC churn.
 */
export function AsciiCanvasField({ mode, className = "" }: AsciiCanvasFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let disposed = false;
    let rafId = 0;
    let isVisible = false;
    let width = 0;
    let height = 0;
    let lastRender = 0;

    const cellW = mode === "ember" ? 13 : 16;
    const cellH = mode === "ember" ? 15 : 17;
    const frameIntervalMs = mode === "ember" ? 42 : 52;
    const hotPalette = mode === "ember" ? EMBER_HOT_COLORS : RADIAL_HOT_COLORS;
    const coolPalette = mode === "ember" ? EMBER_COOL_COLORS : RADIAL_COOL_COLORS;
    const fontSpec = `500 ${mode === "ember" ? 10 : 9.5}px "IBM Plex Mono", ui-monospace, monospace`;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.max(1, Math.floor(rect.width));
      const nextH = Math.max(1, Math.floor(rect.height));
      if (nextW === width && nextH === height) return;
      width = nextW;
      height = nextH;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = fontSpec;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
    };

    const drawFrame = (timeSec: number) => {
      if (width <= 1 || height <= 1) return;
      ctx.clearRect(0, 0, width, height);

      const cols = Math.max(8, Math.floor(width / cellW));
      const rows = Math.max(4, Math.floor(height / cellH));
      let activeFill = "";

      for (let r = 0; r < rows; r++) {
        const y = r * cellH + cellH * 0.5;
        for (let c = 0; c < cols; c++) {
          const val = computeAsciiWaveIntensity(c, r, cols, rows, timeSec, mode);
          if (val < 0.14) continue;

          const glyphIdx = Math.min(
            ASCII_RAMP.length - 1,
            Math.max(1, Math.floor(val * ASCII_RAMP.length)),
          );
          const nextFill =
            val > 0.62
              ? hotPalette[Math.min(COLOR_BUCKETS - 1, Math.floor(((val - 0.62) / 0.38) * COLOR_BUCKETS))]
              : coolPalette[Math.min(COLOR_BUCKETS - 1, Math.floor(((val - 0.14) / 0.48) * COLOR_BUCKETS))];

          if (nextFill !== activeFill) {
            ctx.fillStyle = nextFill;
            activeFill = nextFill;
          }

          ctx.fillText(ASCII_RAMP[glyphIdx], c * cellW + cellW * 0.5, y);
        }
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const loop = (now: number) => {
      if (disposed || !isVisible || document.hidden || prefersReduced) {
        rafId = 0;
        return;
      }
      if (now - lastRender >= frameIntervalMs) {
        lastRender = now;
        drawFrame(now * 0.001);
      }
      rafId = requestAnimationFrame(loop);
    };

    const syncLoop = () => {
      if (disposed || prefersReduced) return;
      if (isVisible && !document.hidden) {
        if (!rafId) {
          lastRender = 0;
          rafId = requestAnimationFrame(loop);
        }
      } else {
        stopLoop();
      }
    };

    resize();
    drawFrame(1.4);

    const resizeObs = new ResizeObserver(() => {
      resize();
      if (prefersReduced || !isVisible) drawFrame(1.4);
    });
    resizeObs.observe(canvas);

    const visObs = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        syncLoop();
      },
      { threshold: 0.01, rootMargin: "80px 0px" },
    );
    visObs.observe(canvas);

    const onVisibilityChange = () => syncLoop();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      stopLoop();
      resizeObs.disconnect();
      visObs.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid={`ascii-field-${mode}`}
      className={`pointer-events-none absolute inset-0 h-full w-full select-none ${className}`}
    />
  );
}

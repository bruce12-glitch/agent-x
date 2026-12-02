import { useEffect, useRef } from "react";

interface DotCell {
  c: number;
  r: number;
  normX: number;
  coverage: number;
}

const WORDMARK_TEXT = "deepinference";
const WAVE_CYCLE_SECONDS = 5.2;
const WAVE_LEAD_SIGMA = 0.058;
const WAVE_TAIL_DECAY = 0.18;
const TWO_PI = Math.PI * 2;
const CREST_BUCKETS = 24;
const ALPHA_BUCKETS = 4;

// Pre-baked RGBA color LUT (CREST_BUCKETS * ALPHA_BUCKETS) eliminates per-dot string allocation
const DOT_COLOR_LUT: string[] = (() => {
  const lut: string[] = [];
  for (let ci = 0; ci < CREST_BUCKETS; ci++) {
    const crest = ci / (CREST_BUCKETS - 1);
    const rCol = Math.round(238 + 17 * crest);
    const gCol = Math.round(92 + 132 * crest);
    const bCol = Math.round(30 + 165 * crest);
    for (let ai = 0; ai < ALPHA_BUCKETS; ai++) {
      const alpha = 0.4 + (ai / (ALPHA_BUCKETS - 1)) * 0.6;
      lut.push(`rgba(${rCol},${gCol},${bCol},${alpha.toFixed(2)})`);
    }
  }
  return lut;
})();

function buildDotMatrix(text: string): {
  dots: DotCell[];
  cols: number;
  rows: number;
  centerCol: number;
  centerRow: number;
} {
  const sampleW = 1280;
  const sampleH = 260;
  const off = document.createElement("canvas");
  off.width = sampleW;
  off.height = sampleH;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    return { dots: [], cols: 1, rows: 1, centerCol: 0, centerRow: 0 };
  }

  ctx.clearRect(0, 0, sampleW, sampleH);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '600 186px "Plus Jakarta Sans", Arial, Helvetica, sans-serif';
  ctx.fillText(text, sampleW / 2, sampleH / 2 + 6);

  const img = ctx.getImageData(0, 0, sampleW, sampleH).data;
  const stepX = 7;
  const stepY = 7;
  const cols = Math.floor(sampleW / stepX);
  const rows = Math.floor(sampleH / stepY);

  const raw: { c: number; r: number; coverage: number }[] = [];
  let minC = cols;
  let maxC = 0;
  let minR = rows;
  let maxR = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let alphaSum = 0;
      let samples = 0;
      const startX = c * stepX;
      const startY = r * stepY;
      for (let dy = 1; dy < stepY; dy += 2) {
        for (let dx = 1; dx < stepX; dx += 2) {
          const px = startX + dx;
          const py = startY + dy;
          alphaSum += img[(py * sampleW + px) * 4 + 3] / 255;
          samples++;
        }
      }
      const coverage = samples > 0 ? alphaSum / samples : 0;
      if (coverage > 0.22) {
        raw.push({ c, r, coverage: Math.min(1, coverage) });
        if (c < minC) minC = c;
        if (c > maxC) maxC = c;
        if (r < minR) minR = r;
        if (r > maxR) maxR = r;
      }
    }
  }

  const spanC = Math.max(1, maxC - minC);
  const spanR = Math.max(1, maxR - minR);
  const dots: DotCell[] = raw.map((d) => ({
    c: d.c - minC,
    r: d.r - minR,
    normX: (d.c - minC) / spanC,
    coverage: d.coverage,
  }));

  return {
    dots,
    cols: spanC + 1,
    rows: spanR + 1,
    centerCol: spanC / 2,
    centerRow: spanR / 2,
  };
}

export function DotMatrixWordmark() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = stageRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let disposed = false;
    let rafId = 0;
    let matrix = buildDotMatrix(WORDMARK_TEXT);
    let pointerX = -9999;
    let pointerY = -9999;
    let lastDraw = 0;
    let cssW = 1160;
    let cssH = 190;
    let cachedRectLeft = 0;
    let cachedRectTop = 0;
    let visible = false;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const measureCanvas = () => {
      const rect = container.getBoundingClientRect();
      cachedRectLeft = rect.left;
      cachedRectTop = rect.top;
      cssW = Math.max(320, Math.round(rect.width || container.clientWidth || 1160));
      cssH = Math.max(110, Math.round(rect.height || container.clientHeight || 190));
      const pr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(cssW * pr);
      const targetH = Math.round(cssH * pr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(pr, 0, 0, pr, 0, 0);
    };

    const drawFrame = (waveHead: number) => {
      if (disposed || !ctx) return;
      ctx.clearRect(0, 0, cssW, cssH);

      const pitch = Math.min((cssW * 0.94) / matrix.cols, (cssH * 0.84) / matrix.rows);
      const baseRadius = Math.max(1.25, pitch * 0.41);
      const cx = cssW / 2;
      const cy = cssH / 2;
      const invSigma2 = 1 / (2 * WAVE_LEAD_SIGMA * WAVE_LEAD_SIGMA);
      const hasPointer = pointerX > -5000;
      let activeFill = "";

      for (let i = 0; i < matrix.dots.length; i++) {
        const d = matrix.dots[i];
        const delta = d.normX - waveHead;
        const wave =
          delta >= 0
            ? Math.exp(-(delta * delta) * invSigma2)
            : Math.exp(delta / WAVE_TAIL_DECAY);

        const x = cx + (d.c - matrix.centerCol) * pitch;
        const y = cy + (d.r - matrix.centerRow) * pitch;

        let cursorBoost = 0;
        if (hasPointer) {
          const dx = x - pointerX;
          const dy = y - pointerY;
          const distSq = dx * dx + dy * dy;
          if (distSq < 14400) {
            const t = 1 - Math.sqrt(distSq) / 120;
            cursorBoost = t * t;
          }
        }

        const crest = Math.min(1, wave * 0.85 + cursorBoost * 0.95);
        const alpha = Math.min(1, d.coverage * (0.86 + crest * 0.14));
        const ci = Math.min(CREST_BUCKETS - 1, Math.floor(crest * CREST_BUCKETS));
        const ai = Math.min(
          ALPHA_BUCKETS - 1,
          Math.max(0, Math.floor(((alpha - 0.4) / 0.6) * ALPHA_BUCKETS)),
        );
        const fill = DOT_COLOR_LUT[ci * ALPHA_BUCKETS + ai];
        if (fill !== activeFill) {
          ctx.fillStyle = fill;
          activeFill = fill;
        }

        const r = baseRadius * (0.88 + 0.12 * d.coverage) * (1 + crest * 0.14);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TWO_PI);
        ctx.fill();
      }
    };

    measureCanvas();
    drawFrame(0.45);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          if (disposed) return;
          matrix = buildDotMatrix(WORDMARK_TEXT);
          drawFrame(0.32);
        })
        .catch(() => {});
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      cachedRectLeft = rect.left;
      cachedRectTop = rect.top;
      pointerX = e.clientX - cachedRectLeft;
      pointerY = e.clientY - cachedRectTop;
    };

    const onPointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave, { passive: true });

    const ro = new ResizeObserver(() => {
      measureCanvas();
      drawFrame(0.32);
    });
    ro.observe(container);

    const startTime = performance.now();

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const loop = (now: number) => {
      if (disposed || !visible || document.hidden || prefersReducedMotion) {
        rafId = 0;
        return;
      }
      if (now - lastDraw >= 36) {
        lastDraw = now;
        const elapsed = (now - startTime) * 0.001;
        const phase = (elapsed % WAVE_CYCLE_SECONDS) / WAVE_CYCLE_SECONDS;
        const waveHead = -0.25 + phase * 1.55;
        drawFrame(waveHead);
      }
      rafId = requestAnimationFrame(loop);
    };

    const syncLoop = () => {
      if (disposed || prefersReducedMotion) return;
      if (visible && !document.hidden) {
        if (!rafId) {
          lastDraw = 0;
          rafId = requestAnimationFrame(loop);
        }
      } else {
        stopLoop();
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible) {
          measureCanvas();
          drawFrame(0.32);
        }
        syncLoop();
      },
      { threshold: 0.02, rootMargin: "80px 0px" },
    );
    io.observe(container);

    const onVisibilityChange = () => syncLoop();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      stopLoop();
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={stageRef}
      id="logo-stage"
      className="deep-inference-logo-stage"
      data-testid="dot-matrix-wordmark"
      role="img"
      aria-label="deepinference micro-dot wordmark"
    >
      <canvas ref={canvasRef} className="deep-inference-logo-canvas" />
    </div>
  );
}

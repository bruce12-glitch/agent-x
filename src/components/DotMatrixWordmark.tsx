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
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let disposed = false;
    let rafId = 0;
    let matrix = buildDotMatrix(WORDMARK_TEXT);
    let pointerX = -9999;
    let pointerY = -9999;
    let lastDraw = 0;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const drawFrame = (waveHead: number) => {
      if (disposed || !container || !canvas || !ctx) return;
      const rect = container.getBoundingClientRect();
      const cssW = Math.max(320, Math.round(rect.width || container.clientWidth || 1160));
      const cssH = Math.max(110, Math.round(rect.height || container.clientHeight || 190));
      const pr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== Math.round(cssW * pr) || canvas.height !== Math.round(cssH * pr)) {
        canvas.width = Math.round(cssW * pr);
        canvas.height = Math.round(cssH * pr);
      }

      ctx.save();
      ctx.scale(pr, pr);
      ctx.clearRect(0, 0, cssW, cssH);

      const pitch = Math.min((cssW * 0.94) / matrix.cols, (cssH * 0.82) / matrix.rows);
      const baseRadius = Math.max(1.05, pitch * 0.37);
      const cx = cssW / 2;
      const cy = cssH / 2;

      for (const d of matrix.dots) {
        const delta = d.normX - waveHead;
        const lead = Math.exp(-(delta * delta) / (2 * WAVE_LEAD_SIGMA * WAVE_LEAD_SIGMA));
        const tail = Math.exp(delta / WAVE_TAIL_DECAY);
        const wave = delta >= 0 ? lead : tail;

        const x = cx + (d.c - matrix.centerCol) * pitch;
        const y = cy + (d.r - matrix.centerRow) * pitch;

        // Interactive cursor proximity flame glow
        const dist = Math.hypot(x - pointerX, y - pointerY);
        const cursorBoost = dist < 110 ? Math.pow(1 - dist / 110, 2) : 0;

        const heatMix = Math.min(1, wave * 0.88 + cursorBoost * 0.95);
        const baseLum = 0.28 + 0.34 * (1 - d.normX * 0.35);

        // Blend dark graphite -> crisp off-white -> Firecrawl flame orange (#FA5D19)
        const rCol = Math.round(baseLum * 210 * (1 - heatMix) + 250 * heatMix);
        const gCol = Math.round(baseLum * 210 * (1 - heatMix) + 93 * heatMix);
        const bCol = Math.round(baseLum * 210 * (1 - heatMix) + 25 * heatMix);
        const alpha = Math.min(1, d.coverage * (0.65 + heatMix * 0.35));

        const r = baseRadius * (0.82 + 0.18 * d.coverage) * (1 + heatMix * 0.22);

        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    drawFrame(0.32);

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
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
    };

    const onPointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };

    container.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave, { passive: true });

    const ro = new ResizeObserver(() => drawFrame(0.32));
    ro.observe(container);

    const startTime = performance.now();
    let visible = false;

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

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible) {
          drawFrame(0.32);
          if (!prefersReducedMotion && !rafId) {
            rafId = requestAnimationFrame(loop);
          }
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 },
    );
    io.observe(container);

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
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

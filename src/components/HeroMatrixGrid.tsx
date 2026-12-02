import { memo, useEffect, useMemo, useRef, useState } from "react";
import { resolveHeroMatrixTile, type HeroGlyphVariant } from "../utils/fireEngine";

const TILE_COLS = 13;
const TILE_ROWS = 5;

const ArchitecturalTileGlyph = memo(function ArchitecturalTileGlyph({
  variant,
  isActive,
}: {
  variant: HeroGlyphVariant;
  isActive: boolean;
}) {
  if (variant === "mosaic") {
    return (
      <div className="grid grid-cols-3 gap-[3px] p-1.5" aria-hidden="true">
        {[1, 0.48, 0.36, 0.48, 1, 0.48, 0.36, 0.48, 0.65].map((op, i) => (
          <span
            key={i}
            className="block h-[5px] w-[5px] transition-opacity duration-300"
            style={{
              backgroundColor:
                i === 4 || (isActive && (i === 0 || i === 8))
                  ? "var(--heat-100)"
                  : "#E5E5E5",
              opacity: isActive ? Math.min(1, op + 0.2) : op,
              boxShadow: i === 4 ? "0 0 8px rgba(250, 93, 25, 0.65)" : undefined,
            }}
          />
        ))}
      </div>
    );
  }

  if (variant === "tree") {
    return (
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
        <rect
          x="10"
          y="3.5"
          width="6"
          height="5.5"
          rx="1"
          fill={isActive ? "var(--heat-100)" : "#E5E5E5"}
        />
        <path
          d="M13 9V13M13 13H6.5V16.5M13 13H19.5V16.5"
          stroke={isActive ? "var(--heat-100)" : "#737373"}
          strokeWidth="1.25"
          strokeDasharray="18"
          className="animate-circuit-flow"
        />
        <rect x="4" y="16.5" width="5" height="5" rx="1" fill="#A3A3A3" />
        <rect x="10.5" y="16.5" width="5" height="5" rx="1" fill="var(--heat-100)" fillOpacity="0.85" />
        <rect x="17" y="16.5" width="5" height="5" rx="1" fill="#E5E5E5" />
      </svg>
    );
  }

  if (variant === "crosshair") {
    return (
      <div className="relative flex h-7 w-7 items-center justify-center" aria-hidden="true">
        <span className="h-2 w-2 bg-[var(--heat-100)] shadow-[0_0_10px_rgba(250,93,25,0.6)]" />
        <span className="absolute top-0.5 left-0.5 h-1.5 w-1.5 border-t border-l border-[#A3A3A3]" />
        <span className="absolute top-0.5 right-0.5 h-1.5 w-1.5 border-t border-r border-[#A3A3A3]" />
        <span className="absolute bottom-0.5 left-0.5 h-1.5 w-1.5 border-b border-l border-[#A3A3A3]" />
        <span className="absolute right-0.5 bottom-0.5 h-1.5 w-1.5 border-r border-b border-[#A3A3A3]" />
      </div>
    );
  }

  if (variant === "waveform") {
    const delays = ["0ms", "180ms", "340ms", "120ms", "280ms"];
    const heights = [10, 16, 20, 14, 11];
    return (
      <div className="flex h-6 items-end gap-[3px]" aria-hidden="true">
        {heights.map((h, idx) => (
          <span
            key={idx}
            className="block w-[2.5px] rounded-full animate-waveform-bar"
            style={{
              height: `${h}px`,
              animationDelay: delays[idx],
              backgroundColor: idx === 2 || isActive ? "var(--heat-100)" : "#8A8A8A",
            }}
          />
        ))}
      </div>
    );
  }

  if (variant === "orbital") {
    return (
      <div className="relative flex h-8 w-8 items-center justify-center" aria-hidden="true">
        <span className="absolute inset-0 rounded-full border border-[#333333]" />
        <span className="absolute inset-1.5 rounded-full border border-dashed border-[#4A4A4A] animate-orbit-spin" />
        <span className="absolute inset-0 animate-orbit-spin-slow">
          <span className="absolute -top-[2px] left-1/2 h-[4.5px] w-[4.5px] -translate-x-1/2 rounded-full bg-[var(--heat-100)] shadow-[0_0_8px_var(--heat-100)]" />
        </span>
        <span className="h-[5px] w-[5px] rounded-full bg-[#E5E5E5]" />
      </div>
    );
  }

  if (variant === "brackets") {
    return (
      <div
        className="flex items-center gap-1 font-mono text-[13px] font-medium select-none"
        aria-hidden="true"
      >
        <span className="text-[#737373]">&#123;</span>
        <span className="inline-block h-3 w-[4px] bg-[var(--heat-100)] animate-caret-blink" />
        <span className="text-[#737373]">&#125;</span>
      </div>
    );
  }

  if (variant === "circuit") {
    return (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path
          d="M4 20H11L15 12H24"
          stroke="#3A3A3A"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M4 20H11L15 12H24"
          stroke="var(--heat-100)"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeDasharray="6 30"
          className="animate-circuit-flow"
        />
        <circle cx="4" cy="20" r="2" fill="#A3A3A3" />
        <circle cx="24" cy="12" r="2.2" fill="var(--heat-100)" />
        <circle cx="15" cy="12" r="1.5" fill="#525252" />
      </svg>
    );
  }

  if (variant === "diamond") {
    return (
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
        <rect
          x="7.5"
          y="7.5"
          width="11"
          height="11"
          transform="rotate(45 13 13)"
          stroke="#525252"
          strokeWidth="1.2"
        />
        <g className="animate-diamond-breathe">
          <rect
            x="9.75"
            y="9.75"
            width="6.5"
            height="6.5"
            transform="rotate(45 13 13)"
            stroke="var(--heat-100)"
            strokeWidth="1.2"
            fill="rgba(250, 93, 25, 0.14)"
          />
        </g>
        <circle cx="13" cy="13" r="1.4" fill="#FFFFFF" />
      </svg>
    );
  }

  if (variant === "layers") {
    return (
      <svg
        width="26"
        height="26"
        viewBox="0 0 26 26"
        fill="none"
        aria-hidden="true"
        className="animate-layer-float"
      >
        <path
          d="M13 5L21 9L13 13L5 9L13 5Z"
          stroke="var(--heat-100)"
          strokeWidth="1.2"
          fill="rgba(250, 93, 25, 0.14)"
        />
        <path d="M5 13L13 17L21 13" stroke="#A3A3A3" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M5 17L13 21L21 17" stroke="#525252" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (variant === "shield") {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 3.5L19 6.5V11.8C19 16.1 16 19.4 12 20.8C8 19.4 5 16.1 5 11.8V6.5L12 3.5Z"
          stroke={isActive ? "var(--heat-100)" : "#666666"}
          strokeWidth="1.25"
          fill="rgba(250, 93, 25, 0.06)"
        />
        <path
          d="M9.5 12L11.2 13.7L14.8 10.1"
          stroke="var(--heat-100)"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <span
      className="block h-[2.5px] w-[2.5px] rounded-full bg-[#363636] transition-colors duration-300"
      aria-hidden="true"
    />
  );
});

export function HeroMatrixGrid() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredCell, setHoveredCell] = useState<number | null>(null);
  const [waveTick, setWaveTick] = useState(0);
  const [ripple, setRipple] = useState<{ origin: number; radius: number } | null>(null);
  const [isInView, setIsInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let visible = true;
    let timer: number | null = null;

    const sync = () => {
      const active = visible && !document.hidden;
      setIsInView(active);
      if (prefersReduced) return;
      if (active) {
        if (timer === null) {
          timer = window.setInterval(() => {
            setWaveTick((prev) => (prev + 1) % 16);
          }, 620);
        }
      } else if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        sync();
      },
      { threshold: 0.02, rootMargin: "80px 0px" },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      if (timer !== null) window.clearInterval(timer);
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    if (!ripple) return;
    if (ripple.radius > 7) {
      setRipple(null);
      return;
    }
    const timer = window.setTimeout(() => {
      setRipple((prev) => (prev ? { ...prev, radius: prev.radius + 1 } : null));
    }, 95);
    return () => window.clearTimeout(timer);
  }, [ripple]);

  const cells = useMemo(() => {
    const total = TILE_COLS * TILE_ROWS;
    return Array.from({ length: total }, (_, idx) => {
      const row = Math.floor(idx / TILE_COLS);
      const col = idx % TILE_COLS;
      const isCenterCutout = row >= 1 && row <= 3 && col >= 3 && col <= 9;
      return { idx, row, col, isCenterCutout };
    });
  }, []);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-auto absolute inset-0 hidden [contain:layout_style_paint] lg:block ${
        isInView ? "" : "[&_*]:[animation-play-state:paused]"
      }`}
      aria-hidden="true"
      data-testid="hero-matrix-grid"
      onMouseLeave={() => setHoveredCell(null)}
    >
      {/* Traveling Luminous Grid-Line Signal Beams (GPU Compositor Only) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <span
          className="absolute top-[20%] left-0 h-[1px] w-36 bg-gradient-to-r from-transparent via-[var(--heat-100)] to-transparent animate-beam-x"
          style={{ opacity: 0.75 }}
        />
        <span
          className="absolute top-[80%] left-0 h-[1px] w-44 bg-gradient-to-r from-transparent via-[var(--heat-100)] to-transparent animate-beam-x-delayed"
          style={{ opacity: 0.6 }}
        />
        <span
          className="absolute top-0 left-[15.38%] h-32 w-[1px] bg-gradient-to-b from-transparent via-[var(--heat-100)] to-transparent animate-beam-y"
          style={{ opacity: 0.7 }}
        />
        <span
          className="absolute top-0 right-[15.38%] h-36 w-[1px] bg-gradient-to-b from-transparent via-[var(--heat-100)] to-transparent animate-beam-y-delayed"
          style={{ opacity: 0.65 }}
        />
      </div>

      {/* 13x5 Interactive Architectural Tile Grid */}
      <div className="grid h-full w-full grid-cols-[repeat(13,minmax(0,1fr))] grid-rows-5">
        {cells.map(({ idx, isCenterCutout }) => {
          if (isCenterCutout) {
            return <div key={idx} className="pointer-events-none" />;
          }

          const state = resolveHeroMatrixTile(
            idx,
            TILE_COLS,
            hoveredCell,
            waveTick,
            ripple?.origin ?? null,
            ripple?.radius ?? -1,
          );

          const isActive = state.isHovered || state.isRippleHit;

          return (
            <div
              key={idx}
              onMouseEnter={() => setHoveredCell(idx)}
              onClick={() => setRipple({ origin: idx, radius: 0 })}
              data-glyph={state.variant}
              className={`relative flex cursor-pointer items-center justify-center border-r border-b border-[#191919] transition-colors duration-300 ${
                state.isHovered
                  ? "bg-[var(--surface-raised)]"
                  : state.isRippleHit
                    ? "bg-[var(--heat-12)]"
                    : state.isFeatured
                      ? "bg-[#0F0F0F]/85 hover:bg-[var(--surface)]"
                      : state.isNeighbor || state.isWaveHit
                        ? "bg-[var(--heat-4)]"
                        : "bg-transparent"
              }`}
            >
              {/* Subtle corner micro-ticks on featured architectural tiles */}
              {(state.isFeatured || state.isHovered) && (
                <>
                  <span className="pointer-events-none absolute top-1 left-1 h-1 w-1 border-t border-l border-[#2B2B2B]" />
                  <span className="pointer-events-none absolute right-1 bottom-1 h-1 w-1 border-r border-b border-[#2B2B2B]" />
                </>
              )}
              <ArchitecturalTileGlyph variant={state.variant} isActive={isActive} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

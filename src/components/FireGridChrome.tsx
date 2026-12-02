import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { motion } from "motion/react";

/**
 * Full-screen architectural container class used across every band.
 * Spans edge-to-edge with crisp outer hairline rails (no cramped narrow column).
 */
export const FULL_BLEED_FRAME =
  "relative mx-2 sm:mx-4 lg:mx-6 border-x border-[var(--border-faint)]";

/**
 * Firecrawl 4-way curved grid intersection connector (22x21).
 */
export function GridIntersectionConnectors({
  position = "bottom",
}: {
  position?: "top" | "bottom";
}) {
  const verticalClass = position === "top" ? "-top-[10.5px]" : "-bottom-[10.5px]";
  return (
    <>
      <svg
        width="22"
        height="21"
        viewBox="0 0 22 21"
        fill="none"
        aria-hidden="true"
        className={`pointer-events-none absolute -left-[11px] z-20 hidden lg:block ${verticalClass}`}
      >
        <path
          d="M10.5 4C10.5 7.31371 7.81371 10 4.5 10H0.5V11H4.5C7.81371 11 10.5 13.6863 10.5 17V21H11.5V17C11.5 13.6863 14.1863 11 17.5 11H21.5V10H17.5C14.1863 10 11.5 7.31371 11.5 4V0H10.5V4Z"
          fill="var(--border-faint)"
        />
      </svg>
      <svg
        width="22"
        height="21"
        viewBox="0 0 22 21"
        fill="none"
        aria-hidden="true"
        className={`pointer-events-none absolute -right-[11px] z-20 hidden lg:block ${verticalClass}`}
      >
        <path
          d="M10.5 4C10.5 7.31371 7.81371 10 4.5 10H0.5V11H4.5C7.81371 11 10.5 13.6863 10.5 17V21H11.5V17C11.5 13.6863 14.1863 11 17.5 11H21.5V10H17.5C14.1863 10 11.5 7.31371 11.5 4V0H10.5V4Z"
          fill="var(--border-faint)"
        />
      </svg>
    </>
  );
}

/**
 * Subtle sweeping 1px luminous beam that glides across section hairline seams.
 */
export function SectionBeamDivider({ delaySec = 0 }: { delaySec?: number }) {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[1px] overflow-hidden"
      aria-hidden="true"
    >
      <span
        className="block h-full w-48 bg-gradient-to-r from-transparent via-[var(--heat-100)] to-transparent animate-section-beam"
        style={{ animationDelay: `${delaySec}s` }}
      />
    </div>
  );
}

/**
 * Inner curvy-rect corner fillets (11x11) rotated at all 4 corners.
 */
export function CurvyCorners() {
  const path =
    "M11 1L11 11L10 11L10 7C10 3.68629 7.31371 1 4 1L0 1L0 0L11 0L11 1Z";
  return (
    <>
      <svg
        width="11"
        height="11"
        viewBox="0 0 11 11"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 z-10"
      >
        <path d={path} fill="var(--border-faint)" />
      </svg>
      <svg
        width="11"
        height="11"
        viewBox="0 0 11 11"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 z-10 rotate-90"
      >
        <path d={path} fill="var(--border-faint)" />
      </svg>
      <svg
        width="11"
        height="11"
        viewBox="0 0 11 11"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 z-10 rotate-180"
      >
        <path d={path} fill="var(--border-faint)" />
      </svg>
      <svg
        width="11"
        height="11"
        viewBox="0 0 11 11"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-10 -rotate-90"
      >
        <path d={path} fill="var(--border-faint)" />
      </svg>
    </>
  );
}

/**
 * 52x52 circular hero star medallion with rotating precision orbital dashed ring
 * and pulsing 4-point heat-orange star.
 */
export function HeroStarMedallion({ className = "" }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[var(--background-base)] shadow-[0_0_24px_rgba(250,93,25,0.14)] ${className}`}
      aria-hidden="true"
    >
      <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
        <circle cx="26" cy="26" r="25" stroke="var(--border-muted)" />
        <circle
          cx="26"
          cy="26"
          r="20.5"
          stroke="var(--heat-40)"
          strokeWidth="0.9"
          strokeDasharray="3 5"
          className="origin-center animate-orbit-spin"
          style={{ transformOrigin: "26px 26px" }}
        />
        <g className="origin-center animate-star-pulse" style={{ transformOrigin: "26px 26px" }}>
          <path
            d="M26.5 19.5C26.5 22.8137 29.1863 25.5 32.5 25.5H36.5V26.5H32.5C29.1863 26.5 26.5 29.1863 26.5 32.5V36.5H25.5V32.5C25.5 29.1863 22.8137 26.5 19.5 26.5H15.5V25.5H19.5C22.8137 25.5 25.5 22.8137 25.5 19.5V15.5H26.5V19.5Z"
            fill="var(--heat-100)"
          />
        </g>
      </svg>
    </div>
  );
}

/**
 * Tactile cursor-reactive ember spotlight surface for cards and panels.
 * Updates CSS custom properties directly on a DOM ref inside requestAnimationFrame
 * so pointer motion triggers zero React re-renders.
 */
export function SpotlightSurface({
  children,
  className = "",
  intensity = 0.09,
}: {
  children: ReactNode;
  className?: string;
  intensity?: number;
}) {
  const glowRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function handleMove(e: MouseEvent<HTMLDivElement>) {
    const target = e.currentTarget;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current !== null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const glow = glowRef.current;
      if (!glow) return;
      const rect = target.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const x = ((clientX - rect.left) / rect.width) * 100;
      const y = ((clientY - rect.top) / rect.height) * 100;
      glow.style.setProperty("--spot-x", `${x.toFixed(2)}%`);
      glow.style.setProperty("--spot-y", `${y.toFixed(2)}%`);
      glow.style.opacity = "1";
    });
  }

  function handleLeave() {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (glowRef.current) {
      glowRef.current.style.opacity = "0";
    }
  }

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        ref={glowRef}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
        aria-hidden="true"
        style={{
          background: `radial-gradient(320px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(250, 93, 25, ${intensity}), transparent 70%)`,
        }}
      />
      {children}
    </div>
  );
}

/**
 * Scroll-triggered architectural reveal wrapper.
 */
export function RevealBlock({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Clean Firecrawl-style editorial chapter band separating major sections.
 */
export function SectionIndexBand({
  index,
  total,
  label,
}: {
  index: string;
  total: string;
  label: string;
}) {
  return (
    <div className="relative grid grid-cols-1 border-b border-[var(--border-faint)] bg-[var(--background-base)] sm:grid-cols-2">
      <div className="relative flex items-center gap-3 px-6 py-4 font-mono text-[11.5px] sm:border-r sm:border-[var(--border-faint)] sm:px-8">
        <span
          className="block h-3.5 w-[2px] bg-[var(--heat-100)]"
          aria-hidden="true"
        />
        <span className="tabular-nums">
          <span className="text-[var(--heat-100)]">{index}</span>
          <span className="text-[#525252]"> / {total}</span>
        </span>
        <span className="text-[#404040]" aria-hidden="true">
          ·
        </span>
        <span className="text-[#8E8E8E]">{label}</span>
      </div>
      <div className="hidden items-center justify-end px-8 sm:flex" aria-hidden="true">
        <span className="block h-[1px] w-16 bg-gradient-to-r from-transparent via-[var(--border-muted)] to-transparent" />
      </div>
    </div>
  );
}


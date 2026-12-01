import type { ReactNode } from "react";
import { motion } from "motion/react";

/**
 * Exact Firecrawl 4-way curved grid intersection connector (22x21).
 * Anchors seamlessly at left/right vertical rail intersections.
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
 * Exact Firecrawl inner curvy-rect corner fillets (11x11) rotated at all 4 corners.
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
 * Exact Firecrawl 47x47 circular hero star medallion with 4-point heat-orange star.
 */
export function HeroStarMedallion({ className = "" }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none flex h-[47px] w-[47px] items-center justify-center rounded-full bg-[var(--background-base)] ${className}`}
      aria-hidden="true"
    >
      <svg width="47" height="47" viewBox="0 0 47 47" fill="none">
        <circle cx="23.5" cy="23.5" r="23" stroke="var(--border-muted)" />
        <g className="origin-center animate-star-pulse" style={{ transformOrigin: "23.5px 24.5px" }}>
          <path
            d="M24 18C24 21.3137 26.6863 24 30 24H34V25H30C26.6863 25 24 27.6863 24 31V35H23V31C23 27.6863 20.3137 25 17 25H13V24H17C20.3137 24 23 21.3137 23 18V14H24V18Z"
            fill="var(--heat-100)"
          />
        </g>
      </svg>
    </div>
  );
}

/**
 * Architectural section index rail with Firecrawl curved grid intersection connectors.
 */
export function SectionIndexRail({
  index,
  total = "07",
  label,
}: {
  index: string;
  total?: string;
  label: string;
}) {
  return (
    <div className="border-b border-[var(--border-faint)]">
      <div className="relative mx-auto flex max-w-[1160px] items-center justify-between border-x border-[var(--border-faint)] px-5 py-3 font-mono text-[11px] text-[#737373] sm:px-7">
        <GridIntersectionConnectors position="top" />
        <GridIntersectionConnectors position="bottom" />
        <div className="flex items-center gap-3.5">
          <span className="h-3 w-[2px] rounded-full bg-[var(--heat-100)]" aria-hidden="true" />
          <span className="text-[var(--heat-100)] tabular-nums">
            {index} / {total}
          </span>
          <span className="text-[#8E8E8E]">{label}</span>
        </div>
        <span className="hidden text-[10px] tracking-[0.12em] text-[#4a4a4a] uppercase sm:inline">
          deepinference · spec
        </span>
      </div>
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
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

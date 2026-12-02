import { useEffect, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { computeScrollProgress } from "../utils/fireEngine";

/**
 * Subtle 2px viewport-top reading progress bar synced to document scroll depth.
 * Uses GPU-composited scaleX with zero React re-renders during scroll.
 */
export function ScrollProgressBar() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const rawProgress = useMotionValue(0);
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 260,
    damping: 34,
    restDelta: 0.001,
  });
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const syncProgress = () => {
      const next = computeScrollProgress(
        window.scrollY,
        document.documentElement.scrollHeight,
        window.innerHeight,
      );
      rawProgress.set(next);
      if (trackRef.current) {
        trackRef.current.dataset.progress = next.toFixed(4);
      }
    };

    syncProgress();
    window.addEventListener("scroll", syncProgress, { passive: true });
    window.addEventListener("resize", syncProgress, { passive: true });

    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(syncProgress)
        : null;
    ro?.observe(document.documentElement);

    return () => {
      window.removeEventListener("scroll", syncProgress);
      window.removeEventListener("resize", syncProgress);
      ro?.disconnect();
    };
  }, [rawProgress]);

  return (
    <div
      ref={trackRef}
      data-testid="scroll-progress-bar"
      data-progress="0.0000"
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] bg-transparent"
    >
      <motion.div
        data-testid="scroll-progress-fill"
        className="h-full w-full origin-left bg-[var(--heat-100)] shadow-[0_0_8px_var(--heat-40)]"
        style={{ scaleX: prefersReducedMotion ? rawProgress : smoothProgress }}
      />
    </div>
  );
}

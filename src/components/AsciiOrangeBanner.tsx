import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { GridIntersectionConnectors, SectionIndexRail } from "./FireGridChrome";

interface AsciiOrangeBannerProps {
  onBookScopeCall: () => void;
}

const ASCII_CHARS = " .,:;-=+*#%@";

export function AsciiOrangeBanner({ onBookScopeCall }: AsciiOrangeBannerProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let isVisible = true;
    let rafId: number | null = null;
    let width = 0;
    let height = 0;

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      if (Math.abs(nextW - width) < 2 && Math.abs(nextH - height) < 2) return;
      width = nextW;
      height = nextH;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(timeMs: number) {
      if (!ctx || width === 0 || height === 0) return;
      ctx.clearRect(0, 0, width, height);
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const t = timeMs * 0.0012;
      const stepX = 11;
      const stepY = 13;
      const cols = Math.ceil(width / stepX);
      const rows = Math.ceil(height / stepY);

      for (let r = 0; r < rows; r++) {
        const y = r * stepY + 6;
        const ny = r / Math.max(1, rows);
        for (let c = 0; c < cols; c++) {
          const x = c * stepX + 5;
          const nx = c / Math.max(1, cols);
          // Smooth interference wave matching the horizontal textured orange ASCII bands in the video
          const wave =
            Math.sin(nx * 14 + t + Math.sin(ny * 6)) * 0.5 +
            Math.cos(ny * 10 - t * 0.8 + nx * 5) * 0.5;
          const intensity = Math.max(0, Math.min(1, (wave + 1) * 0.5));
          // Subtle readability cutout in the middle so centered white text stays super crisp
          const dx = nx - 0.5;
          const dy = ny - 0.5;
          const centerDist = Math.sqrt(dx * dx * 1.4 + dy * dy * 2.6);
          const mask = Math.min(1, Math.max(0.18, (centerDist - 0.14) * 1.7));

          const charIndex = Math.min(
            ASCII_CHARS.length - 1,
            Math.floor(intensity * mask * ASCII_CHARS.length),
          );
          if (charIndex === 0) continue;

          ctx.fillStyle = `rgba(255, 255, 255, ${(0.08 + intensity * mask * 0.24).toFixed(3)})`;
          ctx.fillText(ASCII_CHARS[charIndex], x, y);
        }
      }
    }

    resize();
    draw(0);

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        if (isVisible && !prefersReduced && rafId === null) {
          rafId = requestAnimationFrame(loop);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(section);

    let lastRender = 0;
    function loop(now: number) {
      if (!isVisible) {
        rafId = null;
        return;
      }
      if (now - lastRender >= 50) {
        lastRender = now;
        draw(now);
      }
      rafId = requestAnimationFrame(loop);
    }

    if (!prefersReduced) {
      rafId = requestAnimationFrame(loop);
    }

    window.addEventListener("resize", resize, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", resize);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="border-b border-[var(--border-faint)] bg-[var(--background-base)]"
      aria-labelledby="ascii-banner-heading"
    >
      <SectionIndexRail index="03" label="Your cloud" />

      <div className="relative mx-auto max-w-[1160px] border-x border-[var(--border-faint)]">
        <GridIntersectionConnectors position="bottom" />
        <div className="relative overflow-hidden bg-[var(--heat-100)] px-6 py-16 text-center sm:px-10 sm:py-20">
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          />

          <div className="relative z-10 mx-auto max-w-[660px]">
            <p className="font-mono text-[12px] font-medium tracking-[0.04em] text-white/85">
              Zero vendor lock-in · Private VPC deployment
            </p>
            <h2
              id="ascii-banner-heading"
              className="mt-3 text-balance text-[clamp(2rem,4vw,3.25rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-white"
            >
              Everything runs inside your stack
            </h2>
            <p className="mx-auto mt-4 max-w-[540px] text-[15.5px] leading-[1.6] text-white/90">
              Your Git repository, your model keys, and your database checkpoints. Every answer
              traces back to a verified source.
            </p>

            <p className="mt-5 font-mono text-[12px] text-white/85">
              LangGraph · Pydantic AI · MCP · FastAPI · Postgres · pgvector · Docker
            </p>

            <div className="mt-8 flex justify-center">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={onBookScopeCall}
                className="inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-white px-5 text-[14px] font-semibold text-[#111111] transition-colors duration-150 hover:bg-[#F5F5F4]"
              >
                <span>Book a Scope Call</span>
                <ArrowRight size={15} aria-hidden="true" />
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

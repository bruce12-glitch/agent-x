import { useEffect, useRef } from "react";
import { ArrowRight, ArrowUpRight, Calendar, Github, Mail } from "lucide-react";
import { CAL_BOOKING_BASE_URL, CONTACT_EMAIL } from "../utils/workflowEngine";
import { DotMatrixWordmark } from "./DotMatrixWordmark";
import { CurvyCorners, GridIntersectionConnectors } from "./FireGridChrome";
import { DeepInferenceEmblem } from "./FireHeader";

interface FireFooterProps {
  onBookScopeCall: () => void;
}

export function FireFooter({ onBookScopeCall }: FireFooterProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const footerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const footer = footerRef.current;
    if (!canvas || !footer) return;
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
      const nw = Math.max(1, Math.round(rect.width));
      const nh = Math.max(1, Math.round(rect.height));
      if (Math.abs(nw - width) < 2 && Math.abs(nh - height) < 2) return;
      width = nw;
      height = nh;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    const glyphs = " .:-=+*#%@";

    function draw(timeMs: number) {
      if (!ctx || width === 0 || height === 0) return;
      ctx.clearRect(0, 0, width, height);
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const t = timeMs * 0.0016;
      const stepX = 11;
      const stepY = 12;
      const cols = Math.floor(width / stepX);
      const rows = Math.floor(height / stepY);

      for (let r = 0; r < rows; r++) {
        const ny = r / Math.max(1, rows);
        for (let c = 0; c < cols; c++) {
          const nx = c / Math.max(1, cols);
          const radial = Math.max(
            0,
            1 - Math.hypot((nx - 0.5) * 1.4, (ny - 0.85) * 1.35),
          );
          const flicker = Math.sin(nx * 14 + t) * 0.16 + Math.cos(ny * 9 - t * 1.3) * 0.14;
          const intensity = Math.max(0, Math.min(1, radial + flicker * radial));
          const gi = Math.floor(intensity * (glyphs.length - 1));
          if (gi <= 0) continue;

          ctx.fillStyle =
            intensity > 0.55
              ? `rgba(250, 93, 25, ${(0.45 + intensity * 0.5).toFixed(2)})`
              : `rgba(255, 255, 255, ${(0.08 + intensity * 0.25).toFixed(2)})`;
          ctx.fillText(glyphs[gi], c * stepX + 5, r * stepY + 6);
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
    observer.observe(footer);

    let last = 0;
    function loop(now: number) {
      if (!isVisible) {
        rafId = null;
        return;
      }
      if (now - last >= 55) {
        last = now;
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
    <footer ref={footerRef} className="bg-[var(--background-base)]">
      <div className="relative mx-auto max-w-[1160px] border-x border-[var(--border-faint)]">
        {/* Top Brand + 2x2 Direct Contact Grid */}
        <div className="relative grid grid-cols-1 border-b border-[var(--border-faint)] lg:grid-cols-12">
          <CurvyCorners />

          <div className="flex flex-col justify-between border-b border-[var(--border-faint)] p-6 sm:p-8 lg:col-span-6 lg:border-r lg:border-b-0">
            <div>
              <a
                href="#top"
                className="inline-flex items-center gap-2.5 text-[19px] font-semibold tracking-[-0.03em] text-white"
              >
                <DeepInferenceEmblem size={24} />
                <span>deepinference</span>
              </a>
              <p className="mt-3 max-w-[340px] text-[15px] leading-[1.55] text-[#A3A3A3]">
                Production multi-agent systems engineered to ship inside your cloud.
              </p>
            </div>

            <div className="mt-6 h-24 w-full overflow-hidden rounded-lg border border-[var(--border-faint)] bg-[var(--background-lighter)]">
              <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:col-span-6">
            <a
              href="https://github.com/bruce12-glitch/DeepInference.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between border-b border-[var(--border-faint)] p-6 text-[14px] font-medium text-[#D4D4D4] transition-colors hover:bg-[var(--background-lighter)] hover:text-white sm:border-r"
            >
              <span className="inline-flex items-center gap-2.5">
                <Github size={16} className="text-[#8E8E8E]" aria-hidden="true" />
                <span>GitHub</span>
              </span>
              <ArrowUpRight size={14} className="text-[#666666]" aria-hidden="true" />
            </a>

            <a
              href={CAL_BOOKING_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between border-b border-[var(--border-faint)] p-6 text-[14px] font-medium text-[#D4D4D4] transition-colors hover:bg-[var(--background-lighter)] hover:text-white"
            >
              <span className="inline-flex items-center gap-2.5">
                <Calendar size={16} className="text-[#8E8E8E]" aria-hidden="true" />
                <span>Cal.com (20-min call)</span>
              </span>
              <ArrowUpRight size={14} className="text-[#666666]" aria-hidden="true" />
            </a>

            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="flex items-center justify-between border-b border-[var(--border-faint)] p-6 text-[14px] font-medium text-[#D4D4D4] transition-colors hover:bg-[var(--background-lighter)] hover:text-white sm:border-r sm:border-b-0"
            >
              <span className="inline-flex items-center gap-2.5">
                <Mail size={16} className="text-[#8E8E8E]" aria-hidden="true" />
                <span>{CONTACT_EMAIL}</span>
              </span>
              <ArrowUpRight size={14} className="text-[#666666]" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={onBookScopeCall}
              className="flex cursor-pointer items-center justify-between bg-[var(--heat-8)] p-6 text-left text-[14px] font-semibold text-[var(--heat-100)] transition-colors hover:bg-[var(--heat-16)]"
            >
              <span>Book a Scope Call</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 4-Column Architectural Sitemap */}
        <nav
          className="grid grid-cols-2 border-b border-[var(--border-faint)] md:grid-cols-4"
          aria-label="Footer navigation"
        >
          <div className="border-r border-b border-[var(--border-faint)] p-6 md:border-b-0">
            <h3 className="text-[13px] font-semibold text-white">Systems</h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#8E8E8E]">
              <li>
                <a href="#use-cases" className="hover:text-white">
                  Cited Document Search
                </a>
              </li>
              <li>
                <a href="#use-cases" className="hover:text-white">
                  Web &amp; Changelog Monitor
                </a>
              </li>
              <li>
                <a href="#use-cases" className="hover:text-white">
                  Approval-Gated Router
                </a>
              </li>
              <li>
                <a href="#sdk" className="hover:text-white">
                  MCP Tool Servers
                </a>
              </li>
            </ul>
          </div>

          <div className="border-b border-[var(--border-faint)] p-6 md:border-r md:border-b-0">
            <h3 className="text-[13px] font-semibold text-white">Engineering</h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#8E8E8E]">
              <li>
                <a href="#sdk" className="hover:text-white">
                  Python &amp; TypeScript SDK
                </a>
              </li>
              <li>
                <a href="#benchmarks" className="hover:text-white">
                  Retrieval Benchmarks
                </a>
              </li>
              <li>
                <a href="#benchmarks" className="hover:text-white">
                  Token Efficiency
                </a>
              </li>
              <li>
                <a href="#reliability" className="hover:text-white">
                  Postgres Checkpoints
                </a>
              </li>
            </ul>
          </div>

          <div className="border-r border-[var(--border-faint)] p-6">
            <h3 className="text-[13px] font-semibold text-white">Tiers</h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#8E8E8E]">
              <li>
                <a href="#pricing" className="hover:text-white">
                  Tier 1 · Agentic RAG Core
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-white">
                  Tier 2 · Copilot + Approvals
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-white">
                  Tier 3 · Multi-Agent System
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-white">
                  Common Questions
                </a>
              </li>
            </ul>
          </div>

          <div className="p-6">
            <h3 className="text-[13px] font-semibold text-white">Direct</h3>
            <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#8E8E8E]">
              <li>
                <a
                  href="https://github.com/bruce12-glitch/DeepInference.ai"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  GitHub Repository
                </a>
              </li>
              <li>
                <a
                  href={CAL_BOOKING_BASE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  Schedule on Cal.com
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-white">
                  Email Engineering
                </a>
              </li>
            </ul>
          </div>
        </nav>

        {/* Quiet Copyright Bar */}
        <div className="relative flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-faint)] px-6 py-5 font-mono text-[12px] text-[#666666]">
          <GridIntersectionConnectors position="bottom" />
          <span>© 2026 DeepInference</span>
          <a href="#top" className="text-[#8E8E8E] transition-colors hover:text-white">
            Back to top ↑
          </a>
        </div>

        {/* VERY BOTTOM FULL-WIDTH MICRO-DOT "deepinference" WORDMARK */}
        <div className="relative overflow-hidden px-3 py-4 sm:px-6 sm:py-6">
          <CurvyCorners />
          <DotMatrixWordmark />
        </div>
      </div>
    </footer>
  );
}

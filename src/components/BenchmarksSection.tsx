import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { LIVE_ENDPOINT_LATENCIES, RETRIEVAL_BENCHMARKS } from "../data/fireContent";
import { computeTokenReduction } from "../utils/fireEngine";
import { DeepInferenceEmblem } from "./FireHeader";
import {
  CurvyCorners,
  GridIntersectionConnectors,
  RevealBlock,
  SectionIndexRail,
} from "./FireGridChrome";

export function BenchmarksSection() {
  const [tokenView, setTokenView] = useState<"pruned" | "raw">("pruned");
  const [activeRow, setActiveRow] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  const stats = computeTokenReduction(33441, 2788);

  // Cycle active endpoint highlight synced with dot-wave equalizer
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveRow((prev) => (prev + 1) % LIVE_ENDPOINT_LATENCIES.length);
    }, 1500);
    return () => window.clearInterval(timer);
  }, []);

  // Animated orange dot-matrix wave visualizer behind the latency table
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

    function draw(timeMs: number) {
      if (!ctx || width === 0 || height === 0) return;
      ctx.clearRect(0, 0, width, height);
      const t = timeMs * 0.0022;
      const stepX = 12;
      const stepY = 10;
      const cols = Math.floor(width / stepX);
      const rows = Math.floor(height / stepY);

      for (let c = 0; c < cols; c++) {
        const nx = c / Math.max(1, cols);
        const waveHeight =
          (Math.sin(nx * 10 + t) * 0.35 + Math.cos(nx * 21 - t * 1.4) * 0.25 + 0.5) * rows;
        for (let r = 0; r < rows; r++) {
          const fromBottom = rows - 1 - r;
          if (fromBottom > waveHeight) continue;
          const ratio = fromBottom / Math.max(1, rows);
          ctx.fillStyle = `rgba(250, 93, 25, ${(0.14 + ratio * 0.65).toFixed(3)})`;
          ctx.fillRect(c * stepX + 3, r * stepY + 2, 3, 3);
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
    <section
      ref={sectionRef}
      id="benchmarks"
      className="border-b border-[var(--border-faint)] bg-[var(--background-base)]"
      aria-labelledby="benchmarks-heading"
    >
      <SectionIndexRail index="04" label="Built for production" />

      <div className="relative mx-auto max-w-[1160px] border-x border-[var(--border-faint)]">
        <GridIntersectionConnectors position="bottom" />

        {/* Header */}
        <RevealBlock className="border-b border-[var(--border-faint)] px-5 py-14 text-center sm:px-8 sm:py-16">
          <h2
            id="benchmarks-heading"
            className="text-balance text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.1] font-semibold tracking-[-0.035em] text-white"
          >
            Fast, reliable, and <span className="text-[var(--heat-100)]">light on tokens</span>
          </h2>
          <p className="mx-auto mt-3.5 max-w-[560px] text-[15px] leading-[1.6] text-[#9A9A9A]">
            Hybrid retrieval, SHA-256 hash gates, and reranked chunks keep your model focused on
            verified evidence—not boilerplate HTML or noisy documents.
          </p>
        </RevealBlock>

        {/* Top 2-Column Benchmark Split */}
        <div className="relative grid grid-cols-1 border-b border-[var(--border-faint)] lg:grid-cols-2">
          <CurvyCorners />

          {/* Left: Retrieval Recall Bars with Spring Reveal */}
          <div className="flex flex-col justify-between border-b border-[var(--border-faint)] p-6 sm:p-8 lg:border-r lg:border-b-0">
            <div>
              <p className="font-mono text-[11.5px] text-[#737373]">Retrieval quality</p>
              <h3 className="mt-2 text-[19px] font-semibold tracking-[-0.02em] text-white">
                Higher recall on real contracts
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#9A9A9A]">
                Combining BM25 exact-term matching with pgvector embeddings and cross-encoder
                reranking outperforms single-index vector search on clause-heavy internal PDFs.
              </p>
            </div>

            <div className="mt-8 space-y-4">
              {RETRIEVAL_BENCHMARKS.map((item, idx) => (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className={item.highlight ? "font-medium text-white" : "text-[#8E8E8E]"}>
                      {item.name}
                    </span>
                    <span
                      className={`font-mono text-[12.5px] font-medium tabular-nums ${
                        item.highlight ? "text-[var(--heat-100)]" : "text-[#737373]"
                      }`}
                    >
                      {item.score}%
                    </span>
                  </div>
                  <div className="h-7 w-full overflow-hidden rounded-md border border-[var(--border-faint)] bg-[var(--background-lighter)] p-1">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${item.score}%` }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{
                        duration: 0.7,
                        delay: idx * 0.08,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className={`h-full rounded-sm ${
                        item.highlight ? "bg-[var(--heat-100)]" : "bg-[#2a2a2a]"
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Endpoint Latency Table + Animated Orange Dot-Wave Equalizer */}
          <div className="flex flex-col justify-between p-6 sm:p-8">
            <div>
              <p className="font-mono text-[11.5px] text-[#737373]">Predictable latency</p>
              <h3 className="mt-2 text-[19px] font-semibold tracking-[-0.02em] text-white">
                Sub-second retrieval and verification
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#9A9A9A]">
                Strict per-step timeouts and bounded graph loops keep interactive copilots fast and
                prevent runaway token loops.
              </p>
            </div>

            <div className="relative mt-7 overflow-hidden rounded-xl border border-[var(--border-faint)] bg-[var(--background-base)]">
              <table className="relative z-10 w-full text-left font-mono text-[12px] tabular-nums">
                <thead>
                  <tr className="border-b border-[var(--border-faint)] text-[#737373]">
                    <th className="px-4 py-2.5 font-medium">Endpoint</th>
                    <th className="px-4 py-2.5 text-right font-medium">Retrieve</th>
                    <th className="px-4 py-2.5 text-right font-medium">Verify</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1a1a1a]">
                  {LIVE_ENDPOINT_LATENCIES.map((row, idx) => {
                    const isActive = idx === activeRow;
                    return (
                      <tr
                        key={row.route}
                        className={`transition-colors duration-300 ${
                          isActive ? "bg-[var(--heat-8)] text-white" : "text-[#D4D4D4]"
                        }`}
                      >
                        <td className="px-4 py-2.5 text-white">{row.route}</td>
                        <td className="px-4 py-2.5 text-right text-[var(--heat-100)]">
                          {row.retrieveMs}
                        </td>
                        <td className="px-4 py-2.5 text-right text-[#A3A3A3]">{row.verifyMs}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Dot-matrix Equalizer Wave Stage with centered Emblem */}
              <div className="relative h-24 border-t border-[var(--border-faint)] bg-[#070707]">
                <canvas ref={canvasRef} className="h-full w-full" aria-hidden="true" />
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <motion.div
                    animate={{ scale: [1, 1.06, 1] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-muted)] bg-[var(--background-base)] shadow-[0_0_24px_rgba(250,93,25,0.28)]"
                  >
                    <DeepInferenceEmblem size={26} />
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Full-Width Token Efficiency Pruner */}
        <div className="grid grid-cols-1 items-center gap-8 p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-[11.5px] text-[#737373]">Token efficiency</p>
            <h3 className="mt-2 text-[20px] font-semibold tracking-[-0.02em] text-white">
              Only the evidence that matters
            </h3>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-[#9A9A9A]">
              No navigation chrome, boilerplate headers, or unchanged pages. Reranked spans and
              SHA-256 diff gates cut model input tokens by{" "}
              <span className="font-mono font-medium text-[var(--heat-100)] tabular-nums">
                {stats.reductionPct}%
              </span>{" "}
              before inference even starts.
            </p>

            <div
              className="mt-5 inline-flex items-center gap-1 rounded-lg border border-[var(--border-faint)] bg-[var(--background-lighter)] p-1"
              role="tablist"
              aria-label="Token payload view"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tokenView === "pruned"}
                onClick={() => setTokenView("pruned")}
                className={`relative cursor-pointer rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors ${
                  tokenView === "pruned" ? "text-white" : "text-[#8E8E8E] hover:text-white"
                }`}
              >
                {tokenView === "pruned" && (
                  <motion.span
                    layoutId="token-tab-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-[var(--heat-100)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">
                  Pruned chunks ({stats.prunedSafe.toLocaleString()})
                </span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tokenView === "raw"}
                onClick={() => setTokenView("raw")}
                className={`relative cursor-pointer rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors ${
                  tokenView === "raw" ? "text-white" : "text-[#8E8E8E] hover:text-white"
                }`}
              >
                {tokenView === "raw" && (
                  <motion.span
                    layoutId="token-tab-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-[var(--surface-raised)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">
                  Raw document ({stats.rawSafe.toLocaleString()})
                </span>
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-faint)] bg-[var(--background-lighter)] p-5 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-[var(--border-faint)] pb-3 font-mono text-[12px] tabular-nums">
              <span className="text-[#8E8E8E]">MSA_2026.pdf · Context Window</span>
              <span className={tokenView === "pruned" ? "text-[var(--heat-100)]" : "text-[#D4D4D4]"}>
                {tokenView === "pruned"
                  ? `${stats.prunedSafe.toLocaleString()} tokens`
                  : `${stats.rawSafe.toLocaleString()} tokens`}
              </span>
            </div>

            <div className="mt-5 space-y-4 font-mono text-[11.5px]">
              {[
                { tag: "<section_11.2>", kept: true, rawW: 88, prunedW: 72 },
                { tag: "<boilerplate_headers>", kept: false, rawW: 94, prunedW: 0 },
                { tag: "<exhibit_b_notice>", kept: true, rawW: 76, prunedW: 64 },
                { tag: "<repeated_footers>", kept: false, rawW: 82, prunedW: 0 },
              ].map((row) => {
                const isDropped = tokenView === "pruned" && !row.kept;
                const widthPct = tokenView === "pruned" ? row.prunedW : row.rawW;
                return (
                  <div key={row.tag} className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className={isDropped ? "text-[#4a4a4a] line-through" : "text-[#A3A3A3]"}>
                        {row.tag}
                      </span>
                      <span className={isDropped ? "text-[#4a4a4a]" : "text-[#737373]"}>
                        {isDropped
                          ? "stripped"
                          : tokenView === "pruned"
                            ? "kept + cited"
                            : "unfiltered"}
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#181818]">
                      <motion.div
                        animate={{ width: `${widthPct}%` }}
                        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        className={`h-full rounded-full ${
                          row.kept ? "bg-[var(--heat-100)]" : "bg-[#3a3a3a]"
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

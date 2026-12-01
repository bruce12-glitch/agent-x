import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Github, Loader2, Play } from "lucide-react";
import { motion } from "motion/react";
import { HERO_PRESET_PROMPTS } from "../data/fireContent";
import {
  computeScrambleFrame,
  runAgentPromptSimulation,
  type PromptSimulationResult,
} from "../utils/fireEngine";
import {
  CurvyCorners,
  GridIntersectionConnectors,
  HeroStarMedallion,
} from "./FireGridChrome";

interface FireHeroProps {
  onBookScopeCall: () => void;
}

const TILE_COLS = 11;
const TILE_ROWS = 5;

function PixelGlyph({ variant }: { variant: "mosaic" | "tree" | "crosshair" | "dot" }) {
  if (variant === "mosaic") {
    return (
      <div className="grid grid-cols-3 gap-[3px] p-1.5" aria-hidden="true">
        {[1, 0.45, 0.35, 0.45, 0.85, 0.45, 0.35, 0.45, 0.6].map((op, i) => (
          <span
            key={i}
            className="block h-[5px] w-[5px] transition-colors duration-300"
            style={{
              backgroundColor: i === 4 ? "var(--heat-100)" : "#E5E5E5",
              opacity: op,
            }}
          />
        ))}
      </div>
    );
  }
  if (variant === "tree") {
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="9" y="5" width="6" height="6" fill="#D4D4D4" />
        <path d="M9 11L6 14M15 11L18 14" stroke="#A3A3A3" strokeWidth="1.5" />
        <rect x="4" y="14" width="16" height="5" fill="#F5F5F5" />
      </svg>
    );
  }
  if (variant === "crosshair") {
    return (
      <div className="relative flex h-6 w-6 items-center justify-center" aria-hidden="true">
        <span className="h-2 w-2 bg-[var(--heat-100)]" />
        <span className="absolute top-0.5 left-0.5 h-1 w-1 border-t border-l border-[#A3A3A3]" />
        <span className="absolute top-0.5 right-0.5 h-1 w-1 border-t border-r border-[#A3A3A3]" />
        <span className="absolute bottom-0.5 left-0.5 h-1 w-1 border-b border-l border-[#A3A3A3]" />
        <span className="absolute right-0.5 bottom-0.5 h-1 w-1 border-r border-b border-[#A3A3A3]" />
      </div>
    );
  }
  return <span className="block h-[2.5px] w-[2.5px] rounded-full bg-[#404040]" aria-hidden="true" />;
}

export function FireHero({ onBookScopeCall }: FireHeroProps) {
  const [promptInput, setPromptInput] = useState(HERO_PRESET_PROMPTS[0].prompt);
  const [simulation, setSimulation] = useState<PromptSimulationResult>(() =>
    runAgentPromptSimulation(HERO_PRESET_PROMPTS[0].prompt),
  );
  const [isScanning, setIsScanning] = useState(false);
  const [activeWireStep, setActiveWireStep] = useState(0);
  const [displayJson, setDisplayJson] = useState(() =>
    JSON.stringify(runAgentPromptSimulation(HERO_PRESET_PROMPTS[0].prompt).jsonPayload, null, 2),
  );
  const [hoveredCell, setHoveredCell] = useState<number | null>(null);
  const [waveTick, setWaveTick] = useState(0);
  const rafRef = useRef<number | null>(null);

  // Autonomous diagonal kinetic wave across the hero dot-matrix grid
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setWaveTick((prev) => (prev + 1) % 18);
    }, 650);
    return () => window.clearInterval(timer);
  }, []);

  // Gentle sequential wireframe block highlight (Source -> Document -> Extracted -> Guardrail)
  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveWireStep((prev) => (prev + 1) % 4);
    }, 1500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  function triggerRun(nextPrompt: string) {
    const res = runAgentPromptSimulation(nextPrompt);
    setSimulation(res);
    const targetJson = JSON.stringify(res.jsonPayload, null, 2);

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setDisplayJson(targetJson);
      setIsScanning(false);
      return;
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    setIsScanning(true);
    const start = performance.now();
    const duration = 380;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      setDisplayJson(computeScrambleFrame(targetJson, progress, Math.floor(now / 28)));
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplayJson(targetJson);
        setIsScanning(false);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    triggerRun(promptInput);
  }

  const cells = useMemo(() => {
    const total = TILE_COLS * TILE_ROWS;
    return Array.from({ length: total }, (_, idx) => {
      const row = Math.floor(idx / TILE_COLS);
      const col = idx % TILE_COLS;
      const isCenterCutout = row >= 1 && row <= 3 && col >= 2 && col <= 8;
      return { idx, row, col, isCenterCutout };
    });
  }, []);

  return (
    <section
      id="top"
      className="relative border-b border-[var(--border-faint)] bg-[var(--background-base)]"
      aria-labelledby="hero-heading"
    >
      <div className="relative mx-auto max-w-[1160px] border-x border-[var(--border-faint)]">
        <GridIntersectionConnectors position="bottom" />

        {/* TOP HERO MATRIX STAGE */}
        <div className="relative overflow-hidden border-b border-[var(--border-faint)] px-5 pt-14 pb-12 sm:px-8 sm:pt-20 sm:pb-16">
          <CurvyCorners />

          {/* Interactive Dot-Matrix Pixel Tile Backdrop (Desktop) */}
          <div
            className="pointer-events-auto absolute inset-0 hidden grid-cols-11 grid-rows-5 lg:grid"
            aria-hidden="true"
            onMouseLeave={() => setHoveredCell(null)}
          >
            {cells.map(({ idx, row, col, isCenterCutout }) => {
              if (isCenterCutout) {
                return <div key={idx} className="pointer-events-none" />;
              }
              const isHovered = hoveredCell === idx;
              const isNeighbor =
                hoveredCell !== null &&
                Math.abs(Math.floor(hoveredCell / TILE_COLS) - row) +
                  Math.abs((hoveredCell % TILE_COLS) - col) ===
                  1;
              const isMosaic = idx === 8 || idx === 45;
              const isTree = idx === 33;
              const isWaveHit = (row + col) % 15 === waveTick % 15;
              const isCrosshair = idx === 22 || isWaveHit;

              let variant: "mosaic" | "tree" | "crosshair" | "dot" = "dot";
              if (isMosaic || isHovered) variant = "mosaic";
              else if (isTree) variant = "tree";
              else if (isCrosshair || isNeighbor) variant = "crosshair";

              return (
                <div
                  key={idx}
                  onMouseEnter={() => setHoveredCell(idx)}
                  className={`flex items-center justify-center border-r border-b border-[#181818] transition-colors duration-300 ${
                    isHovered
                      ? "bg-[var(--surface-raised)]"
                      : isMosaic
                        ? "bg-[var(--background-lighter)]"
                        : isNeighbor || isWaveHit
                          ? "bg-[var(--heat-4)]"
                          : "bg-transparent"
                  }`}
                >
                  <PixelGlyph variant={variant} />
                </div>
              );
            })}
          </div>

          {/* Corner Hairline Coordinate Annotations */}
          <span
            className="pointer-events-none absolute top-4 left-5 hidden font-mono text-[10px] tracking-[0.14em] text-[#454545] lg:block"
            aria-hidden="true"
          >
            [ 200 OK ]
          </span>
          <span
            className="pointer-events-none absolute top-4 right-5 hidden font-mono text-[10px] tracking-[0.14em] text-[#454545] lg:block"
            aria-hidden="true"
          >
            [ RETRIEVE ]
          </span>
          <span
            className="pointer-events-none absolute bottom-4 left-5 hidden font-mono text-[10px] tracking-[0.14em] text-[#454545] lg:block"
            aria-hidden="true"
          >
            [ .JSON ]
          </span>
          <span
            className="pointer-events-none absolute right-5 bottom-4 hidden font-mono text-[10px] tracking-[0.14em] text-[#454545] lg:block"
            aria-hidden="true"
          >
            [ .MD ]
          </span>

          {/* Exact Firecrawl 47px Circular Star Orbit Anchors */}
          <HeroStarMedallion className="absolute top-[104px] left-[16.5%] z-10 hidden lg:flex" />
          <HeroStarMedallion className="absolute top-[104px] right-[16.5%] z-10 hidden lg:flex" />

          {/* CENTERED FOCAL HERO COPY */}
          <div className="relative z-10 mx-auto flex max-w-[740px] flex-col items-center pt-4 text-center">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="mb-5 rounded-md border border-[var(--border-faint)] bg-[var(--background-base)]/95 px-3 py-1 font-mono text-[12px] tracking-[0.04em] text-[#A3A3A3]"
            >
              Fixed-scope builds · Deployed inside your cloud · 100% code ownership
            </motion.p>

            <motion.h1
              id="hero-heading"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="text-balance text-[clamp(2.35rem,5.2vw,4.15rem)] leading-[1.06] font-semibold tracking-[-0.04em] text-[#FFFFFF]"
            >
              Production agents built to{" "}
              <span className="text-[var(--heat-100)]">ship</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-[560px] text-[15.5px] leading-[1.6] text-[#A3A3A3] sm:text-[16.5px]"
            >
              DeepInference engineers cited document search, approval-gated copilots, and
              multi-agent workflows with CI evals and Postgres checkpoints.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 flex flex-wrap items-center justify-center gap-3"
            >
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={onBookScopeCall}
                className="inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--heat-100)] px-5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#FF6B2B]"
              >
                <span>Book a Scope Call</span>
                <ArrowRight size={15} aria-hidden="true" />
              </motion.button>

              <motion.a
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                href="https://github.com/bruce12-glitch/DeepInference.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--border-faint)] bg-[var(--background-lighter)] px-4 text-[14px] font-medium text-[#E5E5E5] transition-colors duration-150 hover:border-[var(--border-loud)] hover:text-white"
              >
                <Github size={15} aria-hidden="true" />
                <span>Inspect GitHub</span>
              </motion.a>
            </motion.div>

            {/* SIGNATURE CRISP WHITE-FRAMED INTERACTIVE PROMPT BAR */}
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.52, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="mt-9 w-full max-w-[600px] rounded-[20px] bg-[#F4F4F5] p-[5px] shadow-[0_24px_64px_rgba(0,0,0,0.75)]"
            >
              <form
                onSubmit={handleSubmit}
                className="flex flex-col rounded-[15px] bg-[#101010] p-3.5 text-left"
              >
                <label htmlFor="hero-agent-prompt" className="sr-only">
                  Ask the agent workflow simulator
                </label>
                <input
                  id="hero-agent-prompt"
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="Ask agent to check early cancellation clauses in MSA_2026.pdf..."
                  className="w-full bg-transparent px-1.5 py-1.5 text-[14px] text-[#F5F5F4] placeholder-[#737373] focus:outline-none"
                />

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-faint)] pt-3">
                  <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Preset prompts">
                    {HERO_PRESET_PROMPTS.map((preset) => {
                      const active = promptInput === preset.prompt;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setPromptInput(preset.prompt);
                            triggerRun(preset.prompt);
                          }}
                          className={`relative cursor-pointer rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${
                            active
                              ? "text-white"
                              : "text-[#8A8A8A] hover:bg-[var(--surface)] hover:text-[#D4D4D4]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="hero-preset-pill"
                              transition={{ type: "spring", stiffness: 420, damping: 32 }}
                              className="absolute inset-0 rounded-md bg-[var(--surface-raised)]"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">{preset.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    type="submit"
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--heat-100)] px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-[#FF6B2B]"
                  >
                    <Play size={12} fill="currentColor" aria-hidden="true" />
                    <span>Run</span>
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        </div>

        {/* LIVE WIREFRAME BROWSER -> STRUCTURED JSON SPLIT STAGE */}
        <div className="bg-[var(--background-base)] p-5 sm:p-8" data-testid="hero-wireframe-stage">
          <div className="relative overflow-hidden rounded-xl border border-[var(--border-faint)] bg-[var(--background-lighter)]">
            <CurvyCorners />

            {/* Window Top Chrome */}
            <div className="flex items-center justify-between gap-2 border-b border-[var(--border-faint)] px-4 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full border border-[var(--border-muted)]" />
                  <span className="h-2.5 w-2.5 rounded-full border border-[var(--border-muted)]" />
                  <span className="h-2.5 w-2.5 rounded-full border border-[var(--border-muted)]" />
                </div>
                <span className="truncate rounded-md border border-[var(--border-faint)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-[11px] whitespace-nowrap text-[#A3A3A3]">
                  {simulation.endpoint}
                </span>
              </div>
              <span className="shrink-0 font-mono text-[11px] whitespace-nowrap text-[#737373] tabular-nums">
                {simulation.latencyMs} ms
                <span className="hidden sm:inline"> · [ .JSON ]</span>
              </span>
            </div>

            {/* Split Grid: Left Document/Page Wireframe <-> Right Structured JSON */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Wireframe Panel with continuous animated scan sweep */}
              <div className="relative overflow-hidden border-b border-[var(--border-faint)] p-5 sm:p-6 lg:col-span-6 lg:border-r lg:border-b-0">
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] bg-gradient-to-r from-transparent via-[var(--heat-100)] to-transparent shadow-[0_0_16px_var(--heat-100)] animate-scan-sweep"
                  aria-hidden="true"
                />

                {/* Wireframe Navbar Skeleton */}
                <div
                  className={`flex flex-wrap items-center justify-between gap-3 border-b pb-4 transition-colors duration-300 ${
                    activeWireStep === 0 ? "border-[var(--heat-40)]" : "border-[#1c1c1c]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-4 w-4 rounded-full border transition-colors duration-300 ${
                        activeWireStep === 0
                          ? "border-[var(--heat-100)] bg-[var(--heat-16)]"
                          : "border-[var(--border-muted)]"
                      }`}
                    />
                    <span className="font-mono text-[11px] text-[#737373]">Source</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {simulation.pageNav.map((nav) => (
                      <span
                        key={nav}
                        className="rounded border border-[var(--border-faint)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] text-[#8A8A8A]"
                      >
                        {nav}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Wireframe Structured Rows */}
                <div className="mt-6 space-y-5">
                  <div className="grid grid-cols-[96px_1fr] items-start gap-3">
                    <span className="font-mono text-[11px] text-[#737373]">Document</span>
                    <div
                      className={`rounded-md border px-3 py-2 text-[13px] font-medium text-[#E5E5E5] transition-colors duration-300 ${
                        activeWireStep === 1
                          ? "border-[var(--heat-40)] bg-[var(--heat-8)]"
                          : "border-[var(--border-faint)] bg-[var(--surface)]"
                      }`}
                    >
                      {simulation.pageTitle}
                    </div>
                  </div>

                  <div className="grid grid-cols-[96px_1fr] items-start gap-3">
                    <span className="font-mono text-[11px] text-[#737373]">Extracted</span>
                    <div
                      className={`rounded-md border px-3 py-2.5 text-[13px] leading-[1.55] text-[#A3A3A3] transition-colors duration-300 ${
                        activeWireStep === 2
                          ? "border-[var(--heat-40)] bg-[var(--heat-4)] text-[#E5E5E5]"
                          : "border-[var(--border-faint)] bg-[var(--background-base)]"
                      }`}
                    >
                      {simulation.pageSummary}
                    </div>
                  </div>

                  <div className="grid grid-cols-[96px_1fr] items-center gap-3">
                    <span className="font-mono text-[11px] text-[#737373]">Guardrail</span>
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-md border px-3 py-1 font-mono text-[11.5px] text-[var(--heat-100)] transition-colors duration-300 ${
                          activeWireStep === 3
                            ? "border-[var(--heat-100)] bg-[var(--heat-16)]"
                            : "border-[var(--heat-40)] bg-[var(--heat-8)]"
                        }`}
                      >
                        {simulation.pageAction}
                      </span>
                      <span className="font-mono text-[11px] text-[#666666]">
                        strict schema · zero retention
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Structured JSON Output Panel */}
              <div className="flex flex-col justify-between bg-[#080808] p-5 sm:p-6 lg:col-span-6">
                <pre
                  className="overflow-x-auto font-mono text-[12px] leading-[1.65] text-[#D4D4D4] tabular-nums"
                  data-testid="hero-json-output"
                >
                  <code>{displayJson}</code>
                </pre>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--border-faint)] pt-3">
                  <span className="font-mono text-[11px] text-[#666666]">
                    Pydantic schema validated
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[12px] font-medium text-[var(--heat-100)]">
                    {isScanning ? (
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 size={14} aria-hidden="true" />
                    )}
                    <span>{isScanning ? "Running trace..." : simulation.statusText}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

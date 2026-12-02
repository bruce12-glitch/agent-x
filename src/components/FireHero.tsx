import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { ArrowDown, ArrowRight, CheckCircle2, Loader2, Play } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { HERO_PRESET_PROMPTS } from "../data/fireContent";
import {
  computeScrambleFrame,
  computeTypewriterFrame,
  runAgentPromptSimulation,
  type PromptSimulationResult,
} from "../utils/fireEngine";
import { AsciiCanvasField } from "./AsciiCanvasField";
import {
  CurvyCorners,
  FULL_BLEED_FRAME,
  GridIntersectionConnectors,
  HeroStarMedallion,
  SectionBeamDivider,
} from "./FireGridChrome";
import { HeroMatrixGrid } from "./HeroMatrixGrid";
import { SyntaxHighlightedCode } from "./SyntaxHighlightedCode";

interface FireHeroProps {
  onBookScopeCall: () => void;
}

const TYPEWRITER_PHRASES = [
  "Can Acme cancel our MSA early during Year 1, and what notice applies?",
  "Watch Stripe docs changelog for breaking API defaults and alert Slack",
  "Draft refund for duplicate invoice charge #88421 and pause for sign-off",
] as const;

export function FireHero({ onBookScopeCall }: FireHeroProps) {
  const [promptInput, setPromptInput] = useState(HERO_PRESET_PROMPTS[0].prompt);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [typeTick, setTypeTick] = useState(14);
  const [simulation, setSimulation] = useState<PromptSimulationResult>(() =>
    runAgentPromptSimulation(HERO_PRESET_PROMPTS[0].prompt),
  );
  const [isScanning, setIsScanning] = useState(false);
  const [activeWireStep, setActiveWireStep] = useState(0);
  const [displayJson, setDisplayJson] = useState(() =>
    JSON.stringify(runAgentPromptSimulation(HERO_PRESET_PROMPTS[0].prompt).jsonPayload, null, 2),
  );
  const rafRef = useRef<number | null>(null);
  const spotRafRef = useRef<number | null>(null);
  const heroStageRef = useRef<HTMLDivElement>(null);
  const heroSpotRef = useRef<HTMLDivElement>(null);
  const traceStageRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroStageRef,
    offset: ["start start", "end start"],
  });
  const leftMedallionY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const rightMedallionY = useTransform(scrollYProgress, [0, 1], [0, 28]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const target = traceStageRef.current;
    let visible = true;
    let timer: number | null = null;

    const sync = () => {
      if (visible && !document.hidden) {
        if (timer === null) {
          timer = window.setInterval(() => {
            setActiveWireStep((prev) => (prev + 1) % 4);
          }, 1600);
        }
      } else if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    const io = target
      ? new IntersectionObserver(
          (entries) => {
            visible = entries[0]?.isIntersecting ?? false;
            sync();
          },
          { threshold: 0.05 },
        )
      : null;
    if (io && target) io.observe(target);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      if (timer !== null) window.clearInterval(timer);
      io?.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    if (isInputFocused || promptInput.length > 0) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const target = heroStageRef.current;
    let visible = true;
    let timer: number | null = null;

    const sync = () => {
      if (visible && !document.hidden) {
        if (timer === null) {
          timer = window.setInterval(() => {
            setTypeTick((prev) => prev + 1);
          }, 65);
        }
      } else if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    const io = target
      ? new IntersectionObserver(
          (entries) => {
            visible = entries[0]?.isIntersecting ?? false;
            sync();
          },
          { threshold: 0.05 },
        )
      : null;
    if (io && target) io.observe(target);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      if (timer !== null) window.clearInterval(timer);
      io?.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [isInputFocused, promptInput.length]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (spotRafRef.current !== null) cancelAnimationFrame(spotRafRef.current);
    };
  }, []);

  const animatedPlaceholder =
    promptInput.length === 0
      ? `Ask agent: ${computeTypewriterFrame(TYPEWRITER_PHRASES, typeTick)}`
      : "Ask about early cancellation clauses in MSA_2026.pdf...";

  function triggerRun(nextPrompt: string, scrollToTrace = false) {
    const res = runAgentPromptSimulation(nextPrompt);
    setSimulation(res);
    const targetJson = JSON.stringify(res.jsonPayload, null, 2);

    if (scrollToTrace && traceStageRef.current) {
      traceStageRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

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
    const duration = 360;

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
    triggerRun(promptInput, true);
  }

  function handleHeroPointerMove(e: MouseEvent<HTMLDivElement>) {
    const target = e.currentTarget;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (spotRafRef.current !== null) return;
    spotRafRef.current = requestAnimationFrame(() => {
      spotRafRef.current = null;
      const spot = heroSpotRef.current;
      if (!spot) return;
      const rect = target.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const x = ((clientX - rect.left) / rect.width) * 100;
      const y = ((clientY - rect.top) / rect.height) * 100;
      spot.style.setProperty("--hero-spot-x", `${x.toFixed(2)}%`);
      spot.style.setProperty("--hero-spot-y", `${y.toFixed(2)}%`);
      spot.style.opacity = "1";
    });
  }

  function handleHeroPointerLeave() {
    if (spotRafRef.current !== null) {
      cancelAnimationFrame(spotRafRef.current);
      spotRafRef.current = null;
    }
    if (heroSpotRef.current) {
      heroSpotRef.current.style.opacity = "0";
    }
  }

  return (
    <section
      id="top"
      className="relative border-b border-[var(--border-faint)] bg-[var(--background-base)]"
      aria-labelledby="hero-heading"
    >
      <div className={FULL_BLEED_FRAME}>
        <GridIntersectionConnectors position="bottom" />

        {/* FULL-SCREEN HERO MATRIX STAGE — ENTIRE HERO + PROMPT BAR ABOVE THE FOLD */}
        <div
          ref={heroStageRef}
          onMouseMove={handleHeroPointerMove}
          onMouseLeave={handleHeroPointerLeave}
          className="relative flex min-h-[calc(100svh-65px)] flex-col justify-center overflow-hidden border-b border-[var(--border-faint)] px-5 py-8 sm:px-8 lg:py-10"
        >
          <CurvyCorners />

          {/* Architectural Warm-Ember Studio Radial Halo (Subtle, On-Brand Obsidian + Flame) */}
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(56% 52% at 50% 46%, rgba(250, 93, 25, 0.12) 0%, rgba(250, 93, 25, 0.035) 45%, rgba(10, 10, 10, 0) 78%)",
            }}
          />

          {/* Interactive Cursor-Reactive Spotlight on the Architectural Grid (Zero React Re-renders) */}
          <div
            ref={heroSpotRef}
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
            aria-hidden="true"
            style={{
              background:
                "radial-gradient(400px circle at var(--hero-spot-x, 50%) var(--hero-spot-y, 45%), rgba(250, 93, 25, 0.13), transparent 68%)",
            }}
          />

          {/* Rich 10-Glyph Architectural Tile Matrix + Signal Beams + Click Ripple */}
          <HeroMatrixGrid />

          {/* Firecrawl-Signature Rising ASCII Ember Field Framing the Lower Center Console */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] mx-auto h-[42%] max-w-[820px] opacity-90"
            style={{
              maskImage:
                "radial-gradient(ellipse 75% 90% at 50% 95%, black 35%, transparent 92%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 75% 90% at 50% 95%, black 35%, transparent 92%)",
            }}
            aria-hidden="true"
          >
            <AsciiCanvasField mode="ember" />
          </div>

          {/* Flanking Orbital Star Medallions with Scroll-Linked Depth Parallax */}
          <motion.div
            style={{ y: leftMedallionY }}
            className="pointer-events-none absolute top-[19%] left-[17.5%] z-10 hidden lg:block"
          >
            <HeroStarMedallion />
          </motion.div>
          <motion.div
            style={{ y: rightMedallionY }}
            className="pointer-events-none absolute top-[19%] right-[17.5%] z-10 hidden lg:block"
          >
            <HeroStarMedallion />
          </motion.div>

          {/* CENTERED FOCAL HERO COPY */}
          <div className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[780px] flex-col items-center text-center">
            <motion.h1
              id="hero-heading"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto text-balance text-[clamp(2.35rem,4.9vw,4.3rem)] leading-[1.05] font-semibold tracking-[-0.042em] text-[#FFFFFF]"
            >
              Production multi-agent systems,{" "}
              <span className="text-[var(--heat-100)]">built to ship</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto mt-4 max-w-[590px] text-[15.5px] leading-[1.6] text-[#B3B3B3] sm:text-[17.5px]"
            >
              We engineer cited document search, approval-gated copilots, and durable background
              agents that run inside your own cloud—with 100% code ownership.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto mt-6 flex flex-wrap items-center justify-center gap-3"
            >
              <motion.button
                whileHover={{ scale: 1.025 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={onBookScopeCall}
                className="inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--heat-100)] px-5 text-[14px] font-medium text-white shadow-[0_8px_28px_rgba(250,93,25,0.28)] transition-colors duration-150 hover:bg-[#FF6B2B]"
              >
                <span>Book a Scope Call</span>
                <ArrowRight size={15} aria-hidden="true" />
              </motion.button>

              <motion.a
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                href="#work"
                className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--border-muted)] bg-[var(--background-lighter)]/90 px-4 text-[14px] font-medium text-[#E5E5E5] transition-colors duration-150 hover:border-[var(--border-loud)] hover:text-white"
              >
                <span>See worked examples</span>
                <ArrowDown size={14} className="text-[var(--heat-100)]" aria-hidden="true" />
              </motion.a>
            </motion.div>

            {/* CRISP WHITE-FRAMED INTERACTIVE PROMPT CONSOLE (100% ABOVE THE FOLD) */}
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto relative mt-7 w-full max-w-[660px] overflow-hidden rounded-[20px] bg-gradient-to-b from-[#FFFFFF] to-[#E4E4E7] p-[5px] shadow-[0_24px_70px_rgba(0,0,0,0.8),0_0_48px_rgba(250,93,25,0.16)]"
            >
              {/* Subtle flame shimmer traveling across the white frame top edge */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] overflow-hidden"
                aria-hidden="true"
              >
                <span className="block h-full w-40 bg-gradient-to-r from-transparent via-[var(--heat-100)] to-transparent animate-shimmer-line" />
              </div>

              <form
                onSubmit={handleSubmit}
                className="relative flex flex-col rounded-[15px] bg-[#0F0F0F] p-3.5 text-left"
              >
                <label htmlFor="hero-agent-prompt" className="sr-only">
                  Try a sample agent workflow prompt
                </label>
                <input
                  id="hero-agent-prompt"
                  type="text"
                  value={promptInput}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder={animatedPlaceholder}
                  className="w-full bg-transparent px-1.5 py-1.5 text-[14px] text-[#F5F5F4] placeholder-[#737373] focus:outline-none"
                />

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-faint)] pt-3">
                  <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sample prompts">
                    {HERO_PRESET_PROMPTS.map((preset) => {
                      const active = promptInput === preset.prompt;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setPromptInput(preset.prompt);
                            triggerRun(preset.prompt, false);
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

        {/* WORKED EXAMPLE TRACE: FIRECRAWL BROWSER-TAB WINDOW -> AGENT STEPS -> VERIFIED JSON */}
        <div
          ref={traceStageRef}
          className="relative bg-[var(--background-base)] p-4 sm:p-8"
          data-testid="hero-wireframe-stage"
        >
          <SectionBeamDivider delaySec={0.5} />
          <div className="relative overflow-hidden rounded-xl border border-[var(--border-faint)] bg-[var(--background-lighter)]">
            <CurvyCorners />

            {/* Firecrawl-style Browser Chrome Bar with Curved Active Tab Notch */}
            <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-faint)] bg-[#0C0C0C] px-4 py-2.5 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full border border-[var(--border-muted)] bg-[#1A1A1A]" />
                  <span className="h-2.5 w-2.5 rounded-full border border-[var(--border-muted)] bg-[#1A1A1A]" />
                  <span className="h-2.5 w-2.5 rounded-full border border-[var(--border-muted)] bg-[#1A1A1A]" />
                </div>
                <div className="relative flex items-center gap-2 rounded-t-lg border border-b-0 border-[var(--border-muted)] bg-[var(--background-lighter)] px-3 py-1 -mb-[11px] pb-[11px]">
                  <span className="h-2 w-2 rounded-full border border-[var(--heat-100)] bg-[var(--heat-20)]" aria-hidden="true" />
                  <span className="truncate font-mono text-[11px] whitespace-nowrap text-[#E5E5E5]">
                    {simulation.endpoint}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1 font-mono text-[10.5px]" aria-label="Agent execution steps">
                {["1. Source", "2. Locate", "3. Extract", "4. Verify"].map((stepLabel, idx) => {
                  const isStepActive = activeWireStep === idx;
                  return (
                    <button
                      key={stepLabel}
                      type="button"
                      onClick={() => setActiveWireStep(idx)}
                      className={`relative cursor-pointer rounded px-2 py-0.5 transition-colors ${
                        isStepActive
                          ? "text-[var(--heat-100)]"
                          : "text-[#666666] hover:text-[#B3B3B3]"
                      }`}
                    >
                      {isStepActive && (
                        <motion.span
                          layoutId="hero-trace-step"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded border border-[var(--heat-40)] bg-[var(--heat-12)]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{stepLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Document / Tool Step Breakdown */}
              <div className="relative overflow-hidden border-b border-[var(--border-faint)] p-5 sm:p-7 lg:col-span-6 lg:border-r lg:border-b-0">
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] bg-gradient-to-r from-transparent via-[var(--heat-100)] to-transparent shadow-[0_0_16px_var(--heat-100)] animate-scan-sweep"
                  aria-hidden="true"
                />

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

                <div className="mt-6 space-y-5">
                  <div className="grid grid-cols-[92px_1fr] items-start gap-3">
                    <span className="font-mono text-[11px] text-[#737373]">Document</span>
                    <div
                      className={`rounded-md border px-3 py-2 text-[13.5px] font-medium text-[#E5E5E5] transition-colors duration-300 ${
                        activeWireStep === 1
                          ? "border-[var(--heat-40)] bg-[var(--heat-8)]"
                          : "border-[var(--border-faint)] bg-[var(--surface)]"
                      }`}
                    >
                      {simulation.pageTitle}
                    </div>
                  </div>

                  <div className="grid grid-cols-[92px_1fr] items-start gap-3">
                    <span className="font-mono text-[11px] text-[#737373]">Extracted</span>
                    <div
                      className={`rounded-md border px-3 py-2.5 text-[13.5px] leading-[1.55] text-[#A3A3A3] transition-colors duration-300 ${
                        activeWireStep === 2
                          ? "border-[var(--heat-40)] bg-[var(--heat-4)] text-[#E5E5E5]"
                          : "border-[var(--border-faint)] bg-[var(--background-base)]"
                      }`}
                    >
                      {simulation.pageSummary}
                    </div>
                  </div>

                  <div className="grid grid-cols-[92px_1fr] items-center gap-3">
                    <span className="font-mono text-[11px] text-[#737373]">Check</span>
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
                      <span className="font-mono text-[11px] text-[#737373]">
                        Schema checked · runs in your cloud
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Structured Output Panel */}
              <div className="flex flex-col justify-between bg-[#080808] p-5 sm:p-7 lg:col-span-6">
                <pre
                  className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-[12.5px] leading-[1.65] text-[#D4D4D4] tabular-nums"
                  data-testid="hero-json-output"
                >
                  <SyntaxHighlightedCode code={displayJson} mode="json" />
                </pre>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--border-faint)] pt-3">
                  <span className="font-mono text-[11px] text-[#666666]">
                    Validated with Pydantic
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

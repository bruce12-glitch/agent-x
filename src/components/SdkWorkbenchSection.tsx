import { useEffect, useRef, useState } from "react";
import { Check, Code2, Copy, Play, Terminal } from "lucide-react";
import { motion, useInView } from "motion/react";
import { SDK_TABS, type SdkTabItem } from "../data/fireContent";
import { computeScrambleFrame } from "../utils/fireEngine";
import { AsciiCanvasField } from "./AsciiCanvasField";
import {
  CurvyCorners,
  FULL_BLEED_FRAME,
  GridIntersectionConnectors,
  RevealBlock,
  SectionBeamDivider,
  SectionIndexBand,
  SpotlightSurface,
} from "./FireGridChrome";
import { SyntaxHighlightedCode } from "./SyntaxHighlightedCode";

type PixelVariant = "rag" | "mcp" | "crawl";

const PIXEL_PATTERNS: Record<PixelVariant, number[]> = {
  // 3x3 micro-pixel choreography (indices 0..8)
  rag: [1, 0, 1, 0, 2, 0, 1, 0, 1],
  mcp: [2, 1, 0, 1, 2, 1, 0, 1, 2],
  crawl: [1, 1, 2, 0, 1, 1, 2, 0, 1],
};

function PixelCapabilityIcon({
  variant,
  selected,
  activeMotion,
}: {
  variant: PixelVariant;
  selected: boolean;
  activeMotion: boolean;
}) {
  const cells = PIXEL_PATTERNS[variant];
  const shouldAnimate = selected && activeMotion;
  return (
    <span
      className={`relative z-10 mb-3.5 grid h-10 w-10 grid-cols-3 gap-[3px] rounded-xl border p-2 transition-colors ${
        selected
          ? "border-[var(--heat-40)] bg-[var(--heat-12)]"
          : "border-[var(--border-faint)] bg-[var(--background-lighter)]"
      }`}
      aria-hidden="true"
    >
      {cells.map((weight, idx) => (
        <motion.span
          key={idx}
          animate={
            shouldAnimate && weight > 0
              ? {
                  opacity: weight === 2 ? [0.65, 1, 0.65] : [0.25, 0.85, 0.25],
                  scale: weight === 2 ? [0.92, 1.08, 0.92] : [0.85, 1, 0.85],
                }
              : { opacity: weight === 0 ? 0.14 : weight === 2 ? 0.85 : 0.4, scale: 1 }
          }
          transition={{
            duration: 1.8,
            delay: idx * 0.12,
            repeat: shouldAnimate ? Infinity : 0,
            ease: "easeInOut",
          }}
          className={`rounded-[2px] ${
            selected
              ? weight === 2
                ? "bg-[var(--heat-100)]"
                : weight === 1
                  ? "bg-[#FF9261]"
                  : "bg-white/20"
              : weight === 2
                ? "bg-[#D4D4D4]"
                : "bg-[#666666]"
          }`}
        />
      ))}
    </span>
  );
}

const CAPABILITY_CARDS: {
  id: SdkTabItem["id"];
  title: string;
  desc: string;
  variant: PixelVariant;
}[] = [
  {
    id: "python",
    title: "Cited RAG",
    desc: "Hybrid BM25 and pgvector search with cross-encoder reranking and page-level citation checks.",
    variant: "rag",
  },
  {
    id: "node",
    title: "MCP Tool Servers",
    desc: "Typed TypeScript and FastAPI tool servers with strict schemas, timeouts, and approval gates.",
    variant: "mcp",
  },
  {
    id: "curl",
    title: "Scheduled Crawls",
    desc: "SHA-256 hash-gated web monitors that skip unchanged pages and extract structured diffs.",
    variant: "crawl",
  },
];

export function SdkWorkbenchSection() {
  const [activeId, setActiveId] = useState<SdkTabItem["id"]>("python");
  const activeTab = SDK_TABS.find((t) => t.id === activeId) ?? SDK_TABS[0];

  const [displayCode, setDisplayCode] = useState(activeTab.code);
  const [displayJson, setDisplayJson] = useState(activeTab.jsonOutput);
  const [copied, setCopied] = useState(false);
  const [justRan, setJustRan] = useState(false);
  const rafRef = useRef<number | null>(null);
  const capStripRef = useRef<HTMLDivElement | null>(null);
  const isCapInView = useInView(capStripRef, { margin: "80px 0px" });

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function runKineticTransition(nextCode: string, nextJson: string, codeAlso = true) {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setDisplayCode(nextCode);
      setDisplayJson(nextJson);
      return;
    }

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const start = performance.now();
    const duration = 280;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const seed = Math.floor(now / 24);
      if (codeAlso) {
        setDisplayCode(computeScrambleFrame(nextCode, p, seed));
      }
      setDisplayJson(computeScrambleFrame(nextJson, p, seed + 13));
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplayCode(nextCode);
        setDisplayJson(nextJson);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }

  function selectTab(nextId: SdkTabItem["id"]) {
    if (nextId === activeId) return;
    setActiveId(nextId);
    const next = SDK_TABS.find((t) => t.id === nextId) ?? SDK_TABS[0];
    runKineticTransition(next.code, next.jsonOutput, true);
  }

  function handleRunSnippet() {
    runKineticTransition(activeTab.code, activeTab.jsonOutput, false);
    setJustRan(true);
    window.setTimeout(() => setJustRan(false), 1400);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(activeTab.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      id="code"
      className="border-b border-[var(--border-faint)] bg-[var(--background-base)]"
      aria-labelledby="sdk-heading"
    >
      <div className={FULL_BLEED_FRAME}>
        <SectionBeamDivider delaySec={2.4} />
        <GridIntersectionConnectors position="bottom" />
        <SectionIndexBand index="02" total="05" label="Production code" />

        <div className="relative overflow-hidden border-b border-[var(--border-faint)]">
          <AsciiCanvasField mode="radial" className="opacity-70" />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 68% 72% at 50% 50%, rgba(10,10,10,0.82) 0%, rgba(10,10,10,0.25) 70%, rgba(10,10,10,0.88) 100%)",
            }}
            aria-hidden="true"
          />
          <RevealBlock className="relative z-10 px-5 py-14 text-center sm:px-8 sm:py-16">
            <h2
              id="sdk-heading"
              className="text-balance text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[1.1] font-semibold tracking-[-0.035em] text-white"
            >
              Real code, <span className="text-[var(--heat-100)]">in your repository</span>
            </h2>
            <p className="mx-auto mt-3.5 max-w-[580px] text-[15px] leading-[1.6] text-[#9A9A9A]">
              Every agent ships as typed Python or TypeScript your engineers can read, test in CI,
              and run on your own model keys.
            </p>
          </RevealBlock>
        </div>

        {/* 3-Column Capability Selector Strip */}
        <div
          ref={capStripRef}
          className="grid grid-cols-1 border-b border-[var(--border-faint)] md:grid-cols-3"
        >
          {CAPABILITY_CARDS.map((card, index) => {
            const selected = activeId === card.id;
            return (
              <SpotlightSurface
                key={card.id}
                className="border-b border-[var(--border-faint)] last:border-b-0 md:border-r md:border-b-0 md:last:border-r-0"
              >
                <button
                  type="button"
                  onClick={() => selectTab(card.id)}
                  className="relative flex h-full w-full cursor-pointer flex-col items-center px-6 py-8 text-center transition-colors duration-150 hover:bg-[var(--background-lighter)]/40"
                >
                  {selected && (
                    <>
                      <motion.div
                        layoutId="sdk-cap-bg"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="pointer-events-none absolute inset-2 rounded-2xl border border-[var(--border-muted)] bg-[var(--surface)] shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
                        aria-hidden="true"
                      />
                      <motion.div
                        layoutId="sdk-cap-beam"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="pointer-events-none absolute inset-x-6 top-2 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[var(--heat-100)] to-transparent"
                        aria-hidden="true"
                      />
                    </>
                  )}
                  <PixelCapabilityIcon
                    variant={card.variant}
                    selected={selected}
                    activeMotion={isCapInView}
                  />
                  <h3 className="relative z-10 text-[15.5px] font-semibold text-white">
                    {card.title}
                  </h3>
                  <p className="relative z-10 mt-2 max-w-[320px] text-[13.5px] leading-[1.55] text-[#8E8E8E]">
                    {card.desc}
                  </p>
                  <span
                    className={`relative z-10 mt-3 font-mono text-[11.5px] ${
                      selected ? "text-[var(--heat-100)]" : "text-[#666666]"
                    }`}
                  >
                    {index === 0 ? "View Python" : index === 1 ? "View TypeScript" : "View cURL"}
                  </span>
                </button>
              </SpotlightSurface>
            );
          })}
        </div>

        {/* Full-Width Multi-Language Code Workbench */}
        <div className="relative bg-[#090909]">
          <CurvyCorners />

          {/* Tactile Window Header Chrome */}
          <div className="flex items-center justify-between border-b border-[var(--border-faint)] bg-[#0C0C0C] px-4 py-2 sm:px-7">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full border border-[var(--border-muted)] bg-[#1A1A1A]" />
              <span className="h-2.5 w-2.5 rounded-full border border-[var(--border-muted)] bg-[#1A1A1A]" />
              <span className="h-2.5 w-2.5 rounded-full border border-[var(--border-muted)] bg-[#1A1A1A]" />
            </div>
            <span className="font-mono text-[11px] text-[#666666]">
              deepinference · {activeTab.filename}
            </span>
            <span className="font-mono text-[10.5px] text-[var(--heat-100)]">VPC ready</span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-faint)] px-4 py-2.5 sm:px-7">
            <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="Code examples">
              {SDK_TABS.map((tab) => {
                const isActive = tab.id === activeId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => selectTab(tab.id)}
                    className={`relative inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors ${
                      isActive ? "text-white" : "text-[#8E8E8E] hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="sdk-lang-pill"
                        transition={{ type: "spring", stiffness: 440, damping: 32 }}
                        className="absolute inset-0 rounded-lg border border-[var(--border-muted)] bg-[var(--surface)]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-2">
                      {tab.id === "cli" ? (
                        <Terminal
                          size={13}
                          className={isActive ? "text-[var(--heat-100)]" : ""}
                          aria-hidden="true"
                        />
                      ) : (
                        <Code2
                          size={13}
                          className={isActive ? "text-[var(--heat-100)]" : ""}
                          aria-hidden="true"
                        />
                      )}
                      <span>{tab.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={handleRunSnippet}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--heat-40)] bg-[var(--heat-12)] px-3 text-[12.5px] font-medium whitespace-nowrap text-[var(--heat-100)] transition-colors hover:bg-[var(--heat-20)]"
              >
                {justRan ? (
                  <>
                    <Check size={13} aria-hidden="true" />
                    <span>Executed</span>
                  </>
                ) : (
                  <>
                    <Play size={12} fill="currentColor" aria-hidden="true" />
                    <span>Run snippet</span>
                  </>
                )}
              </motion.button>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-faint)] bg-[var(--background-lighter)] px-3 text-[12.5px] font-medium whitespace-nowrap text-[#D4D4D4] transition-colors hover:border-[var(--border-loud)] hover:text-white"
              >
                {copied ? (
                  <>
                    <Check size={13} className="text-[var(--heat-100)]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} aria-hidden="true" />
                    <span>Copy code</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="border-b border-[var(--border-faint)] p-5 sm:p-7 lg:col-span-7 lg:border-r lg:border-b-0">
              <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-[#666666]">
                <span>{activeTab.filename}</span>
                <span>{activeTab.label}</span>
              </div>
              <pre
                className="overflow-x-auto font-mono text-[12.5px] leading-[1.7] text-[#E5E5E5]"
                data-testid="sdk-code-block"
              >
                <SyntaxHighlightedCode code={displayCode} mode="code" showLineNumbers />
              </pre>
            </div>

            <div className="relative overflow-hidden bg-[#070707] p-5 sm:p-7 lg:col-span-5">
              {justRan && (
                <motion.div
                  key="sdk-run-sweep"
                  initial={{ y: -20, opacity: 0.9 }}
                  animate={{ y: 260, opacity: 0 }}
                  transition={{ duration: 0.65, ease: "easeOut" }}
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] bg-gradient-to-r from-transparent via-[var(--heat-100)] to-transparent shadow-[0_0_16px_var(--heat-100)]"
                  aria-hidden="true"
                />
              )}
              <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-[#666666]">
                <span>Verified output</span>
                <span className="text-[var(--heat-100)]">JSON</span>
              </div>
              <pre className="overflow-x-auto font-mono text-[12.5px] leading-[1.7] text-[#D4D4D4] tabular-nums">
                <SyntaxHighlightedCode code={displayJson} mode="json" />
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

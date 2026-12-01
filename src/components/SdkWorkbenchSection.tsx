import { useEffect, useRef, useState } from "react";
import { Check, Code2, Copy, Database, Layers, ShieldAlert, Terminal } from "lucide-react";
import { motion } from "motion/react";
import { SDK_TABS, type SdkTabItem } from "../data/fireContent";
import { computeScrambleFrame } from "../utils/fireEngine";
import {
  CurvyCorners,
  GridIntersectionConnectors,
  RevealBlock,
  SectionIndexRail,
} from "./FireGridChrome";

const CAPABILITY_CARDS: {
  id: SdkTabItem["id"];
  title: string;
  desc: string;
  icon: typeof Database;
}[] = [
  {
    id: "python",
    title: "Cited RAG",
    desc: "Hybrid BM25 + pgvector search with cross-encoder reranking and page-level citation checks.",
    icon: Database,
  },
  {
    id: "node",
    title: "MCP Tool Servers",
    desc: "Typed TypeScript and FastAPI tool servers with strict schemas, timeouts, and approval gates.",
    icon: Layers,
  },
  {
    id: "curl",
    title: "Scheduled Crawls",
    desc: "SHA-256 hash-gated web monitors that skip unchanged pages and extract structured diffs.",
    icon: ShieldAlert,
  },
];

export function SdkWorkbenchSection() {
  const [activeId, setActiveId] = useState<SdkTabItem["id"]>("python");
  const activeTab = SDK_TABS.find((t) => t.id === activeId) ?? SDK_TABS[0];

  const [displayCode, setDisplayCode] = useState(activeTab.code);
  const [displayJson, setDisplayJson] = useState(activeTab.jsonOutput);
  const [copied, setCopied] = useState(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  function selectTab(nextId: SdkTabItem["id"]) {
    if (nextId === activeId) return;
    setActiveId(nextId);
    const next = SDK_TABS.find((t) => t.id === nextId) ?? SDK_TABS[0];

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setDisplayCode(next.code);
      setDisplayJson(next.jsonOutput);
      return;
    }

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    const start = performance.now();
    const duration = 300;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const seed = Math.floor(now / 24);
      setDisplayCode(computeScrambleFrame(next.code, p, seed));
      setDisplayJson(computeScrambleFrame(next.jsonOutput, p, seed + 13));
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setDisplayCode(next.code);
        setDisplayJson(next.jsonOutput);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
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

  const codeLines = displayCode.split("\n");

  return (
    <section
      id="sdk"
      className="border-b border-[var(--border-faint)] bg-[var(--background-base)]"
      aria-labelledby="sdk-heading"
    >
      <SectionIndexRail index="02" label="Live data & SDKs" />

      <div className="relative mx-auto max-w-[1160px] border-x border-[var(--border-faint)]">
        <GridIntersectionConnectors position="bottom" />

        {/* Centered Header */}
        <RevealBlock className="border-b border-[var(--border-faint)] px-5 py-14 text-center sm:px-8 sm:py-16">
          <h2
            id="sdk-heading"
            className="text-balance text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.1] font-semibold tracking-[-0.035em] text-white"
          >
            Search, reason, and act on <span className="text-[var(--heat-100)]">real data</span>
          </h2>
          <p className="mx-auto mt-3.5 max-w-[540px] text-[15px] leading-[1.6] text-[#9A9A9A]">
            Typed LangGraph state graphs and FastAPI or MCP tool servers you can inspect, test in
            CI, and run on your own API keys.
          </p>
        </RevealBlock>

        {/* 3-Column Capability Selector Strip with Spring Sliding Background */}
        <div className="grid grid-cols-1 border-b border-[var(--border-faint)] md:grid-cols-3">
          {CAPABILITY_CARDS.map((card, index) => {
            const Icon = card.icon;
            const selected = activeId === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => selectTab(card.id)}
                className="relative flex cursor-pointer flex-col items-center border-b border-[var(--border-faint)] px-6 py-7 text-center transition-colors duration-150 last:border-b-0 hover:bg-[var(--background-lighter)] md:border-r md:border-b-0 md:last:border-r-0"
              >
                {selected && (
                  <motion.div
                    layoutId="sdk-cap-bg"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                    className="pointer-events-none absolute inset-0 bg-[var(--surface)]"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={`relative z-10 mb-3 flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                    selected
                      ? "border-[var(--heat-40)] bg-[var(--heat-12)] text-[var(--heat-100)]"
                      : "border-[var(--border-faint)] bg-[var(--background-lighter)] text-[#A3A3A3]"
                  }`}
                >
                  <Icon size={16} aria-hidden="true" />
                </span>
                <h3 className="relative z-10 text-[15.5px] font-semibold text-white">
                  {card.title}
                </h3>
                <p className="relative z-10 mt-2 max-w-[280px] text-[13.5px] leading-[1.55] text-[#8E8E8E]">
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
            );
          })}
        </div>

        {/* Multi-Language Scramble Code Workbench */}
        <div className="relative bg-[#090909]">
          <CurvyCorners />

          {/* Language Tabs + Copy Button */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-faint)] px-4 py-2.5 sm:px-6">
            <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="SDK languages">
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

          {/* Split Code Editor with Line Numbers + Live JSON Trace */}
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="border-b border-[var(--border-faint)] p-5 sm:p-6 lg:col-span-7 lg:border-r lg:border-b-0">
              <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-[#666666]">
                <span>{activeTab.filename}</span>
                <span>{activeTab.label}</span>
              </div>
              <pre
                className="overflow-x-auto font-mono text-[12.5px] leading-[1.7] text-[#E5E5E5]"
                data-testid="sdk-code-block"
              >
                <code>
                  {codeLines.map((line, i) => (
                    <span key={i} className="block">
                      <span
                        className="mr-4 inline-block w-4 select-none text-right text-[#454545] tabular-nums"
                        aria-hidden="true"
                      >
                        {i + 1}
                      </span>
                      <span>{line}</span>
                    </span>
                  ))}
                </code>
              </pre>
            </div>

            <div className="bg-[#070707] p-5 sm:p-6 lg:col-span-5">
              <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-[#666666]">
                <span>Response</span>
                <span className="text-[var(--heat-100)]">[ .JSON ]</span>
              </div>
              <pre className="overflow-x-auto font-mono text-[12.5px] leading-[1.7] text-[#D4D4D4] tabular-nums">
                <code>{displayJson}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

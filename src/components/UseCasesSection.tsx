import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  FileSearch,
  GitBranch,
  Globe,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { USE_CASE_TABS, type UseCaseTabItem } from "../data/fireContent";
import { computeScrambleFrame } from "../utils/fireEngine";
import { AsciiCanvasField } from "./AsciiCanvasField";
import {
  CurvyCorners,
  FULL_BLEED_FRAME,
  GridIntersectionConnectors,
  RevealBlock,
  SectionBeamDivider,
  SectionIndexBand,
} from "./FireGridChrome";

const WORKFLOW_PIPE_STEPS: Record<UseCaseTabItem["id"], [string, string, string]> = {
  search: ["hybrid_search", "rerank", "cite"],
  monitor: ["fetch", "sha256_diff", "extract"],
  approval: ["read_ledger", "draft_write", "pause_db"],
  cli: ["mcp_init", "eval_ci", "vpc_deploy"],
};

const TAB_ICONS: Record<UseCaseTabItem["id"], typeof FileSearch> = {
  search: FileSearch,
  monitor: Globe,
  approval: ShieldCheck,
  cli: Terminal,
};

const SEARCH_ROWS = [
  { label: "Master Agreements", countNum: 14, unit: "clauses" },
  { label: "Data Processing Addenda", countNum: 8, unit: "spans" },
  { label: "Security Exhibits", countNum: 22, unit: "chunks" },
  { label: "Billing Policies", countNum: 6, unit: "rules" },
];

const MONITOR_EXTRACT_ROWS = [
  { label: "Watched endpoints", value: "14 URLs", detail: "stripe.com/docs/upgrades" },
  { label: "Unchanged (hash skipped)", value: "13 pages", detail: "sha256 match" },
  { label: "Breaking diffs found", value: "1 change", detail: "/v1/payment_intents" },
  { label: "Effective date", value: "2027-02-01", detail: "Validated via Pydantic" },
  { label: "Audit archive", value: "Saved", detail: "s3://audit/diffs/12-01.json" },
];

const CLI_MODES: Record<"Search" | "Retrieve" | "Approve", { cmd: string; note: string }> = {
  Search: {
    cmd: "npx deepinference-mcp init --langgraph --postgres",
    note: "Scaffolds a typed MCP server for Cursor, Claude Code, and internal FastAPI services.",
  },
  Retrieve: {
    cmd: "deepinference rag index ./contracts --hybrid --rerank bge-v2",
    note: "Indexes private PDFs with BM25 + pgvector and enforces tenant ACL filters before search.",
  },
  Approve: {
    cmd: "deepinference checkpoint inspect --thread thr_4092 --approve",
    note: "Inspects paused LangGraph state in Postgres and runs approved writes idempotently.",
  },
};

function CountUpValue({ target, unit }: { target: number; unit: string }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setVal(target);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const duration = 380;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.max(1, Math.round(eased * target)));
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setVal(target);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return (
    <span className="font-mono text-[12px] font-medium text-white tabular-nums">
      {val} {unit}
    </span>
  );
}

export function UseCasesSection() {
  const [activeTab, setActiveTab] = useState<UseCaseTabItem["id"]>("search");
  const [monitorSeed, setMonitorSeed] = useState(1);
  const [scrambleProgress, setScrambleProgress] = useState(1);
  const [approvalDecision, setApprovalDecision] = useState<"pending" | "approved" | "rejected">(
    "pending",
  );
  const [cliMode, setCliMode] = useState<"Search" | "Retrieve" | "Approve">("Search");
  const [copiedCli, setCopiedCli] = useState(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (activeTab !== "monitor") return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setScrambleProgress(1);
      return;
    }

    const start = performance.now();
    const duration = 340;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setScrambleProgress(p);
      setMonitorSeed((s) => s + 1);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [activeTab]);

  async function handleCopyCli() {
    try {
      await navigator.clipboard.writeText(CLI_MODES[cliMode].cmd);
      setCopiedCli(true);
      window.setTimeout(() => setCopiedCli(false), 1800);
    } catch {
      setCopiedCli(false);
    }
  }

  return (
    <section
      id="work"
      className="border-b border-[var(--border-faint)] bg-[var(--background-base)]"
      aria-labelledby="use-cases-heading"
    >
      <div className={FULL_BLEED_FRAME}>
        <SectionBeamDivider delaySec={1.4} />
        <GridIntersectionConnectors position="bottom" />
        <SectionIndexBand index="01" total="05" label="Selected work" />

        {/* Clean Human Header with Firecrawl-style Radial ASCII Wave */}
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
              id="use-cases-heading"
              className="text-balance text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[1.1] font-semibold tracking-[-0.035em] text-white"
            >
              Selected <span className="text-[var(--heat-100)]">work</span>
            </h2>
            <p className="mx-auto mt-3.5 max-w-[580px] text-[15px] leading-[1.6] text-[#9A9A9A]">
              The core systems we build and deploy most often. Click through each example to inspect
              the input, tool calls, and verified output.
            </p>
          </RevealBlock>
        </div>

        {/* Full-Width 2-Column Interactive Showcase */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12">
          <CurvyCorners />

          {/* Left Vertical Tab Rail */}
          <div
            className="flex flex-col border-b border-[var(--border-faint)] lg:col-span-4 lg:border-r lg:border-b-0"
            role="tablist"
            aria-label="Selected production agent systems"
          >
            {USE_CASE_TABS.map((tab) => {
              const Icon = TAB_ICONS[tab.id];
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex cursor-pointer flex-col items-start gap-2 border-b border-[var(--border-faint)] p-5 text-left transition-colors duration-150 last:border-b-0 sm:p-7 ${
                    isActive
                      ? "bg-[var(--heat-8)]"
                      : "bg-transparent hover:bg-[var(--background-lighter)]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="work-tab-bar"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-[var(--heat-100)] via-[var(--heat-90)] to-transparent"
                      aria-hidden="true"
                    />
                  )}
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-2.5 text-[15.5px] font-semibold tracking-[-0.015em] ${
                        isActive ? "text-[var(--heat-100)]" : "text-[#F5F5F4]"
                      }`}
                    >
                      <Icon size={16} aria-hidden="true" />
                      <span>{tab.title}</span>
                    </span>
                    {isActive && (
                      <motion.span
                        initial={{ x: -4, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ArrowRight
                          size={14}
                          className="shrink-0 text-[var(--heat-100)]"
                          aria-hidden="true"
                        />
                      </motion.span>
                    )}
                  </div>
                  <p className="text-[13.5px] leading-[1.55] text-[#8E8E8E]">
                    {tab.description}
                  </p>
                  <span
                    className={`mt-1 inline-flex items-center gap-1 text-[12.5px] font-medium ${
                      isActive ? "text-[var(--heat-100)]" : "text-[#737373]"
                    }`}
                  >
                    {tab.actionLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Live Interactive Stage */}
          <div className="flex flex-col justify-between bg-[#090909] lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-faint)] px-5 py-3 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full border border-[var(--border-muted)]" />
                  <span className="h-2.5 w-2.5 rounded-full border border-[var(--border-muted)]" />
                  <span className="h-2.5 w-2.5 rounded-full border border-[var(--border-muted)]" />
                </div>
                <span className="font-mono text-[12px] text-[#D4D4D4]">
                  {activeTab === "search" && "Agentic RAG · pgvector + BM25 + reranker"}
                  {activeTab === "monitor" && "Changelog monitor · SHA-256 hash gate"}
                  {activeTab === "approval" && "Support & refund router · Postgres checkpoint"}
                  {activeTab === "cli" && "MCP server & CLI"}
                </span>
              </div>
              <div
                className="flex items-center gap-1.5 font-mono text-[10.5px]"
                aria-label="Live tool execution graph"
              >
                {WORKFLOW_PIPE_STEPS[activeTab].map((node, idx) => (
                  <div key={`${activeTab}-${node}`} className="flex items-center gap-1.5">
                    <motion.span
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: idx * 0.06 }}
                      className={`rounded border px-2 py-0.5 ${
                        idx === 2
                          ? "border-[var(--heat-40)] bg-[var(--heat-12)] text-[var(--heat-100)]"
                          : "border-[var(--border-faint)] bg-[var(--surface)] text-[#D4D4D4]"
                      }`}
                    >
                      {node}
                    </motion.span>
                    {idx < 2 && (
                      <span
                        className="relative block h-[1px] w-5 overflow-hidden bg-[#2A2A2A]"
                        aria-hidden="true"
                      >
                        <span
                          className="absolute top-0 left-0 h-full w-2 bg-[var(--heat-100)] animate-flow-dot"
                          style={{ animationDelay: `${idx * 0.45}s` }}
                        />
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-center p-6 sm:p-10">
              <AnimatePresence mode="wait">
                {activeTab === "search" && (
                  <motion.div
                    key="tab-search"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-faint)] pb-4">
                      <span className="font-mono text-[13px] text-[var(--heat-100)] tabular-nums">
                        Matched 50 indexed spans across 4 document sets
                      </span>
                      <span className="rounded-md border border-[var(--border-faint)] bg-[var(--surface)] px-3 py-1 font-mono text-[12px] text-[#D4D4D4]">
                        query: "data breach liability cap"
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                      <div className="divide-y divide-[#1f1f1f] border border-[var(--border-faint)] bg-[var(--background-lighter)] md:col-span-7">
                        {SEARCH_ROWS.map((row, idx) => {
                          const ratio = Math.min(1, row.countNum / 22);
                          return (
                            <motion.div
                              key={row.label}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.24, delay: idx * 0.05 }}
                              className="px-4 py-3.5 text-[13.5px]"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <span className="text-[#A3A3A3]">{row.label}</span>
                                <CountUpValue target={row.countNum} unit={row.unit} />
                              </div>
                              <div
                                className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-[#1C1C1C]"
                                aria-hidden="true"
                              >
                                <motion.div
                                  initial={{ scaleX: 0 }}
                                  animate={{ scaleX: ratio }}
                                  transition={{
                                    type: "spring",
                                    stiffness: 180,
                                    damping: 24,
                                    delay: 0.08 + idx * 0.06,
                                  }}
                                  style={{ transformOrigin: "left" }}
                                  className="h-full w-full rounded-full bg-gradient-to-r from-[var(--heat-100)] to-[#FF8A54]"
                                />
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>

                      <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.26, delay: 0.1 }}
                        className="flex flex-col justify-between gap-3 border border-[var(--border-faint)] bg-[var(--surface)] p-5 md:col-span-5"
                      >
                        <div>
                          <p className="font-mono text-[11px] text-[var(--heat-100)]">
                            Top reranked span
                          </p>
                          <p className="mt-2 text-[14px] leading-[1.6] text-[#E5E5E5]">
                            Data breach liability is capped at 2× annual fees under Section 9.4,
                            overriding the general 1× cap.
                          </p>
                        </div>
                        <p className="border-t border-[var(--border-faint)] pt-2.5 font-mono text-[11px] text-[#737373]">
                          DPA_2026.pdf · page 9 · ACL: acme_legal
                        </p>
                      </motion.div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "monitor" && (
                  <motion.div
                    key="tab-monitor"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-[var(--border-faint)] pb-3">
                      <span className="font-mono text-[12.5px] text-[#E5E5E5]">
                        Daily changelog check across watched docs
                      </span>
                      <span className="font-mono text-[11px] text-[var(--heat-100)]">
                        06:00 UTC schedule
                      </span>
                    </div>

                    <div className="divide-y divide-[#1f1f1f] border border-[var(--border-faint)] bg-[var(--background-lighter)]">
                      {MONITOR_EXTRACT_ROWS.map((row, idx) => (
                        <motion.div
                          key={row.label}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2, delay: idx * 0.04 }}
                          className="grid grid-cols-1 gap-1 px-4 py-3.5 text-[13.5px] sm:grid-cols-3 sm:items-center"
                        >
                          <span className="text-[#8E8E8E]">{row.label}</span>
                          <span className="font-mono text-[12.5px] font-medium text-white tabular-nums">
                            {computeScrambleFrame(row.value, scrambleProgress, monitorSeed + idx)}
                          </span>
                          <span className="font-mono text-[11.5px] text-[#737373] sm:text-right">
                            {computeScrambleFrame(row.detail, scrambleProgress, monitorSeed + idx + 5)}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeTab === "approval" && (
                  <motion.div
                    key="tab-approval"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-5"
                  >
                    <div className="rounded-lg border border-[var(--border-faint)] bg-[var(--background-lighter)] p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[12px] text-[#A3A3A3]">
                          Ticket #T-4092 · Invoice #88421
                        </span>
                        <motion.span
                          key={approvalDecision}
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="font-mono text-[11.5px] text-[var(--heat-100)]"
                        >
                          {approvalDecision === "pending"
                            ? "Paused in Postgres (thr_4092)"
                            : approvalDecision === "approved"
                              ? "Approved · Refund executed"
                              : "Rejected · No changes made"}
                        </motion.span>
                      </div>
                      <p className="mt-3 text-[14.5px] leading-[1.6] text-[#E5E5E5]">
                        Read-only billing lookup confirmed two identical $450.00 charges 41 seconds
                        apart. Drafted write:{" "}
                        <code className="font-mono text-[12.5px] text-[var(--heat-100)]">
                          POST /refunds ($450.00, key="ref-T4092-v1")
                        </code>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        type="button"
                        onClick={() => setApprovalDecision("approved")}
                        className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg px-4 text-[13px] font-medium transition-colors ${
                          approvalDecision === "approved"
                            ? "bg-[var(--heat-100)] text-white"
                            : "border border-[var(--border-muted)] bg-[var(--surface)] text-white hover:border-[var(--heat-100)]"
                        }`}
                      >
                        <Check size={14} aria-hidden="true" />
                        <span>Approve refund</span>
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        type="button"
                        onClick={() => setApprovalDecision("rejected")}
                        className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border px-4 text-[13px] font-medium transition-colors ${
                          approvalDecision === "rejected"
                            ? "border-[var(--border-loud)] bg-[var(--surface-raised)] text-white"
                            : "border-[var(--border-faint)] bg-[var(--background-lighter)] text-[#A3A3A3] hover:text-white"
                        }`}
                      >
                        <span>Reject draft</span>
                      </motion.button>
                      {approvalDecision !== "pending" && (
                        <button
                          type="button"
                          onClick={() => setApprovalDecision("pending")}
                          className="cursor-pointer px-2 text-[12.5px] text-[#737373] underline-offset-4 hover:text-white hover:underline"
                        >
                          Reset checkpoint
                        </button>
                      )}
                    </div>
                  </motion.div>
                )}

                {activeTab === "cli" && (
                  <motion.div
                    key="tab-cli"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="flex flex-col items-center py-4 text-center"
                  >
                    <div
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-faint)] bg-[var(--background-lighter)] p-1"
                      role="tablist"
                      aria-label="CLI workflow modes"
                    >
                      {(["Search", "Retrieve", "Approve"] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          role="tab"
                          aria-selected={cliMode === mode}
                          onClick={() => setCliMode(mode)}
                          className={`relative cursor-pointer rounded-md px-3 py-1 text-[12px] font-medium transition-colors ${
                            cliMode === mode
                              ? "text-[var(--heat-100)]"
                              : "text-[#8E8E8E] hover:text-white"
                          }`}
                        >
                          {cliMode === mode && (
                            <motion.span
                              layoutId="cli-mode-pill"
                              transition={{ type: "spring", stiffness: 450, damping: 32 }}
                              className="absolute inset-0 rounded-md bg-[var(--heat-16)]"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">{mode}</span>
                        </button>
                      ))}
                    </div>

                    <div className="mt-5 flex items-center gap-2.5" aria-hidden="true">
                      {[Terminal, GitBranch, FileSearch, ShieldCheck].map((Icon, i) => (
                        <motion.span
                          key={i}
                          whileHover={{ y: -2 }}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-faint)] bg-[var(--surface)] text-[#D4D4D4]"
                        >
                          <Icon size={16} />
                        </motion.span>
                      ))}
                    </div>

                    <div className="mt-5 flex w-full max-w-[580px] items-center justify-between gap-3 rounded-xl border border-[var(--border-faint)] bg-[var(--background-lighter)] px-4 py-3 text-left">
                      <code className="overflow-x-auto font-mono text-[12.5px] whitespace-nowrap text-[#F5F5F4]">
                        <span className="mr-2 text-[var(--heat-100)]">$</span>
                        {CLI_MODES[cliMode].cmd}
                      </code>
                      <button
                        type="button"
                        onClick={handleCopyCli}
                        aria-label="Copy terminal command"
                        className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[var(--border-faint)] text-[#A3A3A3] transition-colors hover:border-[var(--border-loud)] hover:text-white"
                      >
                        {copiedCli ? (
                          <Check size={14} className="text-[var(--heat-100)]" aria-hidden="true" />
                        ) : (
                          <Copy size={14} aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    <p className="mt-4 max-w-[500px] text-[13.5px] leading-[1.55] text-[#8E8E8E]">
                      {CLI_MODES[cliMode].note}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-faint)] bg-[var(--background-lighter)] px-5 py-4 sm:px-7">
              <p className="text-[13.5px] text-[#A3A3A3]">
                Every build ships with a 50-case evaluation suite and runs inside your AWS, GCP, or
                on-prem cloud.
              </p>
              <a
                href="#stack"
                className="inline-flex shrink-0 items-center gap-1.5 text-[13px] font-medium text-[var(--heat-100)] hover:text-[#FF783D]"
              >
                <span>Inspect the stack</span>
                <ArrowRight size={13} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

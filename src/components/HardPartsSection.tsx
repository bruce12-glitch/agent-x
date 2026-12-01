import { useState } from "react";
import {
  CheckCircle2,
  FileCode2,
  FileText,
  Filter,
  GitCommitHorizontal,
  PauseCircle,
  RefreshCw,
  ScrollText,
  Search,
  ShieldCheck,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { HARD_PARTS_DOCS, TOOL_ACTION_TILES } from "../data/fireContent";
import { DeepInferenceEmblem } from "./FireHeader";
import {
  CurvyCorners,
  GridIntersectionConnectors,
  RevealBlock,
  SectionIndexRail,
} from "./FireGridChrome";

const TILE_ICONS: Record<string, typeof Search> = {
  search: Search,
  rerank: Filter,
  verify: ShieldCheck,
  pause: PauseCircle,
  diff: GitCommitHorizontal,
  schema: FileCode2,
  retry: RefreshCw,
  audit: ScrollText,
};

export function HardPartsSection() {
  const [activeDocIndex, setActiveDocIndex] = useState(0);
  const [parsingState, setParsingState] = useState<"ready" | "parsing">("ready");
  const [checkpointState, setCheckpointState] = useState<"paused" | "resumed">("paused");
  const [activeTileId, setActiveTileId] = useState(TOOL_ACTION_TILES[0].id);

  const activeDoc = HARD_PARTS_DOCS[activeDocIndex] ?? HARD_PARTS_DOCS[0];
  const activeTile =
    TOOL_ACTION_TILES.find((t) => t.id === activeTileId) ?? TOOL_ACTION_TILES[0];

  function handleSelectDoc(index: number) {
    setActiveDocIndex(index);
    setParsingState("parsing");
    window.setTimeout(() => setParsingState("ready"), 340);
  }

  return (
    <section
      id="reliability"
      className="border-b border-[var(--border-faint)] bg-[var(--background-base)]"
      aria-labelledby="hard-parts-heading"
    >
      <SectionIndexRail index="05" label="Zero guesswork" />

      <div className="relative mx-auto max-w-[1160px] border-x border-[var(--border-faint)]">
        <GridIntersectionConnectors position="bottom" />

        {/* Header */}
        <RevealBlock className="border-b border-[var(--border-faint)] px-5 py-14 text-center sm:px-8 sm:py-16">
          <h2
            id="hard-parts-heading"
            className="text-balance text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.1] font-semibold tracking-[-0.035em] text-white"
          >
            We handle the <span className="text-[var(--heat-100)]">hard parts</span>
          </h2>
          <p className="mx-auto mt-3.5 max-w-[540px] text-[15px] leading-[1.6] text-[#9A9A9A]">
            PDF table parsing, durable crash recovery, human-in-the-loop pauses, and idempotent
            API writes work out of the box.
          </p>
        </RevealBlock>

        {/* 2x2 Interactive Architectural Grid */}
        <div className="relative grid grid-cols-1 lg:grid-cols-2">
          <CurvyCorners />

          {/* Card 1: Document Parsing with Animated Laser Scan */}
          <div className="flex flex-col justify-between border-b border-[var(--border-faint)] p-6 sm:p-8 lg:border-r">
            <div>
              <p className="font-mono text-[11.5px] text-[#737373]">Docs to data</p>
              <h3 className="mt-2 text-[19px] font-semibold tracking-[-0.02em] text-white">
                Structured document parsing
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#9A9A9A]">
                Extracts tables, clauses, and page offsets from PDFs, DOCX files, and vendor docs
                into strict JSON ready for citation verification.
              </p>
            </div>

            <div className="mt-6 overflow-hidden rounded-xl border border-[var(--border-faint)] bg-[var(--background-lighter)]">
              {/* File Tabs */}
              <div className="flex flex-wrap items-center gap-1 border-b border-[var(--border-faint)] px-3 py-2">
                {HARD_PARTS_DOCS.map((doc, idx) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => handleSelectDoc(idx)}
                    className={`relative cursor-pointer rounded-md px-2.5 py-1 font-mono text-[11.5px] transition-colors ${
                      idx === activeDocIndex
                        ? "text-white"
                        : "text-[#737373] hover:text-[#D4D4D4]"
                    }`}
                  >
                    {idx === activeDocIndex && (
                      <motion.span
                        layoutId="hard-doc-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-[var(--surface-raised)]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{doc.filename}</span>
                  </button>
                ))}
              </div>

              {/* Document Visual with ASCII orange backdrop + Laser Scan */}
              <div className="relative flex flex-col items-center px-5 py-7 text-center">
                <div
                  className="pointer-events-none absolute inset-x-6 top-1/2 -translate-y-1/2 overflow-hidden font-mono text-[10px] leading-[1.3] tracking-[0.25em] whitespace-nowrap text-[#FA5D19]/35 select-none"
                  aria-hidden="true"
                >
                  <div>::.:..*+=::#=+..::.:..*+=::#=+..::.:..*+=::</div>
                  <div>.=*+#::..:*+=#::.=*+#::..:*+=#::.=*+#::..</div>
                  <div>..::=+*#:.::.=+..::=+*#:.::.=+..::=+*#:.</div>
                </div>

                <motion.div
                  key={activeDoc.id}
                  initial={{ opacity: 0.6, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.24 }}
                  className="relative z-10 flex h-24 w-20 flex-col items-center justify-center overflow-hidden rounded-lg border border-[#303030] bg-[#E5E5E5] text-[#111111] shadow-lg"
                >
                  <span
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-[var(--heat-100)] shadow-[0_0_8px_var(--heat-100)] animate-laser-doc"
                    aria-hidden="true"
                  />
                  <FileText size={26} aria-hidden="true" />
                  <span className="mt-1.5 rounded bg-[var(--heat-100)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                    {activeDoc.format}
                  </span>
                </motion.div>

                <div className="relative z-10 mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--border-muted)] bg-[var(--surface)] px-4 py-1.5 font-mono text-[12px] text-white">
                  <CheckCircle2 size={13} className="text-[var(--heat-100)]" aria-hidden="true" />
                  <span>{parsingState === "parsing" ? "Parsing spans..." : "Output ready"}</span>
                </div>

                <code className="relative z-10 mt-4 block max-w-full overflow-x-auto font-mono text-[11.5px] text-[#A3A3A3]">
                  {activeDoc.outputSnippet}
                </code>
              </div>
            </div>
          </div>

          {/* Card 2: Durable Checkpoints with Gliding Data Packet */}
          <div className="flex flex-col justify-between border-b border-[var(--border-faint)] p-6 sm:p-8">
            <div>
              <p className="font-mono text-[11.5px] text-[#737373]">Crash-safe execution</p>
              <h3 className="mt-2 text-[19px] font-semibold tracking-[-0.02em] text-white">
                Durable Postgres checkpoints
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#9A9A9A]">
                Every LangGraph step saves its exact state to Postgres. Long-running workflows pause
                for human sign-off and resume cleanly without losing context.
              </p>
            </div>

            <div className="mt-6 flex flex-col justify-between rounded-xl border border-[var(--border-faint)] bg-[var(--background-lighter)] p-5">
              <div className="relative grid grid-cols-3 items-center gap-3 py-4 text-center">
                {/* Connecting Bus Line with Animated Packet */}
                <div
                  className="pointer-events-none absolute top-1/2 right-12 left-12 -translate-y-1/2"
                  aria-hidden="true"
                >
                  <div className="h-[1px] w-full bg-[var(--border-muted)]" />
                  {checkpointState === "resumed" && (
                    <span className="absolute -top-[3px] h-[7px] w-[7px] -translate-x-1/2 rounded-full bg-[var(--heat-100)] shadow-[0_0_12px_var(--heat-100)] animate-packet-travel" />
                  )}
                </div>

                <div className="relative z-10 rounded-lg border border-[var(--border-faint)] bg-[var(--surface)] p-3">
                  <p className="font-mono text-[10.5px] text-[#737373]">1. Draft</p>
                  <p className="mt-1 font-mono text-[12px] text-white">thr_4092</p>
                </div>

                <div className="relative z-10 flex flex-col items-center">
                  <motion.div
                    animate={
                      checkpointState === "paused"
                        ? { boxShadow: ["0 0 0px rgba(250,93,25,0)", "0 0 18px rgba(250,93,25,0.35)", "0 0 0px rgba(250,93,25,0)"] }
                        : { boxShadow: "0 0 20px rgba(250,93,25,0.45)" }
                    }
                    transition={{ duration: 2.2, repeat: Infinity }}
                    className="flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--heat-40)] bg-[var(--background-base)]"
                  >
                    <DeepInferenceEmblem size={24} />
                  </motion.div>
                  <span className="mt-2 font-mono text-[10.5px] text-[var(--heat-100)]">
                    {checkpointState === "paused" ? "Interrupt" : "Resumed"}
                  </span>
                </div>

                <div
                  className={`relative z-10 rounded-lg border p-3 transition-colors duration-300 ${
                    checkpointState === "resumed"
                      ? "border-[var(--heat-40)] bg-[var(--heat-12)]"
                      : "border-[var(--border-faint)] bg-[var(--surface)]"
                  }`}
                >
                  <p className="font-mono text-[10.5px] text-[#737373]">2. Commit</p>
                  <p className="mt-1 font-mono text-[12px] text-white">
                    {checkpointState === "paused" ? "Waiting" : "200 OK"}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-faint)] pt-4">
                <span className="font-mono text-[11.5px] text-[#8E8E8E]">
                  {checkpointState === "paused"
                    ? "State frozen · Zero side effects until approved"
                    : "Approved by ops_lead · Idempotency key committed"}
                </span>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() =>
                    setCheckpointState((s) => (s === "paused" ? "resumed" : "paused"))
                  }
                  className="cursor-pointer rounded-md border border-[var(--border-muted)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[11.5px] text-white transition-colors hover:border-[var(--heat-100)]"
                >
                  {checkpointState === "paused" ? "Resume state" : "Pause again"}
                </motion.button>
              </div>
            </div>
          </div>

          {/* Card 3: Continuously Orbiting Supervisor & Worker Topology */}
          <div className="flex flex-col justify-between border-b border-[var(--border-faint)] p-6 sm:p-8 lg:border-r lg:border-b-0">
            <div>
              <p className="font-mono text-[11.5px] text-[#737373]">Bounded topology</p>
              <h3 className="mt-2 text-[19px] font-semibold tracking-[-0.02em] text-white">
                Supervisor and worker routing
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#9A9A9A]">
                A typed supervisor routes tasks across specialized retrieval, diff, and billing
                workers with hard step caps and circuit breakers.
              </p>
            </div>

            <div className="relative mt-6 flex h-64 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-faint)] bg-[var(--background-lighter)]">
              {/* Outer Orbit Track + Counter-Rotating Worker Labels */}
              <div className="relative flex h-48 w-48 items-center justify-center rounded-full border border-[#242424] animate-orbit-spin">
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="block rounded-md border border-[var(--border-muted)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] whitespace-nowrap text-[#E5E5E5] animate-orbit-counter-spin">
                    RAG Worker
                  </span>
                </div>
                <div className="absolute -bottom-3.5 left-1/2 -translate-x-1/2">
                  <span className="block rounded-md border border-[var(--border-muted)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] whitespace-nowrap text-[#E5E5E5] animate-orbit-counter-spin">
                    Eval Gate
                  </span>
                </div>
              </div>

              {/* Inner Orbit Track (Reverse Spin) */}
              <div className="pointer-events-none absolute flex h-32 w-32 items-center justify-center rounded-full border border-[#2b2b2b] animate-orbit-spin-slow">
                <div className="absolute top-1/2 -left-10 -translate-y-1/2">
                  <span className="block rounded-md border border-[var(--border-muted)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[10.5px] whitespace-nowrap text-[#D4D4D4] animate-orbit-counter-spin-slow">
                    MCP Read
                  </span>
                </div>
                <div className="absolute top-1/2 -right-10 -translate-y-1/2">
                  <span className="block rounded-md border border-[var(--heat-40)] bg-[var(--heat-12)] px-2 py-0.5 font-mono text-[10.5px] whitespace-nowrap text-[var(--heat-100)] animate-orbit-counter-spin-slow">
                    HITL Write
                  </span>
                </div>
              </div>

              {/* Inner Pulse Halo + Center Supervisor Hub */}
              <div
                className="pointer-events-none absolute h-16 w-16 rounded-full border border-[var(--heat-40)]"
                aria-hidden="true"
              />
              <div className="absolute z-10 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--heat-100)] bg-[var(--background-base)] shadow-[0_0_24px_rgba(250,93,25,0.28)]">
                <DeepInferenceEmblem size={24} />
              </div>
            </div>
          </div>

          {/* Card 4: 4x2 Interactive Tool Actions Grid with Spring Ring */}
          <div className="flex flex-col justify-between p-6 sm:p-8">
            <div>
              <p className="font-mono text-[11.5px] text-[#737373]">Interact with tools</p>
              <h3 className="mt-2 text-[19px] font-semibold tracking-[-0.02em] text-white">
                Explicit tool primitives
              </h3>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#9A9A9A]">
                Inspect each built-in primitive we wire into your agents before shipping. Click any
                action below to see its contract.
              </p>
            </div>

            <div className="mt-6 rounded-xl border border-[var(--border-faint)] bg-[var(--background-lighter)] p-4 sm:p-5">
              {/* Animated Live Tooltip Callout Bar */}
              <div
                className="mb-4 min-h-[68px] rounded-lg border border-[var(--border-faint)] bg-[var(--surface)] px-3.5 py-2.5"
                data-testid="active-tool-callout"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTile.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16 }}
                  >
                    <p className="text-[13px] font-medium text-white">{activeTile.detail}</p>
                    <code className="mt-1 block font-mono text-[11.5px] text-[var(--heat-100)]">
                      {activeTile.command}
                    </code>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Exact 4x2 Action Tile Grid with Spring Gliding Ring */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {TOOL_ACTION_TILES.map((tile) => {
                  const Icon = TILE_ICONS[tile.id] ?? Search;
                  const isActive = tile.id === activeTileId;
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => setActiveTileId(tile.id)}
                      onMouseEnter={() => setActiveTileId(tile.id)}
                      aria-pressed={isActive}
                      className={`relative flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border px-2 py-3.5 transition-colors duration-150 ${
                        isActive
                          ? "border-transparent bg-[var(--surface-raised)] text-white"
                          : "border-[var(--border-faint)] bg-[var(--background-base)] text-[#8E8E8E] hover:border-[var(--border-loud)] hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="tool-tile-ring"
                          transition={{ type: "spring", stiffness: 450, damping: 32 }}
                          className="pointer-events-none absolute inset-0 rounded-xl border-2 border-white"
                          aria-hidden="true"
                        />
                      )}
                      <Icon
                        size={18}
                        className={`relative z-10 ${
                          isActive ? "text-[var(--heat-100)]" : "text-[#A3A3A3]"
                        }`}
                        aria-hidden="true"
                      />
                      <span className="relative z-10 text-[12px] font-medium whitespace-nowrap">
                        {tile.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

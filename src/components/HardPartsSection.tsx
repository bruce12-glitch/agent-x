import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Database,
  FileCode2,
  FileText,
  Filter,
  GitCommitHorizontal,
  Lock,
  Move,
  PauseCircle,
  Play,
  RefreshCw,
  RotateCcw,
  ScrollText,
  Search,
  ShieldCheck,
  Unlock,
} from "lucide-react";
import { AnimatePresence, animate, motion, useInView, useMotionValue } from "motion/react";
import { HARD_PARTS_DOCS, TOOL_ACTION_TILES } from "../data/fireContent";
import { ENGINEERING_STACK_SPECS } from "../data/siteContent";
import { DeepInferenceEmblem } from "./FireHeader";
import { AsciiCanvasField } from "./AsciiCanvasField";
import {
  CurvyCorners,
  FULL_BLEED_FRAME,
  GridIntersectionConnectors,
  RevealBlock,
  SectionBeamDivider,
  SectionIndexBand,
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

type CheckpointStage = "paused" | "restarting" | "resuming" | "committed";

export function HardPartsSection() {
  const [activeDocIndex, setActiveDocIndex] = useState(0);
  const [parsingState, setParsingState] = useState<"ready" | "parsing">("ready");
  const [checkpointStage, setCheckpointStage] = useState<CheckpointStage>("paused");
  const [activeTileId, setActiveTileId] = useState(TOOL_ACTION_TILES[0].id);

  // Draggable Supervisor Hub state & real-time tether coordinates
  const checkpointCardRef = useRef<HTMLDivElement>(null);
  const orbitStageRef = useRef<HTMLDivElement>(null);
  const isCheckpointInView = useInView(checkpointCardRef, { margin: "80px 0px" });
  const isOrbitInView = useInView(orbitStageRef, { margin: "80px 0px" });
  const hubX = useMotionValue(0);
  const hubY = useMotionValue(0);
  const [hubOffset, setHubOffset] = useState({ x: 0, y: 0 });
  const [isDraggingHub, setIsDraggingHub] = useState(false);
  const checkpointTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const unsubX = hubX.on("change", (latest) => {
      setHubOffset((prev) => ({ x: Math.round(latest), y: prev.y }));
    });
    const unsubY = hubY.on("change", (latest) => {
      setHubOffset((prev) => ({ x: prev.x, y: Math.round(latest) }));
    });
    return () => {
      unsubX();
      unsubY();
    };
  }, [hubX, hubY]);

  useEffect(() => {
    return () => {
      if (checkpointTimerRef.current !== null) {
        window.clearTimeout(checkpointTimerRef.current);
      }
    };
  }, []);

  const activeDoc = HARD_PARTS_DOCS[activeDocIndex] ?? HARD_PARTS_DOCS[0];
  const activeTile =
    TOOL_ACTION_TILES.find((t) => t.id === activeTileId) ?? TOOL_ACTION_TILES[0];

  function handleSelectDoc(index: number) {
    setActiveDocIndex(index);
    setParsingState("parsing");
    window.setTimeout(() => setParsingState("ready"), 340);
  }

  function handleApproveCheckpoint() {
    if (checkpointTimerRef.current !== null) {
      window.clearTimeout(checkpointTimerRef.current);
    }
    if (checkpointStage === "committed") {
      setCheckpointStage("paused");
      return;
    }
    setCheckpointStage("resuming");
    checkpointTimerRef.current = window.setTimeout(() => {
      setCheckpointStage("committed");
      checkpointTimerRef.current = null;
    }, 900);
  }

  function handleSimulateCrash() {
    if (checkpointTimerRef.current !== null) {
      window.clearTimeout(checkpointTimerRef.current);
    }
    setCheckpointStage("restarting");
    checkpointTimerRef.current = window.setTimeout(() => {
      setCheckpointStage("paused");
      checkpointTimerRef.current = null;
    }, 1100);
  }

  function handleRecenterHub() {
    animate(hubX, 0, { type: "spring", stiffness: 320, damping: 24 });
    animate(hubY, 0, { type: "spring", stiffness: 320, damping: 24 });
  }

  const hasMovedHub = Math.hypot(hubOffset.x, hubOffset.y) > 8;

  return (
    <section
      id="stack"
      className="border-b border-[var(--border-faint)] bg-[var(--background-base)]"
      aria-labelledby="stack-heading"
    >
      <div className={FULL_BLEED_FRAME}>
        <SectionBeamDivider delaySec={3.2} />
        <GridIntersectionConnectors position="bottom" />
        <SectionIndexBand index="03" total="05" label="Stack & guardrails" />

        {/* Header with Firecrawl-style Radial ASCII Wave */}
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
              id="stack-heading"
              className="text-balance text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[1.1] font-semibold tracking-[-0.035em] text-white"
            >
              Engineering standards &amp; <span className="text-[var(--heat-100)]">stack</span>
            </h2>
            <p className="mx-auto mt-3.5 max-w-[600px] text-[15px] leading-[1.6] text-[#9A9A9A]">
              No drag-and-drop wrappers. Every agent runs on explicit state graphs, typed tool
              servers, hybrid retrieval, and durable Postgres checkpoints.
            </p>
          </RevealBlock>
        </div>

        {/* Clean Semantic Spec Table (Orchestration, Connectivity, Retrieval, Reliability) */}
        <div className="border-b border-[var(--border-faint)] bg-[#090909]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[var(--border-faint)] font-mono text-[11.5px] text-[#737373]">
                  <th className="px-6 py-3.5 font-medium sm:px-8">Layer</th>
                  <th className="px-6 py-3.5 font-medium sm:px-8">Stack</th>
                  <th className="px-6 py-3.5 font-medium sm:px-8">How we use it</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-faint)] text-[14px]">
                {ENGINEERING_STACK_SPECS.map((row, idx) => (
                  <motion.tr
                    key={row.layer}
                    initial={{ opacity: 0, y: 8 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.32, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                    className="group transition-colors hover:bg-[var(--background-lighter)]"
                  >
                    <td className="px-6 py-4 font-semibold whitespace-nowrap text-white sm:px-8">
                      <span className="mr-3 font-mono text-[11px] font-normal text-[#525252] transition-colors group-hover:text-[var(--heat-100)]">
                        0{idx + 1}
                      </span>
                      {row.layer}
                    </td>
                    <td className="px-6 py-4 font-mono text-[13px] whitespace-nowrap text-[var(--heat-100)] sm:px-8">
                      {row.technologies}
                    </td>
                    <td className="px-6 py-4 leading-[1.55] text-[#A3A3A3] transition-colors group-hover:text-[#D4D4D4] sm:px-8">
                      {row.whatItHandles}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2x2 Interactive Architecture Modules */}
        <div className="relative grid grid-cols-1 lg:grid-cols-2">
          <CurvyCorners />

          {/* Card 1: Document Parsing */}
          <div className="flex flex-col justify-between border-b border-[var(--border-faint)] p-6 sm:p-8 lg:border-r">
            <div>
              <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-white">
                Structured document parsing
              </h3>
              <p className="mt-2 max-w-[540px] text-[14px] leading-[1.6] text-[#9A9A9A]">
                Extracts tables, clauses, and page offsets from PDFs, DOCX files, and vendor docs
                into strict JSON ready for citation verification.
              </p>
            </div>

            <div className="mt-6 overflow-hidden rounded-xl border border-[var(--border-faint)] bg-[var(--background-lighter)]">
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

          {/* Card 2: Durable Postgres Checkpoints (Plain-English + Rich Interactive Animation) */}
          <div className="flex flex-col justify-between border-b border-[var(--border-faint)] p-6 sm:p-8">
            <div>
              <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-white">
                Durable Postgres checkpoints
              </h3>
              <p className="mt-2 max-w-[560px] text-[14px] leading-[1.6] text-[#9A9A9A]">
                Before an agent changes a real record—like issuing a refund—it saves its exact
                progress to Postgres and pauses. Even if your server restarts hours later, nothing
                runs twice and nothing executes until a person approves.
              </p>
            </div>

            <div
              ref={checkpointCardRef}
              className="mt-6 flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--border-faint)] bg-[var(--background-lighter)]"
              data-testid="postgres-checkpoint-card"
            >
              {/* Animated 3-Step Pipeline Diagram */}
              <div className="relative px-4 pt-6 pb-5 sm:px-6">
                {/* Connecting Animated Track (GPU-Composited scaleX) */}
                <div
                  className="pointer-events-none absolute top-[50px] right-16 left-16 hidden sm:block"
                  aria-hidden="true"
                >
                  <div className="h-[2px] w-full rounded-full bg-[#242424]" />
                  <motion.div
                    className="absolute top-0 left-0 h-[2px] w-full origin-left rounded-full bg-[var(--heat-100)]"
                    initial={false}
                    animate={{
                      scaleX:
                        checkpointStage === "committed"
                          ? 1
                          : checkpointStage === "resuming"
                            ? 0.85
                            : 0.5,
                    }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  />
                  {/* Traveling Glowing Packet while resuming */}
                  <AnimatePresence>
                    {checkpointStage === "resuming" && (
                      <motion.span
                        key="packet-pulse"
                        initial={{ x: "0%", opacity: 0.4, scale: 0.85 }}
                        animate={{ x: "100%", opacity: 1, scale: 1.15 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.78, ease: "easeInOut" }}
                        className="absolute -top-[4px] left-1/2 h-[10px] w-[46%] origin-left"
                      >
                        <span className="block h-[10px] w-[10px] rounded-full bg-[var(--heat-100)] shadow-[0_0_16px_#FA5D19]" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>

                <div className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-start">
                  {/* Step 1: Saved to Postgres */}
                  <motion.div
                    animate={{
                      borderColor:
                        checkpointStage === "restarting"
                          ? "rgba(250, 93, 25, 0.75)"
                          : "rgba(255, 255, 255, 0.09)",
                    }}
                    className="rounded-lg border bg-[var(--surface)] p-3.5 text-center"
                  >
                    <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-muted)] bg-[var(--background-base)] text-[var(--heat-100)]">
                      <Database size={14} aria-hidden="true" />
                    </div>
                    <p className="mt-2 font-mono text-[11px] font-medium text-white">
                      1. Saved in DB
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[#8E8E8E]">Refund $450 drafted</p>
                  </motion.div>

                  {/* Step 2: Human Pause Gate (Compositor-Only Halo Ring) */}
                  <div className="flex flex-col items-center rounded-lg border border-[var(--heat-40)] bg-[#14100D] p-3.5 text-center">
                    <div className="relative flex h-9 w-9 items-center justify-center">
                      {checkpointStage === "paused" && isCheckpointInView && (
                        <motion.span
                          animate={{ scale: [1, 1.42, 1], opacity: [0.55, 0, 0.55] }}
                          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                          className="pointer-events-none absolute inset-0 rounded-full border border-[var(--heat-100)]"
                          aria-hidden="true"
                        />
                      )}
                      <motion.div
                        animate={
                          checkpointStage === "restarting"
                            ? { rotate: [0, -8, 8, 0], scale: [1, 0.94, 1] }
                            : { rotate: 0, scale: 1 }
                        }
                        transition={{ duration: 0.45 }}
                        className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--heat-100)] bg-[var(--background-base)] text-[var(--heat-100)] shadow-[0_0_16px_rgba(250,93,25,0.28)]"
                      >
                        {checkpointStage === "committed" ? (
                          <Unlock size={15} aria-hidden="true" />
                        ) : (
                          <Lock size={15} aria-hidden="true" />
                        )}
                      </motion.div>
                    </div>
                    <p className="mt-2 font-mono text-[11px] font-medium text-[var(--heat-100)]">
                      {checkpointStage === "paused" && "2. Paused for human"}
                      {checkpointStage === "restarting" && "2. Server restarted"}
                      {checkpointStage === "resuming" && "2. Resuming state..."}
                      {checkpointStage === "committed" && "2. Approved by ops"}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[#A3A3A3]">
                      {checkpointStage === "restarting"
                        ? "Row restored intact"
                        : checkpointStage === "committed"
                          ? "Sign-off recorded"
                          : "Safe to reboot anytime"}
                    </p>
                  </div>

                  {/* Step 3: Executed Once */}
                  <motion.div
                    animate={{
                      borderColor:
                        checkpointStage === "committed"
                          ? "rgba(250, 93, 25, 0.65)"
                          : "rgba(255, 255, 255, 0.08)",
                      backgroundColor:
                        checkpointStage === "committed" ? "#1C120D" : "#171717",
                    }}
                    transition={{ duration: 0.35 }}
                    className="rounded-lg border p-3.5 text-center"
                  >
                    <div
                      className={`mx-auto flex h-7 w-7 items-center justify-center rounded-md border bg-[var(--background-base)] ${
                        checkpointStage === "committed"
                          ? "border-[var(--heat-100)] text-[var(--heat-100)]"
                          : "border-[var(--border-muted)] text-[#737373]"
                      }`}
                    >
                      <CheckCircle2 size={14} aria-hidden="true" />
                    </div>
                    <p className="mt-2 font-mono text-[11px] font-medium text-white">
                      3. Run Once
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[#A3A3A3]">
                      {checkpointStage === "committed"
                        ? "Executed · 200 OK"
                        : checkpointStage === "resuming"
                          ? "Calling Stripe API..."
                          : "Locked until approved"}
                    </p>
                  </motion.div>
                </div>

                {/* Live Postgres Row State Strip */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-faint)] bg-[#0A0A0A] px-3.5 py-2.5 font-mono text-[11.5px]">
                  <span className="text-[#8E8E8E]">
                    postgres.checkpoints · <span className="text-white">row #4092</span>
                  </span>
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={checkpointStage}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                      className={
                        checkpointStage === "committed"
                          ? "text-[#4ADE80]"
                          : "text-[var(--heat-100)]"
                      }
                    >
                      {checkpointStage === "paused" && 'status="paused" · side_effects=0'}
                      {checkpointStage === "restarting" && 'recovered_from_disk=true · side_effects=0'}
                      {checkpointStage === "resuming" && 'status="executing" · key="ref-4092"'}
                      {checkpointStage === "committed" && 'status="committed" · executed_once=true'}
                    </motion.span>
                  </AnimatePresence>
                </div>
              </div>

              {/* Interactive Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-faint)] bg-[#0E0E0E] px-4 py-3.5 sm:px-6">
                <button
                  type="button"
                  onClick={handleSimulateCrash}
                  disabled={checkpointStage === "resuming"}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-faint)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[11.5px] text-[#B3B3B3] transition-colors hover:border-[var(--border-loud)] hover:text-white disabled:opacity-50"
                >
                  <RotateCcw size={12} aria-hidden="true" />
                  <span>Simulate crash</span>
                </button>

                <motion.button
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={handleApproveCheckpoint}
                  disabled={checkpointStage === "resuming"}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[var(--heat-100)] px-3.5 py-1.5 font-mono text-[11.5px] font-medium text-white transition-colors hover:bg-[#FF6B2B] disabled:opacity-70"
                >
                  {checkpointStage === "committed" ? (
                    <>
                      <RotateCcw size={12} aria-hidden="true" />
                      <span>Replay pause</span>
                    </>
                  ) : (
                    <>
                      <Play size={11} fill="currentColor" aria-hidden="true" />
                      <span>
                        {checkpointStage === "resuming" ? "Committing..." : "Approve & resume"}
                      </span>
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </div>

          {/* Card 3: Supervisor & Worker Routing (Movable Draggable Round Orb!) */}
          <div className="flex flex-col justify-between border-b border-[var(--border-faint)] p-6 sm:p-8 lg:border-r lg:border-b-0">
            <div>
              <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-white">
                Supervisor and worker routing
              </h3>
              <p className="mt-2 max-w-[540px] text-[14px] leading-[1.6] text-[#9A9A9A]">
                A typed supervisor delegates tasks across specialized retrieval, diff, and billing
                workers with hard step caps and circuit breakers. Grab the center hub to move it.
              </p>
            </div>

            <div
              ref={orbitStageRef}
              data-testid="draggable-orbit-stage"
              className={`relative mt-6 flex h-68 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-faint)] bg-[var(--background-lighter)] select-none ${
                isOrbitInView ? "" : "[&_*]:[animation-play-state:paused]"
              }`}
            >
              {/* Live Dynamic Tether Lines Connecting Draggable Center Hub to Worker Anchors */}
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                viewBox="-260 -136 520 272"
                preserveAspectRatio="xMidYMid meet"
                aria-hidden="true"
              >
                {[
                  { x: 0, y: -96 },
                  { x: 0, y: 96 },
                  { x: -102, y: 0 },
                  { x: 102, y: 0 },
                ].map((anchor, idx) => (
                  <g key={idx}>
                    <line
                      x1={hubOffset.x}
                      y1={hubOffset.y}
                      x2={anchor.x}
                      y2={anchor.y}
                      stroke={
                        isDraggingHub || hasMovedHub
                          ? "rgba(250, 93, 25, 0.55)"
                          : "rgba(255, 255, 255, 0.1)"
                      }
                      strokeWidth={isDraggingHub || hasMovedHub ? "1.4" : "1"}
                      strokeDasharray="4 4"
                    />
                    {isOrbitInView && (
                      <motion.circle
                        r="2.4"
                        fill="#FA5D19"
                        animate={{
                          cx: [hubOffset.x, anchor.x],
                          cy: [hubOffset.y, anchor.y],
                          opacity: [0, 0.95, 0],
                        }}
                        transition={{
                          duration: 2.1,
                          delay: idx * 0.52,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                      />
                    )}
                  </g>
                ))}
              </svg>

              {/* Outer Worker Orbit */}
              <div className="pointer-events-none relative flex h-48 w-48 items-center justify-center rounded-full border border-[#242424] animate-orbit-spin">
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

              {/* Inner Worker Orbit */}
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

              {/* Subtle Anchor Ring */}
              <div
                className="pointer-events-none absolute h-16 w-16 rounded-full border border-dashed border-[var(--heat-40)]/60"
                aria-hidden="true"
              />

              {/* DRAGGABLE ROUND SUPERVISOR ICON */}
              <motion.div
                drag
                dragConstraints={orbitStageRef}
                dragElastic={0.12}
                dragMomentum={false}
                style={{ x: hubX, y: hubY }}
                whileHover={{ scale: 1.09 }}
                whileDrag={{ scale: 1.14 }}
                onDragStart={() => setIsDraggingHub(true)}
                onDragEnd={() => setIsDraggingHub(false)}
                role="slider"
                aria-label="Draggable supervisor hub icon"
                aria-valuetext={`Position x ${hubOffset.x}, y ${hubOffset.y}`}
                tabIndex={0}
                onKeyDown={(e) => {
                  const step = 16;
                  if (e.key === "ArrowLeft") hubX.set(Math.max(-140, hubX.get() - step));
                  if (e.key === "ArrowRight") hubX.set(Math.min(140, hubX.get() + step));
                  if (e.key === "ArrowUp") hubY.set(Math.max(-85, hubY.get() - step));
                  if (e.key === "ArrowDown") hubY.set(Math.min(85, hubY.get() + step));
                }}
                data-testid="draggable-supervisor-orb"
                className="absolute z-20 flex h-13 w-13 cursor-grab items-center justify-center rounded-full border-2 border-[var(--heat-100)] bg-[var(--background-base)] shadow-[0_0_28px_rgba(250,93,25,0.38)] active:cursor-grabbing"
              >
                <DeepInferenceEmblem size={26} />
              </motion.div>

              {/* Corner Drag Hint & Recenter Control */}
              <div className="pointer-events-none absolute right-3 bottom-2.5 left-3 z-10 flex items-center justify-between font-mono text-[11px] text-[#737373]">
                <span className="inline-flex items-center gap-1.5">
                  <Move size={11} className="text-[var(--heat-100)]" aria-hidden="true" />
                  <span>{isDraggingHub ? "Routing hub active" : "Drag hub to move"}</span>
                </span>
                {hasMovedHub && (
                  <button
                    type="button"
                    onClick={handleRecenterHub}
                    className="pointer-events-auto cursor-pointer rounded border border-[var(--border-muted)] bg-[var(--surface)] px-2 py-0.5 text-[10.5px] text-[#E5E5E5] transition-colors hover:border-[var(--heat-100)] hover:text-white"
                  >
                    Recenter
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Card 4: Explicit Tool Contracts (Audited, Concrete Guardrails & Failure Paths) */}
          <div className="flex flex-col justify-between p-6 sm:p-8">
            <div>
              <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-white">
                Explicit tool contracts
              </h3>
              <p className="mt-2 max-w-[540px] text-[14px] leading-[1.6] text-[#9A9A9A]">
                Every tool an agent can call has a strict input schema, a hard timeout, and a
                defined fallback when something goes wrong. Select any contract below.
              </p>
            </div>

            <div className="mt-6 rounded-xl border border-[var(--border-faint)] bg-[var(--background-lighter)] p-4 sm:p-5">
              <div
                className="mb-4 rounded-lg border border-[var(--border-faint)] bg-[var(--surface)] p-4"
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
                    <p className="text-[13.5px] leading-[1.5] font-medium text-white">
                      {activeTile.detail}
                    </p>
                    <code className="mt-2 block overflow-x-auto rounded border border-[var(--border-faint)] bg-[#0C0C0C] px-2.5 py-1.5 font-mono text-[11.5px] text-[var(--heat-100)]">
                      {activeTile.command}
                    </code>
                    <div className="mt-3 grid grid-cols-1 gap-2 border-t border-[var(--border-faint)] pt-2.5 text-[12px] sm:grid-cols-2">
                      <div>
                        <span className="font-mono text-[10.5px] text-[#737373]">Guardrail: </span>
                        <span className="text-[#D4D4D4]">{activeTile.guardrail}</span>
                      </div>
                      <div>
                        <span className="font-mono text-[10.5px] text-[#737373]">If it fails: </span>
                        <span className="text-[#D4D4D4]">{activeTile.onFailure}</span>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {TOOL_ACTION_TILES.map((tile) => {
                  const Icon = TILE_ICONS[tile.id] ?? Search;
                  const isActive = tile.id === activeTileId;
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => setActiveTileId(tile.id)}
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
                        size={17}
                        className={`relative z-10 ${
                          isActive ? "text-[var(--heat-100)]" : "text-[#A3A3A3]"
                        }`}
                        aria-hidden="true"
                      />
                      <span className="relative z-10 text-[11.5px] font-medium whitespace-nowrap">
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

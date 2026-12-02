export interface PromptSimulationResult {
  mode: "rag" | "monitor" | "approval" | "custom";
  endpoint: string;
  pageTitle: string;
  pageNav: string[];
  pageSummary: string;
  pageAction: string;
  latencyMs: number;
  statusText: string;
  jsonPayload: Record<string, unknown>;
}

const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&*+-/:;<>?@[]^_~";

/**
 * Pure deterministic prompt classifier and simulation payload builder.
 * Produces structured JSON output for the Hero wireframe-to-JSON live demo.
 */
export function runAgentPromptSimulation(rawPrompt: string): PromptSimulationResult {
  const cleaned = rawPrompt.trim();
  const lower = cleaned.toLowerCase();

  if (
    lower.includes("cancel") ||
    lower.includes("contract") ||
    lower.includes("msa") ||
    lower.includes("dpa") ||
    lower.includes("pdf") ||
    lower.includes("clause") ||
    lower.includes("policy")
  ) {
    return {
      mode: "rag",
      endpoint: "POST /v1/rag/query",
      pageTitle: "MSA_2026.pdf · Section 11.2",
      pageNav: ["Definitions", "Term", "Termination", "Exhibit B"],
      pageSummary: "Initial 12-month lock-in. 60 days written notice required after Month 12.",
      pageAction: "Verify citations",
      latencyMs: 440,
      statusText: "Citations Verified",
      jsonPayload: {
        endpoint: "POST /v1/rag/query",
        query: cleaned || "Check early termination clauses in MSA_2026.pdf",
        answer:
          "No early cancellation during Year 1 (Section 11.2, p. 14). 60 days written notice applies after Month 12 (Exhibit B, p. 27).",
        citations: [
          { doc: "MSA_2026.pdf", page: 14, score: 0.94 },
          { doc: "Exhibit_B.pdf", page: 27, score: 0.89 },
        ],
        unsupported_claims: 0,
        verified: true,
      },
    };
  }

  if (
    lower.includes("changelog") ||
    lower.includes("crawl") ||
    lower.includes("monitor") ||
    lower.includes("diff") ||
    lower.includes("stripe") ||
    lower.includes("docs") ||
    lower.includes("web")
  ) {
    return {
      mode: "monitor",
      endpoint: "POST /v1/crawl/diff",
      pageTitle: "stripe.com/docs/upgrades",
      pageNav: ["Overview", "Upgrades", "Webhooks", "API Versions"],
      pageSummary: "SHA-256 mismatch on 1 of 14 watched URLs. Breaking default change isolated.",
      pageAction: "Send diff alert",
      latencyMs: 390,
      statusText: "Diff Extracted",
      jsonPayload: {
        endpoint: "POST /v1/crawl/diff",
        urls_checked: 14,
        unchanged_skipped: 13,
        hash_algorithm: "sha256",
        breaking_change: {
          source: "https://stripe.com/docs/upgrades",
          effective_date: "2027-02-01",
          route: "/v1/payment_intents",
          sha256: "9f2a4c8b",
        },
        alert_sent: "#api-alerts",
      },
    };
  }

  if (
    lower.includes("refund") ||
    lower.includes("invoice") ||
    lower.includes("ticket") ||
    lower.includes("billing") ||
    lower.includes("approv") ||
    lower.includes("charge")
  ) {
    return {
      mode: "approval",
      endpoint: "POST /v1/workflows/hitl",
      pageTitle: "Ticket #T-4092 · Finance Approval",
      pageNav: ["Ledger", "Policy", "Draft Refund", "Audit"],
      pageSummary: "Duplicate $450.00 charge verified 41s apart. Paused at Postgres checkpoint.",
      pageAction: "Await sign-off",
      latencyMs: 375,
      statusText: "Paused for Approval",
      jsonPayload: {
        endpoint: "POST /v1/workflows/hitl",
        ticket_id: "T-4092",
        invoice: "INV-88421",
        duplicate_amount_usd: "450.00",
        idempotency_key: "ref-T4092-v1",
        checkpoint: "thr_4092",
        status: "awaiting_human_approval",
      },
    };
  }

  return {
    mode: "custom",
    endpoint: "POST /v1/agents/run",
    pageTitle: "DeepInference Runtime · Typed Graph",
    pageNav: ["Ingest", "Retrieve", "Validate", "Output"],
    pageSummary: cleaned
      ? `Typed LangGraph run scoped for: ${cleaned.slice(0, 72)}`
      : "Typed LangGraph execution with Pydantic schema checks and step limits.",
    pageAction: "Inspect trace",
    latencyMs: 412,
    statusText: "Trace Completed",
    jsonPayload: {
      endpoint: "POST /v1/agents/run",
      prompt: cleaned || "Inspect production multi-agent workflow trace",
      orchestrator: "langgraph_postgres_v2",
      schema: "StrictVerifiedOutput",
      step_budget: "3/6",
      citations_required: true,
      verified: true,
    },
  };
}

/**
 * Computes a deterministic character-scramble frame for kinetic code/table transitions.
 * Preserves whitespace and newlines so layout never jumps during animation.
 */
export function computeScrambleFrame(target: string, progress: number, seed = 1): string {
  if (progress >= 1 || target.length === 0) {
    return target;
  }
  const clamped = Math.max(0, Math.min(1, progress));
  const revealCount = Math.floor(target.length * clamped);
  let out = "";

  for (let i = 0; i < target.length; i++) {
    const ch = target[i];
    if (i < revealCount || ch === "\n" || ch === " " || ch === "\t") {
      out += ch;
    } else {
      const idx = Math.abs((i * 31 + seed * 17 + Math.floor(clamped * 100)) % SCRAMBLE_GLYPHS.length);
      out += SCRAMBLE_GLYPHS[idx];
    }
  }
  return out;
}

/**
 * Pure calculation for token pruning ratio and clamped visual bar widths.
 */
export function computeTokenReduction(
  rawTokens: number,
  prunedTokens: number,
): {
  rawSafe: number;
  prunedSafe: number;
  savedTokens: number;
  reductionPct: number;
  prunedWidthPct: number;
} {
  const rawSafe = Math.max(0, Math.round(rawTokens));
  const prunedSafe = Math.max(0, Math.min(rawSafe, Math.round(prunedTokens)));
  if (rawSafe === 0) {
    return {
      rawSafe: 0,
      prunedSafe: 0,
      savedTokens: 0,
      reductionPct: 0,
      prunedWidthPct: 0,
    };
  }
  const savedTokens = rawSafe - prunedSafe;
  const reductionPct = Math.round((savedTokens / rawSafe) * 100);
  const prunedWidthPct = Math.max(4, Math.round((prunedSafe / rawSafe) * 100));
  return {
    rawSafe,
    prunedSafe,
    savedTokens,
    reductionPct,
    prunedWidthPct,
  };
}

/**
 * Computes normalized vertical scroll progress in [0, 1] from viewport geometry.
 * Safely handles non-scrollable documents, negative overscroll, overshoot, and non-finite values.
 */
export function computeScrollProgress(
  scrollY: number,
  scrollHeight: number,
  innerHeight: number,
): number {
  if (
    !Number.isFinite(scrollY) ||
    !Number.isFinite(scrollHeight) ||
    !Number.isFinite(innerHeight)
  ) {
    return 0;
  }
  const scrollable = scrollHeight - innerHeight;
  if (scrollable <= 0) {
    return 0;
  }
  const ratio = scrollY / scrollable;
  return Math.max(0, Math.min(1, ratio));
}

export interface ScrollSectionRect {
  id: string;
  top: number;
  height: number;
}

/**
 * Pure scroll-spy resolver: returns the active section ID for the given scroll offset.
 * Returns empty string while the user is above the first tracked section (in the hero).
 * Highlights the final section cleanly when scrolled to the bottom of the document.
 */
export function computeActiveSection(
  sections: ScrollSectionRect[],
  scrollY: number,
  viewportHeight: number,
  documentHeight: number,
  headerOffset = 72,
): string {
  if (
    sections.length === 0 ||
    !Number.isFinite(scrollY) ||
    !Number.isFinite(viewportHeight) ||
    !Number.isFinite(documentHeight)
  ) {
    return "";
  }

  const ordered = [...sections].sort((a, b) => a.top - b.top);
  const clampedScrollY = Math.max(0, scrollY);

  // Near the bottom of the document, snap highlight to the last tracked section
  if (documentHeight > viewportHeight && clampedScrollY + viewportHeight >= documentHeight - 36) {
    return ordered[ordered.length - 1].id;
  }

  const activationOffset = Math.max(headerOffset + 48, Math.round(viewportHeight * 0.28));
  const probeY = clampedScrollY + activationOffset;

  let activeId = "";
  for (const section of ordered) {
    if (probeY >= section.top) {
      activeId = section.id;
    } else {
      break;
    }
  }
  return activeId;
}

/**
 * Distinguishes an intentional click from a pointer drag gesture on floating draggable triggers.
 * Returns true only when total pointer displacement is strictly below the threshold (default 6px).
 */
export function shouldTriggerFabClick(dx: number, dy: number, thresholdPx = 6): boolean {
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || !Number.isFinite(thresholdPx)) {
    return false;
  }
  return Math.hypot(dx, dy) < Math.max(1, thresholdPx);
}

/**
 * Computes safe viewport drag bounds (relative to bottom-right anchor) so a floating
 * action button can move freely across the screen without leaving the visible viewport.
 */
export function computeFloatingDragBounds(
  viewportWidth: number,
  viewportHeight: number,
  buttonWidth: number,
  buttonHeight: number,
  margin = 16,
  topOffset = 76,
): { left: number; right: number; top: number; bottom: number } {
  const safeW = Math.max(320, Number.isFinite(viewportWidth) ? viewportWidth : 1280);
  const safeH = Math.max(400, Number.isFinite(viewportHeight) ? viewportHeight : 720);
  const btnW = Math.max(80, Number.isFinite(buttonWidth) ? buttonWidth : 196);
  const btnH = Math.max(40, Number.isFinite(buttonHeight) ? buttonHeight : 48);

  const maxLeftTravel = Math.max(0, safeW - btnW - margin * 2);
  const maxUpTravel = Math.max(0, safeH - btnH - margin - topOffset);

  return {
    left: -maxLeftTravel,
    right: 0,
    top: -maxUpTravel,
    bottom: 0,
  };
}

export type HeroGlyphVariant =
  | "mosaic"
  | "tree"
  | "crosshair"
  | "waveform"
  | "orbital"
  | "brackets"
  | "circuit"
  | "diamond"
  | "layers"
  | "shield"
  | "dot";

export interface HeroTileState {
  variant: HeroGlyphVariant;
  isHovered: boolean;
  isNeighbor: boolean;
  isWaveHit: boolean;
  isRippleHit: boolean;
  isFeatured: boolean;
}

const CURATED_HERO_GLYPHS: Record<number, HeroGlyphVariant> = {
  1: "brackets",
  4: "circuit",
  6: "layers",
  9: "mosaic",
  11: "waveform",
  14: "orbital",
  24: "diamond",
  26: "layers",
  27: "crosshair",
  37: "shield",
  38: "brackets",
  40: "tree",
  50: "circuit",
  53: "waveform",
  54: "mosaic",
  56: "shield",
  60: "orbital",
  62: "diamond",
  63: "tree",
};

/**
 * Pure deterministic tile resolver for the 13x5 Hero architectural matrix.
 * Computes glyph variant, hover/neighbor adjacency, ambient diagonal sweep,
 * and interactive click-ripple ring state.
 */
export function resolveHeroMatrixTile(
  idx: number,
  cols: number,
  hoveredCell: number | null,
  waveTick: number,
  rippleOrigin: number | null = null,
  rippleRadius = -1,
): HeroTileState {
  const safeCols = Math.max(1, Math.floor(cols));
  const row = Math.floor(idx / safeCols);
  const col = idx % safeCols;

  const isHovered = hoveredCell === idx;
  const isNeighbor =
    hoveredCell !== null &&
    Math.abs(Math.floor(hoveredCell / safeCols) - row) +
      Math.abs((hoveredCell % safeCols) - col) ===
      1;

  const normalizedWave = ((Math.floor(waveTick) % 16) + 16) % 16;
  const isWaveHit = (row + col) % 16 === normalizedWave;

  let isRippleHit = false;
  if (rippleOrigin !== null && rippleRadius >= 0) {
    const oRow = Math.floor(rippleOrigin / safeCols);
    const oCol = rippleOrigin % safeCols;
    const dist = Math.abs(oRow - row) + Math.abs(oCol - col);
    isRippleHit = dist === Math.floor(rippleRadius);
  }

  const curated = CURATED_HERO_GLYPHS[idx];
  const isFeatured = curated !== undefined;

  let variant: HeroGlyphVariant = curated ?? "dot";
  if (isHovered) {
    variant = "mosaic";
  } else if (isRippleHit && !isFeatured) {
    variant = "waveform";
  } else if ((isNeighbor || isWaveHit) && !isFeatured) {
    variant = "crosshair";
  }

  return {
    variant,
    isHovered,
    isNeighbor,
    isWaveHit,
    isRippleHit,
    isFeatured,
  };
}

/**
 * Pure deterministic field evaluator for the Firecrawl-style animated ASCII canvas.
 * Returns normalized intensity in [0, 1] for a given grid cell and time value.
 */
export function computeAsciiWaveIntensity(
  col: number,
  row: number,
  cols: number,
  rows: number,
  time: number,
  mode: "ember" | "radial",
): number {
  if (cols <= 0 || rows <= 0 || !Number.isFinite(time)) {
    return 0;
  }
  const nx = col / Math.max(1, cols - 1);
  const ny = row / Math.max(1, rows - 1);

  if (mode === "ember") {
    // Rising ember curtain strongest along bottom and edges, fading toward top center
    const verticalWeight = Math.pow(ny, 1.35);
    const waveA = Math.sin(nx * 10.5 + time * 1.45 + ny * 3.2);
    const waveB = Math.cos(nx * 18.0 - time * 1.9 + ny * 5.0);
    const combined = (waveA * 0.6 + waveB * 0.4 + 1) * 0.5;
    const edgeLift = 0.42 + 0.58 * Math.abs(nx - 0.5) * 2;
    return Math.max(0, Math.min(1, combined * verticalWeight * edgeLift));
  }

  // Concentric expanding radial wave behind section headers
  const dx = (nx - 0.5) * 2.1;
  const dy = (ny - 0.52) * 1.45;
  const dist = Math.hypot(dx, dy);
  const ring = (Math.sin(dist * 11.5 - time * 1.85) + 1) * 0.5;
  const envelope = Math.exp(-Math.pow((dist - 0.62) * 1.75, 2));
  return Math.max(0, Math.min(1, ring * envelope));
}

/**
 * Computes deterministic cycling typewriter text for an array of sample prompts.
 */
export function computeTypewriterFrame(phrases: readonly string[], tick: number): string {
  if (phrases.length === 0 || !Number.isFinite(tick)) {
    return "";
  }
  const holdSteps = 18;
  const pauseSteps = 5;
  const segments = phrases.map((p) => p.length + holdSteps + Math.ceil(p.length / 2) + pauseSteps);
  const totalCycle = segments.reduce((sum, s) => sum + s, 0);
  if (totalCycle <= 0) return "";

  let cursor = ((Math.floor(tick) % totalCycle) + totalCycle) % totalCycle;
  for (let i = 0; i < phrases.length; i++) {
    const phrase = phrases[i];
    const segLen = segments[i];
    if (cursor < segLen) {
      if (cursor <= phrase.length) {
        return phrase.slice(0, cursor);
      }
      const afterType = cursor - phrase.length;
      if (afterType < holdSteps) {
        return phrase;
      }
      const deleteStep = afterType - holdSteps;
      const remaining = Math.max(0, phrase.length - deleteStep * 2);
      return phrase.slice(0, remaining);
    }
    cursor -= segLen;
  }
  return "";
}



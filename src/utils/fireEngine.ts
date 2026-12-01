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
        tokens_saved_pct: 92,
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

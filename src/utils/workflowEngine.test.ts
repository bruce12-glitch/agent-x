import test from "node:test";
import assert from "node:assert/strict";
import {
  advanceWorkflowStep,
  buildCalBookingUrl,
  buildDirectMailtoUrl,
  computeTraceStats,
  validateScopeBrief,
  type WorkflowStep,
} from "./workflowEngine";

const SAMPLE_STEPS: WorkflowStep[] = [
  {
    id: "s1",
    stage: "Hybrid Retrieve",
    actor: "Retriever",
    durationMs: 140,
    toolCall: "search_hybrid(query='termination clause')",
    payload: '{"top_k": 12, "alpha": 0.55}',
    verification: "12 chunks retrieved across 2 indexes",
    statusLabel: "Grounded",
  },
  {
    id: "s2",
    stage: "Cross-Encoder Rerank",
    actor: "Reranker",
    durationMs: 95,
    toolCall: "rerank_chunks(model='bge-reranker-v2')",
    payload: '{"min_score": 0.72, "keep": 4}',
    verification: "4 spans above 0.72 threshold",
    statusLabel: "Verified",
  },
];

test("advanceWorkflowStep steps sequentially and clamps at completion", () => {
  assert.deepEqual(advanceWorkflowStep(0, 2), { nextIndex: 1, completed: false });
  assert.deepEqual(advanceWorkflowStep(1, 2), { nextIndex: 1, completed: true });
  assert.deepEqual(advanceWorkflowStep(-5, 2), { nextIndex: 1, completed: false });
  assert.deepEqual(advanceWorkflowStep(0, 0), { nextIndex: 0, completed: true });
});

test("computeTraceStats accumulates elapsed duration and step budget percentage", () => {
  const first = computeTraceStats(SAMPLE_STEPS, 0, 8);
  assert.equal(first.completedSteps, 1);
  assert.equal(first.totalElapsedMs, 140);
  assert.equal(first.budgetPct, 13);

  const second = computeTraceStats(SAMPLE_STEPS, 1, 8);
  assert.equal(second.completedSteps, 2);
  assert.equal(second.totalElapsedMs, 235);
  assert.equal(second.budgetPct, 25);
});

test("validateScopeBrief rejects empty or invalid inputs and accepts valid briefs", () => {
  const invalid = validateScopeBrief({
    name: "A",
    email: "not-an-email",
    tier: "Tier 1",
    workflowSummary: "short",
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.workflowSummary);

  const valid = validateScopeBrief({
    name: "Maya Lin",
    email: "maya@acme-ops.io",
    tier: "Tier 2: Copilot + HITL Actions",
    workflowSummary: "Triage vendor invoices from Postgres and pause for Slack approval before ERP write.",
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test("buildCalBookingUrl and buildDirectMailtoUrl encode query parameters cleanly", () => {
  const calUrl = buildCalBookingUrl({
    name: "Maya Lin",
    email: "maya@acme-ops.io",
    tier: "Tier 1: Agentic RAG Core",
    workflowSummary: "Citation search over policy PDFs",
  });
  assert.ok(calUrl.startsWith("https://cal.com/deepinference/20min-scope?"));
  assert.ok(calUrl.includes("name=Maya+Lin"));
  assert.ok(calUrl.includes("email=maya%40acme-ops.io"));

  const mailUrl = buildDirectMailtoUrl({
    name: "Maya Lin",
    tier: "Tier 1: Agentic RAG Core",
  });
  assert.ok(mailUrl.startsWith("mailto:iambruce0012@gmail.com?subject="));
  assert.ok(mailUrl.includes("Tier%201"));
});

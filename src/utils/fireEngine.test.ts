import test from "node:test";
import assert from "node:assert/strict";
import {
  computeScrambleFrame,
  computeTokenReduction,
  runAgentPromptSimulation,
} from "./fireEngine";

test("runAgentPromptSimulation classifies RAG, changelog monitor, approval, and custom prompts", () => {
  const rag = runAgentPromptSimulation("Can Acme cancel our MSA contract early?");
  assert.equal(rag.mode, "rag");
  assert.equal(rag.endpoint, "POST /v1/rag/query");
  assert.equal(rag.jsonPayload.verified, true);

  const monitor = runAgentPromptSimulation("Watch Stripe docs changelog for breaking diffs");
  assert.equal(monitor.mode, "monitor");
  assert.equal(monitor.endpoint, "POST /v1/crawl/diff");

  const approval = runAgentPromptSimulation("Draft refund for duplicate invoice charge #88421");
  assert.equal(approval.mode, "approval");
  assert.equal(approval.jsonPayload.status, "awaiting_human_approval");

  const custom = runAgentPromptSimulation("Summarize weekly warehouse inventory exceptions");
  assert.equal(custom.mode, "custom");
  assert.equal(custom.statusText, "Trace Completed");
});

test("computeScrambleFrame preserves whitespace and resolves identically at progress 1", () => {
  const target = "const app = new DeepInference();\n  return app.query();";
  const mid = computeScrambleFrame(target, 0.5, 3);
  assert.equal(mid.length, target.length);
  assert.equal(mid.includes("\n  "), true);
  assert.equal(computeScrambleFrame(target, 1, 3), target);
  assert.equal(computeScrambleFrame(target, 1.5, 3), target);
  assert.equal(computeScrambleFrame("", 0.2, 1), "");
});

test("computeTokenReduction handles normal and edge-case token counts safely", () => {
  const normal = computeTokenReduction(33441, 2788);
  assert.equal(normal.savedTokens, 30653);
  assert.equal(normal.reductionPct, 92);
  assert.ok(normal.prunedWidthPct >= 4 && normal.prunedWidthPct <= 100);

  const zero = computeTokenReduction(0, 0);
  assert.equal(zero.reductionPct, 0);
  assert.equal(zero.savedTokens, 0);

  const negative = computeTokenReduction(-500, -100);
  assert.equal(negative.rawSafe, 0);
  assert.equal(negative.prunedSafe, 0);

  const oversized = computeTokenReduction(1000, 5000);
  assert.equal(oversized.prunedSafe, 1000);
  assert.equal(oversized.reductionPct, 0);
});

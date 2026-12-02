import test from "node:test";
import assert from "node:assert/strict";
import {
  computeActiveSection,
  computeAsciiWaveIntensity,
  computeFloatingDragBounds,
  computeScrambleFrame,
  computeScrollProgress,
  computeTokenReduction,
  computeTypewriterFrame,
  resolveHeroMatrixTile,
  runAgentPromptSimulation,
  shouldTriggerFabClick,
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

test("computeScrollProgress normalizes scroll position and clamps edge cases", () => {
  assert.equal(computeScrollProgress(0, 3000, 1000), 0);
  assert.equal(computeScrollProgress(1000, 3000, 1000), 0.5);
  assert.equal(computeScrollProgress(2000, 3000, 1000), 1);
  assert.equal(computeScrollProgress(-120, 3000, 1000), 0);
  assert.equal(computeScrollProgress(2500, 3000, 1000), 1);
  assert.equal(computeScrollProgress(100, 800, 900), 0);
  assert.equal(computeScrollProgress(0, 900, 900), 0);
  assert.equal(computeScrollProgress(Number.NaN, 3000, 1000), 0);
});

test("computeActiveSection resolves hero, mid-sections, bottom snap, and edge cases cleanly", () => {
  const sections = [
    { id: "work", top: 900, height: 800 },
    { id: "stack", top: 1800, height: 900 },
    { id: "pricing", top: 2800, height: 700 },
    { id: "faq", top: 3600, height: 600 },
  ];

  assert.equal(computeActiveSection(sections, 0, 900, 4600), "");
  assert.equal(computeActiveSection(sections, 820, 900, 4600), "work");
  assert.equal(computeActiveSection(sections, 1750, 900, 4600), "stack");
  assert.equal(computeActiveSection(sections, 2700, 900, 4600), "pricing");
  assert.equal(computeActiveSection(sections, 3700, 900, 4600), "faq");
  assert.equal(computeActiveSection([], 500, 900, 4600), "");
  assert.equal(computeActiveSection(sections, Number.NaN, 900, 4600), "");
});

test("shouldTriggerFabClick and computeFloatingDragBounds handle drags, clicks, and viewports safely", () => {
  assert.equal(shouldTriggerFabClick(0, 0), true);
  assert.equal(shouldTriggerFabClick(3, 4), true); // distance 5 < 6
  assert.equal(shouldTriggerFabClick(6, 0), false); // dragged >= 6
  assert.equal(shouldTriggerFabClick(-45, 20), false);
  assert.equal(shouldTriggerFabClick(Number.NaN, 0), false);

  const bounds = computeFloatingDragBounds(1440, 900, 210, 48, 20, 76);
  assert.equal(bounds.right, 0);
  assert.equal(bounds.bottom, 0);
  assert.equal(bounds.left, -(1440 - 210 - 40));
  assert.equal(bounds.top, -(900 - 48 - 20 - 76));

  const compact = computeFloatingDragBounds(320, 400, 200, 48, 16, 76);
  assert.ok(compact.left <= 0);
  assert.ok(compact.top <= 0);
});

test("resolveHeroMatrixTile returns curated glyphs, hover overrides, neighbor hits, and ripple rings", () => {
  const curatedOrbital = resolveHeroMatrixTile(14, 13, null, 0);
  assert.equal(curatedOrbital.variant, "orbital");
  assert.equal(curatedOrbital.isFeatured, true);

  const curatedShield = resolveHeroMatrixTile(37, 13, null, 0);
  assert.equal(curatedShield.variant, "shield");

  const hoveredEmpty = resolveHeroMatrixTile(0, 13, 0, 5);
  assert.equal(hoveredEmpty.isHovered, true);
  assert.equal(hoveredEmpty.variant, "mosaic");

  const neighborOfZero = resolveHeroMatrixTile(13, 13, 0, 5);
  assert.equal(neighborOfZero.isNeighbor, true);
  assert.equal(neighborOfZero.variant, "crosshair");

  // Click ripple originating at idx 0 (row 0, col 0) with radius 2 hits idx 2 (row 0, col 2)
  const rippleHit = resolveHeroMatrixTile(2, 13, null, 9, 0, 2);
  assert.equal(rippleHit.isRippleHit, true);
  assert.equal(rippleHit.variant, "waveform");
});

test("computeAsciiWaveIntensity and computeTypewriterFrame stay bounded and deterministic", () => {
  const emberBottom = computeAsciiWaveIntensity(2, 19, 40, 20, 1.2, "ember");
  const emberTop = computeAsciiWaveIntensity(20, 0, 40, 20, 1.2, "ember");
  assert.ok(emberBottom >= 0 && emberBottom <= 1);
  assert.equal(emberTop, 0);

  const radialRing = computeAsciiWaveIntensity(12, 10, 40, 20, 2.5, "radial");
  assert.ok(radialRing >= 0 && radialRing <= 1);
  assert.equal(computeAsciiWaveIntensity(0, 0, 0, 10, 1, "radial"), 0);

  const phrases = ["Check MSA clauses", "Watch Stripe diffs"];
  assert.equal(computeTypewriterFrame(phrases, 0), "");
  assert.equal(computeTypewriterFrame(phrases, 5), "Check");
  assert.equal(computeTypewriterFrame(phrases, phrases[0].length), "Check MSA clauses");
  assert.equal(computeTypewriterFrame([], 10), "");
});



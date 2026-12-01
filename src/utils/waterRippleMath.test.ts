import test from "node:test";
import assert from "node:assert/strict";
import {
  computeButtonGlowVariables,
  isPointInRiverBasin,
  spawnRippleDrop,
  stepRippleSimulation,
} from "./waterRippleMath";

test("isPointInRiverBasin identifies lake water vs sky and out-of-bounds", () => {
  assert.equal(isPointInRiverBasin(0.5, 0.65), true);
  assert.equal(isPointInRiverBasin(0.5, 0.2), false);
  assert.equal(isPointInRiverBasin(-0.1, 0.65), false);
  assert.equal(isPointInRiverBasin(0.5, 0.99), false);
});

test("spawnRippleDrop merges nearby fresh drops and clamps max pool size", () => {
  let drops = spawnRippleDrop([], 0.5, 0.6, 0.4, 3);
  assert.equal(drops.length, 1);

  // Nearby drop merges rather than adding duplicate
  drops = spawnRippleDrop(drops, 0.51, 0.61, 0.8, 3);
  assert.equal(drops.length, 1);
  assert.equal(drops[0].strength, 0.8);

  // Far drops append and obey maxDrops
  drops = spawnRippleDrop(drops, 0.2, 0.7, 0.5, 3);
  drops = spawnRippleDrop(drops, 0.8, 0.7, 0.6, 3);
  drops = spawnRippleDrop(drops, 0.4, 0.8, 0.7, 3);
  assert.equal(drops.length, 3);
});

test("stepRippleSimulation excites and decays smoothly with safe dt clamping", () => {
  const initial = {
    drops: [{ x: 0.5, y: 0.65, age: 0, strength: 0.9 }],
    energy: 0,
    pointerInWater: true,
    pointerUv: { x: 0.5, y: 0.65 },
  };
  const excited = stepRippleSimulation(initial, 0.05);
  assert.ok(excited.energy > 0.15);

  const expired = stepRippleSimulation(
    { ...excited, drops: [{ x: 0.5, y: 0.65, age: 2.55, strength: 0.5 }], pointerInWater: false },
    0.1,
  );
  assert.equal(expired.drops.length, 0);
  assert.ok(expired.energy < excited.energy);
});

test("computeButtonGlowVariables clamps out-of-range energy safely", () => {
  const zero = computeButtonGlowVariables(-1, { x: 0.5, y: 0.5 });
  assert.equal(zero.glowIntensity, "0.000");
  assert.equal(zero.glowSpreadPx, "4px");
  assert.equal(zero.borderAlpha, "0.200");

  const full = computeButtonGlowVariables(2, { x: 1, y: 0.5 });
  assert.equal(full.glowIntensity, "0.900");
  assert.equal(full.glowSpreadPx, "26px");
  assert.equal(full.borderAlpha, "1.000");
});

export interface RippleDrop {
  x: number;
  y: number;
  age: number;
  strength: number;
}

export interface RippleEnergyState {
  drops: RippleDrop[];
  energy: number;
  pointerInWater: boolean;
  pointerUv: { x: number; y: number };
}

/**
 * Determines whether a normalized screen coordinate lies within the alpine lake surface.
 */
export function isPointInRiverBasin(normX: number, screenNormY: number): boolean {
  if (normX < 0 || normX > 1 || screenNormY < 0 || screenNormY > 1) {
    return false;
  }
  const shorelineY = 0.43 + 0.05 * Math.pow(Math.abs(normX - 0.5) * 2, 1.5);
  return screenNormY >= shorelineY && screenNormY <= 0.97;
}

/**
 * Spawns a subtle water ripple drop at (uvX, uvY), merging nearby drops to avoid noisy rings.
 */
export function spawnRippleDrop(
  drops: RippleDrop[],
  uvX: number,
  uvY: number,
  strength: number,
  maxDrops = 6,
): RippleDrop[] {
  const clampedX = Math.max(0, Math.min(1, uvX));
  const clampedY = Math.max(0, Math.min(1, uvY));
  const clampedStrength = Math.max(0.05, Math.min(1.0, strength));

  if (drops.length > 0) {
    const head = drops[0];
    const dist = Math.hypot(head.x - clampedX, head.y - clampedY);
    if (dist < 0.035 && head.age < 0.12) {
      const merged: RippleDrop = {
        x: (head.x + clampedX) * 0.5,
        y: (head.y + clampedY) * 0.5,
        age: head.age * 0.5,
        strength: Math.min(1.0, Math.max(head.strength, clampedStrength)),
      };
      return [merged, ...drops.slice(1, maxDrops)];
    }
  }

  return [
    { x: clampedX, y: clampedY, age: 0, strength: clampedStrength },
    ...drops,
  ].slice(0, maxDrops);
}

/**
 * Advances ripple energy simulation by dt seconds.
 */
export function stepRippleSimulation(
  state: RippleEnergyState,
  dt: number,
  maxAge = 2.6,
): RippleEnergyState {
  const safeDt = Math.max(0, Math.min(0.1, Number.isFinite(dt) ? dt : 0));
  const updatedDrops: RippleDrop[] = [];
  let waveExcitation = 0;

  for (const drop of state.drops) {
    const nextAge = drop.age + safeDt;
    if (nextAge < maxAge) {
      const progress = nextAge / maxAge;
      const envelope = Math.exp(-nextAge * 1.45) * (1 - progress * progress);
      waveExcitation += drop.strength * envelope;
      updatedDrops.push({ ...drop, age: nextAge });
    }
  }

  const touchBoost = state.pointerInWater ? 0.28 : 0;
  const targetEnergy = Math.min(1, waveExcitation * 0.65 + touchBoost);
  const rate = targetEnergy > state.energy ? 9.0 : 2.8;
  const blend = 1 - Math.exp(-rate * safeDt);
  const nextEnergy = state.energy + (targetEnergy - state.energy) * blend;

  return {
    ...state,
    drops: updatedDrops,
    energy: Number.isFinite(nextEnergy) ? Math.max(0, Math.min(1, nextEnergy)) : 0,
  };
}

/**
 * Computes monochrome silver-white optical edge lighting CSS variables for CTA buttons.
 */
export function computeButtonGlowVariables(
  energy: number,
  pointerUv: { x: number; y: number },
): {
  glowIntensity: string;
  glowSpreadPx: string;
  glowAngleDeg: string;
  borderAlpha: string;
} {
  const e = Math.max(0, Math.min(1, Number.isFinite(energy) ? energy : 0));
  const angle = Math.round(
    (Math.atan2(pointerUv.y - 0.5, pointerUv.x - 0.5) * 180) / Math.PI + 180,
  );
  const intensity = (e * 0.9).toFixed(3);
  const spread = Math.round(4 + e * 22);
  const borderAlpha = (0.2 + e * 0.8).toFixed(3);

  return {
    glowIntensity: intensity,
    glowSpreadPx: `${spread}px`,
    glowAngleDeg: `${angle}deg`,
    borderAlpha,
  };
}

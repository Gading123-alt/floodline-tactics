// combat.js — damage preview with every modifier named, so a miss always has a reason.
import { clamp, manhattan } from "../config.js";
import { terrainAt, adjacentEnemies } from "./grid.js";
import { TERRAIN } from "../data/terrain.js";
import { floodDepthAt } from "./flood.js";

export function effectiveRangeMax(state, unit) {
  const onHill = terrainAt(state, unit.col, unit.row) === "hill";
  return unit.rangeMax + (onHill ? TERRAIN.hill.rangeBonus : 0);
}
export function isInAttackRange(state, attacker, target) {
  const dist = manhattan(attacker, target);
  return dist >= attacker.rangeMin && dist <= effectiveRangeMax(state, attacker);
}
export function attackRangeTiles(state, unit) {
  const tiles = [];
  const max = effectiveRangeMax(state, unit);
  for (let row = 0; row < 9; row++) for (let col = 0; col < 12; col++) {
    const dist = Math.abs(col - unit.col) + Math.abs(row - unit.row);
    if (dist >= unit.rangeMin && dist <= max) tiles.push({ col, row });
  }
  return tiles;
}
// Flanking: another ally of the attacker already stands beside the target.
export function isFlanking(state, attacker, target) {
  return adjacentEnemies(state, target).some((u) => u !== attacker && u.team === attacker.team);
}

// The preview the player reads before confirming: damage, hit, crit, and why.
export function previewAttack(state, attacker, target) {
  const notes = [];
  let damage = Math.max(1, attacker.atk - target.def);
  let hit = attacker.hit;
  let crit = attacker.crit + (attacker.critBonus || 0);
  const attackerTerrain = terrainAt(state, attacker.col, attacker.row);
  const targetTerrain = terrainAt(state, target.col, target.row);
  if (attackerTerrain === "hill") { hit += 10; damage += 1; notes.push({ label: "High hill", hit: +10, damage: +1 }); }
  if (targetTerrain === "forest") { hit -= TERRAIN.forest.cover; notes.push({ label: "Pinewood cover", hit: -20, damage: 0 }); }
  if (isFlanking(state, attacker, target)) { hit += 15; damage += 2; crit += 10; notes.push({ label: "Flanking ally", hit: +15, damage: +2 }); }
  const attackerFlood = floodDepthAt(state, attacker.col, attacker.row);
  if (attackerFlood > 0) { hit -= 10; notes.push({ label: "Slick flood footing", hit: -10, damage: 0 }); }
  const targetFlood = floodDepthAt(state, target.col, target.row);
  if (targetFlood > 0) { hit += 10; damage += targetFlood; notes.push({ label: "Target in flood", hit: +10, damage: targetFlood }); }
  if (targetTerrain === "bridge") notes.push({ label: "Dry bridge footing", hit: 0, damage: 0 });
  hit = clamp(hit, 30, 98);
  crit = clamp(crit, 0, 75);
  const worstPenalty = notes.filter((n) => n.hit < 0).sort((a, b) => a.hit - b.hit)[0];
  return {
    damage, hit, crit, notes,
    lethal: damage >= target.hp,
    expected: (damage * hit) / 100,
    missReason: worstPenalty ? worstPenalty.label : "a clean dodge",
    distance: manhattan(attacker, target),
  };
}

export function resolveAttack(state, attacker, target, rng) {
  const preview = previewAttack(state, attacker, target);
  const roll = rng.nextInt(1, 100);
  if (roll > preview.hit) {
    return { hit: false, damage: 0, crit: false, preview, reason: preview.missReason, roll };
  }
  const crit = rng.chance(preview.crit);
  const damage = crit ? Math.round(preview.damage * 1.6) : preview.damage;
  target.hp -= damage;
  attacker.critBonus = 0;
  return { hit: true, damage, crit, preview, roll, killed: target.hp <= 0 };
}

// ai-enemy.js — the enemy brain: chase, flank, shove heroes into flood, avoid deep water.
import { manhattan } from "../config.js";
import { terrainAt, unitAt, teamUnits, lineTiles, crossTiles, neighbours } from "./grid.js";
import { computeMoveRange } from "./pathfinding.js";
import { previewAttack, effectiveRangeMax } from "./combat.js";
import { floodDepthAt } from "./flood.js";
import { abilityOf } from "../data/abilities.js";

export function scoreStandingTile(state, unit, col, row, cautious) {
  let score = 0;
  const depth = floodDepthAt(state, col, row);
  score -= depth === 2 ? (cautious ? 14 : 10) : depth === 1 ? 4 : 0;
  const terrainId = terrainAt(state, col, row);
  if (terrainId === "forest") score += 5;
  if (terrainId === "hill") score += 6;
  if (terrainId === "bridge") score += 4;
  return score;
}

function bestAttackFrom(state, unit, col, row, foes) {
  const savedCol = unit.col, savedRow = unit.row;
  unit.col = col; unit.row = row;
  let best = null;
  for (const foe of foes) {
    const dist = manhattan(unit, foe);
    if (dist < unit.rangeMin || dist > effectiveRangeMax(state, unit)) continue;
    const preview = previewAttack(state, unit, foe);
    let score = preview.expected * 3 + (preview.lethal ? 40 : 0) + (foe.maxHp - foe.hp) * 0.4;
    if (foe.team === "hero" && (foe.classId === "archer" || foe.classId === "tidecaller")) score += 5;
    if (!best || score > best.score) best = { target: foe, preview, score };
  }
  unit.col = savedCol; unit.row = savedRow;
  return best;
}

// Would a shove/charge from here dump the victim into flood, rock or river?
export function pushPayoff(state, unit, victim, distance) {
  const dc = Math.sign(victim.col - unit.col), dr = Math.sign(victim.row - unit.row);
  let col = victim.col, row = victim.row, payoff = 0;
  for (let i = 0; i < distance; i++) {
    const nextCol = col + dc, nextRow = row + dr;
    const terrainId = (nextCol < 0 || nextRow < 0 || nextCol > 11 || nextRow > 8) ? "rock" : terrainAt(state, nextCol, nextRow);
    if (terrainId === "rock" || terrainId === "water" || unitAt(state, nextCol, nextRow)) { payoff += 14; break; }
    col = nextCol; row = nextRow;
  }
  const depth = floodDepthAt(state, col, row);
  payoff += depth === 2 ? 22 : depth === 1 ? 11 : 0;
  return payoff;
}

export function planAbility(state, unit, foes) {
  if (unit.cooldown > 0) return null;
  const ability = abilityOf(unit.ability);
  if (ability.id === "shove") {
    for (const foe of foes) {
      if (manhattan(unit, foe) === 1 && pushPayoff(state, unit, foe, 2) >= 11) {
        return { type: "ability", target: { unit: foe, col: foe.col, row: foe.row }, score: 46 };
      }
    }
  }
  if (ability.id === "piercingCharge") {
    for (const foe of foes) {
      const straight = foe.col === unit.col || foe.row === unit.row;
      const dist = manhattan(unit, foe);
      if (straight && dist >= 1 && dist <= 3 && pushPayoff(state, unit, foe, 1) >= 11) {
        return { type: "ability", target: { unit: foe, col: foe.col, row: foe.row }, score: 44 };
      }
    }
  }
  if (ability.id === "floodline") {
    for (const dir of [{ dc: 1, dr: 0 }, { dc: -1, dr: 0 }, { dc: 0, dr: 1 }, { dc: 0, dr: -1 }]) {
      const tiles = lineTiles(unit, dir.dc, dir.dr, 4);
      const caught = tiles.filter((t) => { const u = unitAt(state, t.col, t.row); return u && u.team !== unit.team; }).length;
      if (caught >= 2) {
        const end = tiles[tiles.length - 1];
        return { type: "ability", target: { col: end.col, row: end.row }, score: 30 + caught * 14 };
      }
    }
  }
  if (ability.id === "arrowRain" || ability.id === "acidFlask") {
    let best = null;
    for (const foe of foes) {
      const dist = manhattan(unit, foe);
      if (dist < ability.rangeMin || dist > ability.rangeMax) continue;
      const caught = crossTiles(foe).filter((t) => { const u = unitAt(state, t.col, t.row); return u && u.team !== unit.team; }).length;
      const coverBonus = ability.id === "acidFlask" && terrainAt(state, foe.col, foe.row) === "forest" ? 10 : 0;
      const score = caught * 18 + coverBonus;
      if (caught >= 2 && (!best || score > best.score)) {
        best = { type: "ability", target: { col: foe.col, row: foe.row }, score };
      }
    }
    return best;
  }
  return null;
}

// Full turn plan: walk somewhere sensible, then attack / use ability / wait.
export function planTurn(state, unit, cautious) {
  const foes = teamUnits(state, unit.team === "hero" ? "enemy" : "hero");
  if (!foes.length) return { path: [], action: { type: "wait" } };
  const range = computeMoveRange(state, unit);
  const options = [{ col: unit.col, row: unit.row, cost: 0, path: [] }, ...range.values()];
  let best = null;
  for (const option of options) {
    const standing = scoreStandingTile(state, unit, option.col, option.row, cautious);
    const attack = bestAttackFrom(state, unit, option.col, option.row, foes);
    const nearestFoe = Math.min(...foes.map((f) => Math.abs(f.col - option.col) + Math.abs(f.row - option.row)));
    let score = standing - option.cost * 0.3;
    let action = { type: "wait" };
    if (attack) { score += attack.score; action = { type: "attack", target: attack.target }; }
    // Late rounds get desperate: crossing deep flood beats camping forever.
    else score -= nearestFoe * (4 + Math.min(7, state.round / 3));
    if (!best || score > best.score) best = { path: option.path, action, score, dest: option };
  }
  // Ability check happens from the destination tile.
  const savedCol = unit.col, savedRow = unit.row;
  unit.col = best.dest.col; unit.row = best.dest.row;
  const abilityPlan = planAbility(state, unit, foes);
  unit.col = savedCol; unit.row = savedRow;
  if (abilityPlan && (best.action.type === "wait" || abilityPlan.score > 40)) {
    best.action = abilityPlan;
  }
  return best;
}
export { neighbours };

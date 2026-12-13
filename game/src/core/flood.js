// flood.js — THE mechanic: every tile a unit leaves floods, and deepens if left again.
import { terrainAt, setTerrain, unitAt } from "./grid.js";
import { TERRAIN } from "../data/terrain.js";

export function floodDepthAt(state, col, row) {
  return state.flood.get(col + "," + row) || 0;
}
export function isFlooded(state, col, row) { return floodDepthAt(state, col, row) > 0; }

// Called for each tile a moving unit steps off. Bridges and rock never flood;
// forest cover drowns (the pines fall, cover is gone for the rest of the battle).
export function floodTileLeftBehind(state, col, row) {
  const terrainId = terrainAt(state, col, row);
  if (!TERRAIN[terrainId].floodable) return 0;
  const key = col + "," + row;
  const depth = Math.min(2, (state.flood.get(key) || 0) + 1);
  state.flood.set(key, depth);
  if (terrainId === "forest") setTerrain(state, col, row, "plain");
  state.floodedCount += 1;
  return depth;
}
export function floodMovePenalty(state, col, row) {
  const depth = floodDepthAt(state, col, row);
  return depth === 2 ? 2 : depth === 1 ? 1 : 0;
}
export function floodEndDamage(depth) { return depth === 2 ? 5 : depth === 1 ? 2 : 0; }

// Ending a turn standing in deep flood: the current drags you one tile south.
export function applyFloodAtTurnEnd(state, unit, events) {
  const depth = floodDepthAt(state, unit.col, unit.row);
  if (depth === 0 || unit.hp <= 0) return;
  const damage = floodEndDamage(depth);
  unit.hp -= damage;
  events.push({ kind: "floodDamage", unit, damage, depth });
  if (depth === 2 && unit.hp > 0) {
    const targetRow = unit.row + 1;
    const blocked = targetRow >= 9 || terrainAt(state, unit.col, targetRow) === "rock" ||
      terrainAt(state, unit.col, targetRow) === "water" || unitAt(state, unit.col, targetRow);
    if (!blocked) {
      floodTileLeftBehind(state, unit.col, unit.row);
      unit.row = targetRow;
      events.push({ kind: "currentPush", unit });
    }
  }
}
export function countFloodedTiles(state) { return state.flood.size; }
export function countDeepTiles(state) {
  let n = 0;
  for (const depth of state.flood.values()) if (depth === 2) n++;
  return n;
}

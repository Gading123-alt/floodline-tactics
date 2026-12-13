// pathfinding.js — Dijkstra movement range honouring terrain cost and flood penalty.
import { COLS, ROWS, tileKey } from "../config.js";
import { terrainAt, unitAt, neighbours } from "./grid.js";
import { TERRAIN } from "../data/terrain.js";
import { floodMovePenalty } from "./flood.js";

export function stepCostInto(state, unit, col, row) {
  const terrainId = terrainAt(state, col, row);
  const base = TERRAIN[terrainId].moveCost;
  if (base >= 99) return Infinity;
  const occupant = unitAt(state, col, row);
  if (occupant && occupant !== unit) return Infinity;
  return base + floodMovePenalty(state, col, row);
}

// Returns a Map key "col,row" -> {col,row,cost,path:[{col,row}...]} within move points.
export function computeMoveRange(state, unit) {
  const best = new Map();
  const startKey = tileKey(unit.col, unit.row);
  best.set(startKey, { col: unit.col, row: unit.row, cost: 0, path: [] });
  const queue = [{ col: unit.col, row: unit.row, cost: 0, path: [] }];
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const current = queue.shift();
    const known = best.get(tileKey(current.col, current.row));
    if (!known || current.cost > known.cost) continue;
    for (const next of neighbours(current.col, current.row)) {
      const step = stepCostInto(state, unit, next.col, next.row);
      if (!Number.isFinite(step)) continue;
      const cost = current.cost + step;
      if (cost > unit.moveLeft) continue;
      const key = tileKey(next.col, next.row);
      if (best.has(key) && best.get(key).cost <= cost) continue;
      const entry = { col: next.col, row: next.row, cost, path: [...current.path, next] };
      best.set(key, entry);
      queue.push(entry);
    }
  }
  best.delete(startKey);
  return best;
}

// Cheapest route ignoring the move budget (for AI approach planning).
export function findApproachPath(state, unit, goalCol, goalRow) {
  const saved = unit.moveLeft;
  unit.moveLeft = 40;
  const range = computeMoveRange(state, unit);
  unit.moveLeft = saved;
  let bestEntry = null, bestScore = Infinity;
  for (const entry of range.values()) {
    const dist = Math.abs(entry.col - goalCol) + Math.abs(entry.row - goalRow);
    const score = dist * 10 + entry.cost;
    if (score < bestScore) { bestScore = score; bestEntry = entry; }
  }
  return bestEntry;
}
export function reachableTilesList(range) { return [...range.values()]; }
export { COLS, ROWS };

// grid.js — board queries: terrain lookup, occupancy, neighbours, lines.
import { COLS, ROWS } from "../config.js";
import { GLYPH_TO_TERRAIN, isPassable } from "../data/terrain.js";

export function buildTerrainGrid(mapRows) {
  return mapRows.map((row) => [...row].map((glyph) => GLYPH_TO_TERRAIN[glyph] || "plain"));
}
export function inBounds(col, row) { return col >= 0 && row >= 0 && col < COLS && row < ROWS; }
export function terrainAt(state, col, row) { return state.terrain[row][col]; }
export function setTerrain(state, col, row, terrainId) {
  state.terrain[row][col] = terrainId;
  state.terrainVersion = (state.terrainVersion || 0) + 1;
}
export function livingUnits(state) { return state.units.filter((u) => u.hp > 0); }
export function unitAt(state, col, row) {
  return state.units.find((u) => u.hp > 0 && u.col === col && u.row === row) || null;
}
export function isTileFree(state, col, row) {
  return inBounds(col, row) && isPassable(terrainAt(state, col, row)) && !unitAt(state, col, row);
}
export const DIRECTIONS = [
  { dc: 1, dr: 0, name: "east" }, { dc: -1, dr: 0, name: "west" },
  { dc: 0, dr: 1, name: "south" }, { dc: 0, dr: -1, name: "north" },
];
export function neighbours(col, row) {
  return DIRECTIONS
    .map((d) => ({ col: col + d.dc, row: row + d.dr }))
    .filter((t) => inBounds(t.col, t.row));
}
export function lineTiles(from, dc, dr, length) {
  const tiles = [];
  for (let i = 1; i <= length; i++) {
    const col = from.col + dc * i, row = from.row + dr * i;
    if (!inBounds(col, row)) break;
    tiles.push({ col, row });
  }
  return tiles;
}
export function crossTiles(center) {
  return [center, ...neighbours(center.col, center.row)];
}
export function directionBetween(from, to) {
  const dc = Math.sign(to.col - from.col), dr = Math.sign(to.row - from.row);
  if (dc !== 0 && dr !== 0) return null; // only straight lines count
  return { dc, dr };
}
export function adjacentEnemies(state, unit) {
  return neighbours(unit.col, unit.row)
    .map((t) => unitAt(state, t.col, t.row))
    .filter((u) => u && u.team !== unit.team);
}
export function teamUnits(state, team) { return livingUnits(state).filter((u) => u.team === team); }

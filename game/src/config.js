// config.js — stage geometry, board layout and the shared colour palette.
export const STAGE_W = 1280;
export const STAGE_H = 720;
export const COLS = 12;
export const ROWS = 9;
export const TILE = 60;
export const BOARD_X = 168;
export const BOARD_Y = 96;
export const BOARD_W = COLS * TILE;
export const BOARD_H = ROWS * TILE;
export const RAIL_X = 12;
export const RAIL_W = 144;
export const PANEL_X = 900;
export const PANEL_W = 368;
export const BANNER_H = 84;
export const BOTTOM_Y = 646;

export const COLORS = {
  ink: "#10222e",
  parchment: "#f3e5c3",
  gold: "#e8b64c",
  goldDark: "#9a742a",
  panel: "rgba(10, 30, 44, 0.92)",
  panelEdge: "#c9a24b",
  hero: "#2e7fd9",
  heroLight: "#8fd0ff",
  enemy: "#c73e3a",
  enemyLight: "#ff9a7a",
  moveFill: "rgba(190, 240, 255, 0.26)",
  moveEdge: "#eaf9ff",
  rangeEdge: "#ff5347",
  floodShallow: "rgba(38, 150, 220, 0.55)",
  floodDeep: "rgba(16, 92, 190, 0.78)",
  good: "#7ee08a",
  bad: "#ff7a6b",
  dim: "#9fc6dd",
};

export function tileCenterX(col) { return BOARD_X + col * TILE + TILE / 2; }
export function tileCenterY(row) { return BOARD_Y + row * TILE + TILE / 2; }
export function tileLeft(col) { return BOARD_X + col * TILE; }
export function tileTop(row) { return BOARD_Y + row * TILE; }
export function pixelToTile(px, py) {
  const col = Math.floor((px - BOARD_X) / TILE);
  const row = Math.floor((py - BOARD_Y) / TILE);
  if (col < 0 || row < 0 || col >= COLS || row >= ROWS) return null;
  return { col, row };
}
export function clamp(value, lo, hi) { return Math.max(lo, Math.min(hi, value)); }
export function manhattan(a, b) { return Math.abs(a.col - b.col) + Math.abs(a.row - b.row); }
export function tileKey(col, row) { return col + "," + row; }

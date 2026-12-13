// board.js — the battlefield: backdrop, terrain, flood, overlays, units, effects.
import { COLS, ROWS, BOARD_X, BOARD_Y, BOARD_W, BOARD_H, TILE } from "../config.js";
import { drawTileBase, drawForest, drawHill, drawRiver, drawBridge, drawBoulder, drawFloodWater } from "./terrain-art.js";
import { drawMoveRange, drawRangeBrackets, drawPathPreview, drawTargetMarker, drawCursorTile, drawAbilityTiles } from "./overlays.js";
import { drawBoardUnit } from "./units.js";
import { drawEffects } from "./particles.js";
import { roundRectPath } from "./text.js";

export function drawBackdrop(ctx, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, "#123a54");
  grad.addColorStop(0.55, "#0b283e");
  grad.addColorStop(1, "#061a2a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  // distant rain streaks and mist bands behind the board
  ctx.strokeStyle = "rgba(170,220,250,0.16)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % 1280;
    const y = ((i * 97 + time * 130) % 760) - 30;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 26); ctx.stroke();
  }
  for (let i = 0; i < 3; i++) {
    const y = 120 + i * 210 + Math.sin(time * 0.5 + i * 2) * 12;
    const mist = ctx.createLinearGradient(0, y - 34, 0, y + 34);
    mist.addColorStop(0, "rgba(190,230,250,0)");
    mist.addColorStop(0.5, "rgba(190,230,250,0.07)");
    mist.addColorStop(1, "rgba(190,230,250,0)");
    ctx.fillStyle = mist;
    ctx.fillRect(0, y - 34, 1280, 68);
  }
}

export function drawBoardFrame(ctx) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  roundRectPath(ctx, BOARD_X - 8, BOARD_Y - 8, BOARD_W + 16, BOARD_H + 16, 14);
  ctx.fillStyle = "#0e2c42";
  ctx.fill();
  ctx.restore();
  roundRectPath(ctx, BOARD_X - 8, BOARD_Y - 8, BOARD_W + 16, BOARD_H + 16, 14);
  ctx.strokeStyle = "#c9a24b";
  ctx.lineWidth = 3;
  ctx.stroke();
}

// Static terrain is painted once to an offscreen layer and repainted only when
// terrain actually changes (forest drowned or melted) — flood and river stay animated.
let staticLayer = null;
function terrainLayer(state) {
  const version = state.terrainVersion || 0;
  if (staticLayer && staticLayer.state === state && staticLayer.version === version) {
    return staticLayer.canvas;
  }
  const canvas = document.createElement("canvas");
  canvas.width = 1280; canvas.height = 720;
  const layer = canvas.getContext("2d");
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      drawTileBase(layer, col, row, state.terrain[row][col]);
    }
  }
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const terrainId = state.terrain[row][col];
      if (terrainId === "forest") drawForest(layer, col, row);
      else if (terrainId === "hill") drawHill(layer, col, row);
      else if (terrainId === "bridge") drawBridge(layer, col, row);
      else if (terrainId === "rock") drawBoulder(layer, col, row);
    }
  }
  staticLayer = { state, version, canvas };
  return canvas;
}

export function drawBattlefield(ctx, state, view, fx, time) {
  drawBoardFrame(ctx);
  ctx.drawImage(terrainLayer(state), 0, 0);
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      if (state.terrain[row][col] === "water") drawRiver(ctx, col, row, time);
    }
  }
  for (const [key, depth] of state.flood.entries()) {
    const [col, row] = key.split(",").map(Number);
    drawFloodWater(ctx, col, row, depth, time);
  }
  for (const flash of fx.flashes) {
    const alpha = 0.55 * (1 - flash.life / flash.maxLife);
    ctx.fillStyle = flash.color;
    ctx.globalAlpha = alpha;
    ctx.fillRect(BOARD_X + flash.col * TILE, BOARD_Y + flash.row * TILE, TILE, TILE - 5);
    ctx.globalAlpha = 1;
  }
  if (view.moveRange) drawMoveRange(ctx, view.moveRange, time);
  if (view.abilityTiles) drawAbilityTiles(ctx, view.abilityTiles, time);
  if (view.rangeTiles) drawRangeBrackets(ctx, view.rangeTiles, time);
  if (view.hoverPath && view.active) drawPathPreview(ctx, view.active, view.hoverPath);
  if (view.cursor) drawCursorTile(ctx, view.cursor.col, view.cursor.row);
  // units back-to-front so southern figures overlap northern ones naturally
  const sorted = state.units.filter((u) => u.hp > 0).slice().sort((a, b) => a.drawY - b.drawY);
  for (const unit of sorted) {
    drawBoardUnit(ctx, unit, time, { active: view.active === unit, still: view.still });
  }
  if (view.previewTarget) {
    drawTargetMarker(ctx, view.previewTarget.col, view.previewTarget.row, time, null);
  }
  drawEffects(ctx, fx);
}

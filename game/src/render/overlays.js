// overlays.js — move range, attack brackets, path preview and target markers that never hide the board.
import { TILE, tileLeft, tileTop, tileCenterX, tileCenterY, COLORS } from "../config.js";
import { drawText } from "./text.js";

export function drawMoveRange(ctx, range, time) {
  for (const entry of range.values()) {
    const x = tileLeft(entry.col), y = tileTop(entry.row);
    ctx.fillStyle = COLORS.moveFill;
    ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 9);
    ctx.strokeStyle = COLORS.moveEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 2.5, y + 2.5, TILE - 5, TILE - 10);
    // cost pips: how many move points this tile eats (flood makes it pricey)
    ctx.fillStyle = "rgba(230,248,255,0.95)";
    for (let i = 0; i < Math.min(6, entry.cost); i++) {
      ctx.beginPath(); ctx.arc(x + 9 + i * 8, y + TILE - 14, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// Attack range as corner brackets only — the terrain and units stay fully visible.
export function drawRangeBrackets(ctx, tiles, time) {
  ctx.strokeStyle = COLORS.rangeEdge;
  ctx.lineWidth = 3.4;
  ctx.lineCap = "round";
  const inset = 4 + Math.sin(time * 4) * 1.2;
  const arm = 13;
  for (const tile of tiles) {
    const x = tileLeft(tile.col), y = tileTop(tile.row);
    const corners = [
      [x + inset, y + inset, 1, 1], [x + TILE - inset, y + inset, -1, 1],
      [x + inset, y + TILE - 5 - inset, 1, -1], [x + TILE - inset, y + TILE - 5 - inset, -1, -1],
    ];
    for (const [cx, cy, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx + arm * sx, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + arm * sy);
      ctx.stroke();
    }
  }
}

export function drawPathPreview(ctx, unit, path) {
  if (!path || !path.length) return;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.setLineDash([2, 9]);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(tileCenterX(unit.col), tileCenterY(unit.row) + 14);
  for (const tile of path) ctx.lineTo(tileCenterX(tile.col), tileCenterY(tile.row) + 14);
  ctx.stroke();
  ctx.setLineDash([]);
  const end = path[path.length - 1];
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(tileCenterX(end.col), tileCenterY(end.row) + 14, 6, 0, Math.PI * 2); ctx.fill();
  drawText(ctx, "floods behind you!", tileCenterX(end.col), tileTop(end.row) - 6, 13, "#bfeaff", "center");
}

export function drawTargetMarker(ctx, col, row, time, label) {
  const cx = tileCenterX(col), cy = tileCenterY(row);
  ctx.strokeStyle = "#ffd75e";
  ctx.lineWidth = 3.4;
  const r = 26 + Math.sin(time * 6) * 3;
  ctx.beginPath(); ctx.arc(cx, cy - 6, r, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - r - 8, cy - 6); ctx.lineTo(cx - r + 6, cy - 6);
  ctx.moveTo(cx + r - 6, cy - 6); ctx.lineTo(cx + r + 8, cy - 6);
  ctx.moveTo(cx, cy - 6 - r - 8); ctx.lineTo(cx, cy - 6 - r + 6);
  ctx.stroke();
  if (label) drawText(ctx, label, cx, cy - 66, 15, "#ffd75e", "center");
}

export function drawCursorTile(ctx, col, row) {
  const x = tileLeft(col), y = tileTop(row);
  ctx.strokeStyle = "rgba(255,255,255,0.95)";
  ctx.lineWidth = 2.6;
  ctx.setLineDash([7, 5]);
  ctx.strokeRect(x + 1.5, y + 1.5, TILE - 3, TILE - 8);
  ctx.setLineDash([]);
}

export function drawAbilityTiles(ctx, tiles, time) {
  for (const tile of tiles) {
    const x = tileLeft(tile.col), y = tileTop(tile.row);
    ctx.fillStyle = "rgba(255, 190, 60, 0.30)";
    ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 9);
    ctx.strokeStyle = "#ffc83c";
    ctx.lineWidth = 2.4;
    ctx.strokeRect(x + 2.5, y + 2.5, TILE - 5, TILE - 10);
  }
}

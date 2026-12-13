// terrain-art.js — procedural tile painting: pines, hills, river waves, planks, boulders, flood.
import { TILE, tileLeft, tileTop } from "../config.js";
import { TERRAIN } from "../data/terrain.js";
import { tileHash } from "../core/rng.js";

export function drawTileBase(ctx, col, row, terrainId) {
  const x = tileLeft(col), y = tileTop(row);
  const t = TERRAIN[terrainId];
  // extruded south edge gives the board its pseudo-3D thickness
  ctx.fillStyle = t.edge;
  ctx.fillRect(x, y + TILE - 6, TILE, 6);
  const grad = ctx.createLinearGradient(x, y, x + TILE, y + TILE);
  grad.addColorStop(0, t.topLight);
  grad.addColorStop(1, t.top);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, TILE, TILE - 5);
  // procedural speckle texture, stable per tile
  for (let i = 0; i < 14; i++) {
    const sx = x + 4 + tileHash(col, row, i) * (TILE - 8);
    const sy = y + 4 + tileHash(col, row, i + 40) * (TILE - 14);
    ctx.fillStyle = tileHash(col, row, i + 80) < 0.5 ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.10)";
    ctx.fillRect(sx, sy, 3, 2);
  }
  ctx.strokeStyle = "rgba(16,34,46,0.35)";
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 6);
}

function drawPine(ctx, cx, baseY, scale, shade) {
  ctx.fillStyle = "#5a4028";
  ctx.fillRect(cx - 2.5 * scale, baseY - 8 * scale, 5 * scale, 9 * scale);
  for (let layer = 0; layer < 3; layer++) {
    const w = (26 - layer * 6) * scale;
    const topY = baseY - (16 + layer * 13) * scale;
    ctx.fillStyle = layer % 2 ? shade : "#2e5c34";
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, topY + 16 * scale);
    ctx.lineTo(cx, topY - 8 * scale);
    ctx.lineTo(cx + w / 2, topY + 16 * scale);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.beginPath(); ctx.arc(cx, baseY - 48 * scale, 2.4 * scale, 0, Math.PI * 2); ctx.fill();
}
export function drawForest(ctx, col, row) {
  const x = tileLeft(col), y = tileTop(row);
  drawPine(ctx, x + 16, y + 50, 0.78, "#3a7040");
  drawPine(ctx, x + 42, y + 52, 0.92, "#35663a");
  drawPine(ctx, x + 29, y + 40, 0.62, "#44804a");
}
export function drawHill(ctx, col, row) {
  const x = tileLeft(col), y = tileTop(row);
  ctx.fillStyle = "#9a7c44";
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 50);
  ctx.quadraticCurveTo(x + 30, y + 2, x + 56, y + 50);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c8a862";
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 48);
  ctx.quadraticCurveTo(x + 30, y + 12, x + 46, y + 48);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(90,64,32,0.55)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x + 30, y + 34, 12, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.fillStyle = "#e8d8a8";
  ctx.beginPath(); ctx.arc(x + 30, y + 20, 4, 0, Math.PI * 2); ctx.fill();
}
export function drawWaveLines(ctx, x, y, time, color, count = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const wy = y + 12 + i * 16;
    const phase = time * 2.2 + i * 1.7 + x * 0.05;
    ctx.beginPath();
    for (let px = 6; px <= TILE - 6; px += 4) {
      const py = wy + Math.sin(phase + px * 0.22) * 3;
      if (px === 6) ctx.moveTo(x + px, py); else ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
}
export function drawRiver(ctx, col, row, time) {
  const x = tileLeft(col), y = tileTop(row);
  drawWaveLines(ctx, x, y, time, "rgba(190,235,255,0.75)");
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  for (let i = 0; i < 5; i++) {
    const fx = x + 8 + tileHash(col, row, i + 7) * 44;
    const fy = y + 8 + ((tileHash(col, row, i + 21) * 40 + time * 14) % 44);
    ctx.fillRect(fx, fy, 5, 2);
  }
}
export function drawBridge(ctx, col, row) {
  const x = tileLeft(col), y = tileTop(row);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? "#b58a56" : "#c49c66";
    ctx.fillRect(x + 2, y + 3 + i * 11, TILE - 4, 9);
    ctx.strokeStyle = "rgba(80,54,28,0.6)"; ctx.lineWidth = 1;
    ctx.strokeRect(x + 2.5, y + 3.5 + i * 11, TILE - 5, 8);
  }
  ctx.fillStyle = "#6e522e";
  ctx.fillRect(x, y, 5, TILE - 5); ctx.fillRect(x + TILE - 5, y, 5, TILE - 5);
  ctx.fillStyle = "#e8d8a8";
  for (const nx of [x + 10, x + TILE - 12]) for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.arc(nx, y + 7 + i * 11, 1.8, 0, Math.PI * 2); ctx.fill();
  }
}
export function drawBoulder(ctx, col, row) {
  const x = tileLeft(col), y = tileTop(row);
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath(); ctx.ellipse(x + 30, y + 50, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
  const rock = (ox, oy, s, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x + ox - 20 * s, y + oy);
    ctx.lineTo(x + ox - 12 * s, y + oy - 24 * s);
    ctx.lineTo(x + ox + 2 * s, y + oy - 34 * s);
    ctx.lineTo(x + ox + 18 * s, y + oy - 18 * s);
    ctx.lineTo(x + ox + 20 * s, y + oy);
    ctx.closePath(); ctx.fill();
  };
  rock(30, 52, 1.05, "#767c86");
  rock(22, 52, 0.8, "#969da8");
  ctx.strokeStyle = "rgba(40,44,52,0.6)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 24, y + 24); ctx.lineTo(x + 30, y + 38); ctx.lineTo(x + 26, y + 48); ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath(); ctx.moveTo(x + 18, y + 30); ctx.lineTo(x + 30, y + 18); ctx.lineTo(x + 34, y + 30); ctx.closePath(); ctx.fill();
}

// Flood water over a tile: translucent so the drowned terrain still reads underneath.
export function drawFloodWater(ctx, col, row, depth, time) {
  const x = tileLeft(col), y = tileTop(row);
  ctx.fillStyle = depth === 2 ? "rgba(14,86,186,0.80)" : "rgba(40,152,222,0.55)";
  ctx.fillRect(x, y, TILE, TILE - 5);
  drawWaveLines(ctx, x, y + 2, time + col * 0.4, depth === 2 ? "rgba(170,225,255,0.95)" : "rgba(215,245,255,0.9)", depth === 2 ? 3 : 2);
  ctx.strokeStyle = depth === 2 ? "#8fd4ff" : "rgba(190,235,255,0.8)";
  ctx.lineWidth = depth === 2 ? 3 : 2;
  ctx.strokeRect(x + 1.5, y + 1.5, TILE - 3, TILE - 8);
  if (depth === 2) {
    // downstream current arrow: deep water drags you south
    ctx.fillStyle = "#dff4ff";
    ctx.beginPath();
    ctx.moveTo(x + 24, y + 42); ctx.lineTo(x + 36, y + 42); ctx.lineTo(x + 30, y + 52);
    ctx.closePath(); ctx.fill();
  }
}

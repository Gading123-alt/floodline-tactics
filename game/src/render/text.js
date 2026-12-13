// text.js — canvas text and panel helpers shared by every renderer.
import { COLORS } from "../config.js";

export function drawText(ctx, text, x, y, size, color, align = "left", weight = "bold") {
  ctx.font = weight + " " + size + "px Georgia, 'Times New Roman', serif";
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
export function drawOutlinedText(ctx, text, x, y, size, fill, align = "center") {
  ctx.font = "900 " + size + "px Georgia, 'Times New Roman', serif";
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.lineWidth = Math.max(3, size / 7);
  ctx.strokeStyle = "rgba(6, 24, 38, 0.92)";
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}
export function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function drawPanel(ctx, x, y, w, h, title) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  roundRectPath(ctx, x, y, w, h, 12);
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, "rgba(18, 48, 70, 0.96)");
  grad.addColorStop(1, "rgba(8, 26, 40, 0.96)");
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
  roundRectPath(ctx, x, y, w, h, 12);
  ctx.strokeStyle = COLORS.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  if (title) {
    drawText(ctx, title, x + 14, y + 20, 15, COLORS.gold, "left");
    ctx.strokeStyle = "rgba(201,162,75,0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x + 12, y + 34); ctx.lineTo(x + w - 12, y + 34); ctx.stroke();
  }
}
export function wrapText(ctx, text, x, y, maxWidth, lineHeight, size, color, align = "left") {
  ctx.font = "bold " + size + "px Georgia, serif";
  const words = text.split(" ");
  let line = "", cursorY = y;
  for (const word of words) {
    const trial = line ? line + " " + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      drawText(ctx, line, x, cursorY, size, color, align);
      line = word; cursorY += lineHeight;
    } else line = trial;
  }
  if (line) drawText(ctx, line, x, cursorY, size, color, align);
  return cursorY + lineHeight;
}
export function drawHpBar(ctx, x, y, w, hp, maxHp, team) {
  const ratio = Math.max(0, hp / maxHp);
  roundRectPath(ctx, x, y, w, 9, 4);
  ctx.fillStyle = "rgba(0,0,0,0.65)"; ctx.fill();
  if (ratio > 0) {
    roundRectPath(ctx, x + 1, y + 1, (w - 2) * ratio, 7, 3);
    ctx.fillStyle = ratio > 0.5 ? "#58d06a" : ratio > 0.25 ? "#e8b64c" : "#e84c3c";
    ctx.fill();
  }
  ctx.strokeStyle = team === "hero" ? "rgba(143,208,255,0.8)" : "rgba(255,154,122,0.8)";
  ctx.lineWidth = 1;
  roundRectPath(ctx, x, y, w, 9, 4); ctx.stroke();
}

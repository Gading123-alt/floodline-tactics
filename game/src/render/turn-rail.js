// turn-rail.js — left rail: initiative order with portraits, HP and who already acted.
import { RAIL_X, RAIL_W, COLORS } from "../config.js";
import { drawPanel, drawText, drawHpBar, roundRectPath } from "./text.js";
import { drawUnitFigure } from "./units.js";
import { unitById } from "../core/turn-order.js";

export function drawTurnRail(ctx, state, view, time) {
  drawPanel(ctx, RAIL_X, 96, RAIL_W, 540, "TURN ORDER");
  let y = 136;
  const ids = state.queue;
  for (let i = 0; i < ids.length && y < 600; i++) {
    const unit = unitById(state, ids[i]);
    if (!unit) continue;
    const isActive = i === state.queueIndex && unit.hp > 0;
    const isDone = i < state.queueIndex || unit.hp <= 0;
    const rowH = isActive ? 50 : 33;
    roundRectPath(ctx, RAIL_X + 8, y, RAIL_W - 16, rowH - 4, 8);
    ctx.fillStyle = isActive ? "rgba(232,182,76,0.30)" : unit.team === "hero" ? "rgba(46,127,217,0.20)" : "rgba(199,62,58,0.20)";
    ctx.fill();
    if (isActive) {
      ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 2.4; ctx.stroke();
    }
    ctx.save();
    if (isDone) ctx.globalAlpha = 0.38;
    // portrait medallion with the unit's own silhouette
    ctx.beginPath(); ctx.arc(RAIL_X + 30, y + rowH / 2 - 2, isActive ? 20 : 15, 0, Math.PI * 2);
    ctx.fillStyle = unit.team === "hero" ? "#173f63" : "#4a1e1c"; ctx.fill();
    ctx.strokeStyle = unit.team === "hero" ? COLORS.heroLight : COLORS.enemyLight;
    ctx.lineWidth = 2; ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(RAIL_X + 30, y + rowH / 2 - 2, isActive ? 19 : 14, 0, Math.PI * 2); ctx.clip();
    drawUnitFigure(ctx, unit, RAIL_X + 30, y + rowH - 6, isActive ? 0.52 : 0.4, time);
    ctx.restore();
    drawText(ctx, unit.name, RAIL_X + 56, y + 15, isActive ? 16 : 13.5, isActive ? "#ffffff" : COLORS.parchment, "left");
    drawHpBar(ctx, RAIL_X + 56, y + (isActive ? 26 : 23), 72, Math.max(0, unit.hp), unit.maxHp, unit.team);
    drawText(ctx, Math.max(0, unit.hp) + "", RAIL_X + RAIL_W - 12, y + 15, 13, COLORS.dim, "right");
    if (isActive) drawText(ctx, unit.team === "hero" ? "▶ YOUR MOVE" : "▶ ENEMY TURN", RAIL_X + 56, y + 41, 12, COLORS.gold, "left");
    ctx.restore();
    y += rowH;
  }
  // flood meter at the rail foot: how much of the map is already underwater
  const flooded = state.flood.size;
  drawText(ctx, "FLOODED TILES", RAIL_X + RAIL_W / 2, 600, 11.5, COLORS.dim, "center");
  drawText(ctx, flooded + " / 108", RAIL_X + RAIL_W / 2, 620, 19, "#7fd4ff", "center");
}

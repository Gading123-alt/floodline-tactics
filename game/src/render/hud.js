// hud.js — top banner with the slogan, right panel (unit card, damage preview, log), buttons.
import { PANEL_X, PANEL_W, BOTTOM_Y, COLORS } from "../config.js";
import { drawPanel, drawText, drawOutlinedText, drawHpBar, wrapText, roundRectPath } from "./text.js";
import { drawUnitFigure } from "./units.js";
import { abilityOf } from "../data/abilities.js";
import { TERRAIN } from "../data/terrain.js";
import { terrainAt } from "../core/grid.js";
import { floodDepthAt } from "../core/flood.js";
import { countDeepTiles } from "../core/flood.js";

export function drawBanner(ctx, state, view) {
  const grad = ctx.createLinearGradient(0, 0, 0, 84);
  grad.addColorStop(0, "rgba(16,52,78,0.97)");
  grad.addColorStop(1, "rgba(8,30,48,0.97)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 84);
  ctx.fillStyle = COLORS.gold;
  ctx.fillRect(0, 82, 1280, 3);
  drawOutlinedText(ctx, "FLOODLINE TACTICS", 24, 30, 37, "#bfeaff", "left");
  drawText(ctx, "Mission " + state.mission.id + " · " + state.mission.name + " · " + state.mission.place,
    26, 64, 16, COLORS.dim, "left");
  drawOutlinedText(ctx, "EVERY TILE YOU LEAVE FLOODS", 1256, 34, 34, COLORS.gold, "right");
  drawText(ctx, state.mission.objective + "   ·   Round " + state.round +
    "   ·   Deep flood: " + countDeepTiles(state) + " tiles",
    1256, 66, 16, COLORS.parchment, "right");
  if (view.bannerText) {
    const w = 620, centerX = 528; // centred over the board, clear of both side panels
    roundRectPath(ctx, centerX - w / 2, 92, w, 46, 12);
    ctx.fillStyle = "rgba(8,30,48,0.92)"; ctx.fill();
    ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 2.4; ctx.stroke();
    drawOutlinedText(ctx, view.bannerText, centerX, 115, 26, view.bannerColor || "#ffffff", "center");
  }
}

function drawUnitCard(ctx, state, unit, y) {
  drawPanel(ctx, PANEL_X, y, PANEL_W, 148, unit.team === "hero" ? "ACTIVE HERO" : "ENEMY");
  ctx.beginPath(); ctx.arc(PANEL_X + 52, y + 86, 40, 0, Math.PI * 2);
  ctx.fillStyle = unit.team === "hero" ? "#173f63" : "#4a1e1c"; ctx.fill();
  ctx.strokeStyle = unit.team === "hero" ? COLORS.heroLight : COLORS.enemyLight;
  ctx.lineWidth = 2.4; ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.arc(PANEL_X + 52, y + 86, 39, 0, Math.PI * 2); ctx.clip();
  drawUnitFigure(ctx, unit, PANEL_X + 52, y + 128, 0.95, 0);
  ctx.restore();
  drawText(ctx, unit.name, PANEL_X + 106, y + 52, 25, "#ffffff", "left");
  drawText(ctx, unit.title, PANEL_X + 106, y + 76, 14.5, COLORS.dim, "left");
  drawHpBar(ctx, PANEL_X + 106, y + 90, 180, Math.max(0, unit.hp), unit.maxHp, unit.team);
  drawText(ctx, "HP " + Math.max(0, unit.hp) + "/" + unit.maxHp, PANEL_X + 294, y + 94, 15, COLORS.parchment, "left");
  const terrainId = terrainAt(state, unit.col, unit.row);
  const depth = floodDepthAt(state, unit.col, unit.row);
  const ground = TERRAIN[terrainId].name + (depth === 2 ? " · DEEP FLOOD!" : depth === 1 ? " · flooded" : " · dry");
  drawText(ctx, "Move " + unit.moveLeft + "/" + unit.move + "   Range " + unit.rangeMin + "–" + unit.rangeMax +
    "   ATK " + unit.atk + "  DEF " + unit.def, PANEL_X + 106, y + 116, 15, COLORS.parchment, "left");
  drawText(ctx, "Standing: " + ground, PANEL_X + 106, y + 136, 14.5,
    depth ? "#7fd4ff" : COLORS.dim, "left");
  return y + 158;
}

export function drawDamagePreview(ctx, preview, attacker, target, y) {
  drawPanel(ctx, PANEL_X, y, PANEL_W, 196, "DAMAGE PREVIEW — click target again to strike");
  drawText(ctx, attacker.name + "  ➤  " + target.name, PANEL_X + 16, y + 56, 21, "#ffffff", "left");
  drawOutlinedText(ctx, preview.damage + "", PANEL_X + 58, y + 104, 52, COLORS.gold, "center");
  drawText(ctx, "DAMAGE", PANEL_X + 58, y + 136, 13, COLORS.dim, "center");
  drawOutlinedText(ctx, preview.hit + "%", PANEL_X + 168, y + 104, 44,
    preview.hit >= 75 ? COLORS.good : preview.hit >= 55 ? COLORS.gold : COLORS.bad, "center");
  drawText(ctx, "HIT CHANCE", PANEL_X + 168, y + 136, 13, COLORS.dim, "center");
  drawOutlinedText(ctx, preview.crit + "%", PANEL_X + 272, y + 104, 44, "#ff9a5e", "center");
  drawText(ctx, "CRITICAL", PANEL_X + 272, y + 136, 13, COLORS.dim, "center");
  let noteY = y + 158;
  if (preview.lethal) {
    drawText(ctx, "☠ LETHAL — this strike defeats " + target.name + "!", PANEL_X + 16, noteY, 16, COLORS.bad, "left");
    noteY += 20;
  }
  for (const note of preview.notes.slice(0, 3)) {
    const sign = note.hit > 0 ? "+" : "";
    drawText(ctx, "• " + note.label + "  (" + sign + note.hit + " hit" +
      (note.damage ? ", +" + note.damage + " dmg" : "") + ")",
      PANEL_X + 16, noteY, 14.5, note.hit < 0 ? COLORS.bad : COLORS.good, "left");
    noteY += 19;
  }
  if (!preview.notes.length) {
    drawText(ctx, "• Clean shot. A miss would be " + preview.missReason + ".", PANEL_X + 16, noteY, 14.5, COLORS.dim, "left");
  }
  return y + 206;
}

function drawAbilityCard(ctx, unit, y) {
  const ability = abilityOf(unit.ability);
  drawPanel(ctx, PANEL_X, y, PANEL_W, 104, unit.team === "hero" ? "SIGNATURE ABILITY  [Q]" : "ENEMY SIGNATURE — beware");
  const ready = unit.cooldown === 0;
  drawText(ctx, ability.icon + "  " + ability.name, PANEL_X + 16, y + 56, 21,
    ready ? COLORS.gold : COLORS.dim, "left");
  drawText(ctx, ready ? "READY" : "cooldown " + unit.cooldown, PANEL_X + PANEL_W - 16, y + 56, 15,
    ready ? COLORS.good : COLORS.bad, "right");
  wrapText(ctx, ability.text, PANEL_X + 16, y + 80, PANEL_W - 32, 18, 14, COLORS.parchment, "left");
  return y + 114;
}

function drawBattleLog(ctx, state, y, height) {
  drawPanel(ctx, PANEL_X, y, PANEL_W, height, "BATTLE LOG");
  const lines = state.log.slice(-Math.floor((height - 48) / 19));
  let lineY = y + 52;
  for (const line of lines) {
    drawText(ctx, line.length > 52 ? line.slice(0, 51) + "…" : line, PANEL_X + 14, lineY, 13.5, COLORS.dim, "left", "normal");
    lineY += 19;
  }
}

function drawTerrainLegend(ctx, y) {
  drawPanel(ctx, PANEL_X, y, PANEL_W, 138, "TERRAIN & FLOOD RULES");
  const rows = [
    ["#2e94cc", "Deep flood: +2 move · -5 HP · current drags south"],
    ["#5ec2ee", "Shallow flood: +1 move · -2 HP at turn end"],
    ["#4e7d46", "Pinewood cover: -20 hit (drowns when flooded)"],
    ["#c8a862", "High hill: +1 range · +10 hit · slow climb"],
    ["#c49c66", "Bridge: never floods — hold the planks!"],
  ];
  let rowY = y + 50;
  for (const [swatch, label] of rows) {
    ctx.fillStyle = swatch;
    ctx.fillRect(PANEL_X + 16, rowY - 8, 20, 15);
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 1;
    ctx.strokeRect(PANEL_X + 16.5, rowY - 7.5, 19, 14);
    drawText(ctx, label, PANEL_X + 46, rowY, 14, COLORS.parchment, "left", "normal");
    rowY += 19;
  }
  return y + 148;
}

export function drawRightPanel(ctx, state, view) {
  let y = 96;
  const focus = view.previewTarget || view.active;
  if (view.active) y = drawUnitCard(ctx, state, view.active, y);
  if (view.preview && view.active && view.previewTarget) {
    y = drawDamagePreview(ctx, view.preview, view.active, view.previewTarget, y);
  } else if (view.active) {
    y = drawAbilityCard(ctx, view.active, y);
    y = drawTerrainLegend(ctx, y);
  }
  if (focus && focus !== view.active) {
    drawText(ctx, "Target: " + focus.name + "  HP " + Math.max(0, focus.hp) + "/" + focus.maxHp,
      PANEL_X + 4, y + 6, 15, COLORS.enemyLight, "left");
    y += 24;
  }
  drawBattleLog(ctx, state, y, 636 - y);
}

// Clickable command buttons along the bottom; rects are shared with the input layer.
export function commandButtons(view) {
  const buttons = [];
  const labels = [
    { id: "ability", label: "⚡ Ability [Q]" },
    { id: "wait", label: "✓ End Turn [Space]" },
    { id: "demo", label: view.demo ? "■ Stop Demo" : "▶ Auto Demo" },
    { id: "help", label: "? How to Play [H]" },
    { id: "campaign", label: "🗺 Missions" },
    { id: "mute", label: view.muted ? "🔇 Unmute [M]" : "🔊 Sound [M]" },
  ];
  let x = 168;
  for (const item of labels) {
    const w = item.id === "wait" ? 196 : 168;
    buttons.push({ ...item, x, y: BOTTOM_Y, w, h: 52 });
    x += w + 10;
  }
  return buttons;
}
export function drawCommandBar(ctx, view) {
  drawText(ctx, "Click: move · attack", 12, BOTTOM_Y + 10, 12.5, COLORS.dim, "left", "normal");
  drawText(ctx, "Pale = move · Red = range", 12, BOTTOM_Y + 28, 12.5, COLORS.dim, "left", "normal");
  drawText(ctx, "Cyan waves = your flood", 12, BOTTOM_Y + 46, 12.5, "#7fd4ff", "left", "normal");
  for (const button of commandButtons(view)) {
    const hovered = view.hoverButton === button.id;
    roundRectPath(ctx, button.x, button.y, button.w, button.h, 10);
    ctx.fillStyle = hovered ? "rgba(232,182,76,0.85)" : "rgba(14,44,66,0.95)";
    ctx.fill();
    ctx.strokeStyle = COLORS.panelEdge; ctx.lineWidth = 2; ctx.stroke();
    drawText(ctx, button.label, button.x + button.w / 2, button.y + 27, 16.5,
      hovered ? "#10222e" : COLORS.parchment, "center");
  }
}

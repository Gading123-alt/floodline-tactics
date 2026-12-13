// screens.js — campaign map, victory/defeat results and the how-to-play overlay.
import { COLORS } from "../config.js";
import { drawPanel, drawText, drawOutlinedText, wrapText, roundRectPath } from "./text.js";
import { drawUnitFigure } from "./units.js";
import { MISSIONS } from "../data/missions.js";
import { HERO_ORDER, heroClass } from "../data/unit-classes.js";
import { totalStars, isMissionUnlocked } from "../core/campaign.js";
import { battleStars } from "../core/state.js";
import { countFloodedTiles, countDeepTiles } from "../core/flood.js";

export function missionCardRects() {
  return MISSIONS.map((mission, i) => ({
    mission, x: 60 + (i % 3) * 400, y: 196 + Math.floor(i / 3) * 196, w: 380, h: 176,
  }));
}

export function drawCampaignScreen(ctx, campaign, view, time) {
  drawOutlinedText(ctx, "FLOODLINE TACTICS", 640, 52, 52, "#bfeaff", "center");
  drawOutlinedText(ctx, "EVERY TILE YOU LEAVE FLOODS", 640, 102, 34, COLORS.gold, "center");
  drawText(ctx, "Six missions down a drowning river valley · 6 hero classes · 5 enemy kinds · " +
    totalStars(campaign) + " / 18 stars earned",
    640, 140, 18, COLORS.parchment, "center");
  // winding river behind the mission cards
  ctx.strokeStyle = "rgba(64,170,255,0.35)";
  ctx.lineWidth = 26;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-20, 300);
  ctx.bezierCurveTo(320, 180, 520, 470, 820, 330);
  ctx.bezierCurveTo(1040, 230, 1160, 420, 1310, 300);
  ctx.stroke();
  ctx.strokeStyle = "rgba(190,235,255,0.5)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-20, 292);
  ctx.bezierCurveTo(320, 172, 520, 462, 820, 322);
  ctx.bezierCurveTo(1040, 222, 1160, 412, 1310, 292);
  ctx.stroke();
  for (const card of missionCardRects()) {
    const { mission, x, y, w, h } = card;
    const unlocked = isMissionUnlocked(campaign, mission.id);
    const hovered = view.hoverMission === mission.id;
    ctx.save();
    if (!unlocked) ctx.globalAlpha = 0.55;
    drawPanel(ctx, x, y, w, h, null);
    if (hovered && unlocked) {
      roundRectPath(ctx, x, y, w, h, 12);
      ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 4; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x + 44, y + 46, 30, 0, Math.PI * 2);
    ctx.fillStyle = unlocked ? "#1e6ea8" : "#33424e"; ctx.fill();
    ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 2.4; ctx.stroke();
    drawOutlinedText(ctx, mission.id + "", x + 44, y + 47, 34, "#ffffff", "center");
    drawText(ctx, mission.name, x + 88, y + 34, 20.5, "#ffffff", "left");
    drawText(ctx, mission.place, x + 88, y + 60, 15, COLORS.dim, "left");
    const stars = campaign.stars[mission.id] || 0;
    drawText(ctx, "★★★".slice(0, stars) + "☆☆☆".slice(0, 3 - stars), x + w - 16, y + 36, 19, COLORS.gold, "right");
    wrapText(ctx, mission.brief, x + 20, y + 96, w - 40, 20, 15, COLORS.parchment, "left");
    drawText(ctx, unlocked ? "▶ " + mission.objective : "🔒 Win the previous mission to unlock",
      x + 20, y + h - 24, 15, unlocked ? COLORS.good : COLORS.dim, "left");
    ctx.restore();
  }
  // hero roster strip along the bottom
  drawPanel(ctx, 60, 592, 1160, 108, "YOUR SIX HEROES — click a mission to play · ▶ Auto Demo watches the heroes fight alone");
  HERO_ORDER.forEach((classId, i) => {
    const hero = heroClass(classId);
    const cx = 138 + i * 186;
    const fakeUnit = { classId, color: hero.color, accent: hero.accent, skin: hero.skin, boss: false };
    drawUnitFigure(ctx, fakeUnit, cx, 688, 0.72, time);
    drawText(ctx, hero.name, cx + 34, 640, 17, "#ffffff", "left");
    drawText(ctx, "HP " + hero.hp + " · Move " + hero.move, cx + 34, 662, 13, COLORS.dim, "left");
    drawText(ctx, "Range " + hero.rangeMin + "–" + hero.rangeMax, cx + 34, 680, 13, COLORS.dim, "left");
  });
}

export function drawResultScreen(ctx, state, view) {
  const victory = state.result === "victory";
  ctx.fillStyle = "rgba(4,16,26,0.72)";
  ctx.fillRect(0, 0, 1280, 720);
  drawPanel(ctx, 340, 130, 600, 440, null);
  drawOutlinedText(ctx, victory ? "VICTORY!" : "THE RIVER WINS",
    640, 196, 58, victory ? COLORS.gold : COLORS.bad, "center");
  drawText(ctx, state.mission.name + " · " + state.mission.place, 640, 240, 19, COLORS.dim, "center");
  const stars = battleStars(state);
  drawOutlinedText(ctx, "★★★".slice(0, stars) + "☆☆☆".slice(0, 3 - stars), 640, 292, 54, COLORS.gold, "center");
  const rows = [
    ["Rounds fought", state.round],
    ["Enemies defeated", state.kills],
    ["Heroes fallen", state.heroLosses],
    ["Tiles flooded by your footsteps", countFloodedTiles(state)],
    ["Deep-flood tiles at the end", countDeepTiles(state)],
  ];
  let y = 344;
  for (const [label, value] of rows) {
    drawText(ctx, label, 430, y, 17, COLORS.parchment, "left");
    drawText(ctx, value + "", 850, y, 19, "#ffffff", "right");
    y += 30;
  }
  const buttons = resultButtons(state);
  for (const button of buttons) {
    roundRectPath(ctx, button.x, button.y, button.w, button.h, 10);
    ctx.fillStyle = view.hoverButton === button.id ? "rgba(232,182,76,0.9)" : "rgba(14,44,66,0.95)";
    ctx.fill();
    ctx.strokeStyle = COLORS.panelEdge; ctx.lineWidth = 2; ctx.stroke();
    drawText(ctx, button.label, button.x + button.w / 2, button.y + 26, 17,
      view.hoverButton === button.id ? "#10222e" : COLORS.parchment, "center");
  }
}
export function resultButtons(state) {
  const buttons = [
    { id: "retry", label: "↻ Replay Mission", x: 390, y: 500, w: 220, h: 50 },
    { id: "campaign", label: "🗺 Mission Map", x: 630, y: 500, w: 220, h: 50 },
  ];
  if (state.result === "victory" && state.mission.id < 6) {
    buttons.push({ id: "next", label: "▶ Next Mission", x: 510, y: 430, w: 260, h: 52 });
  }
  return buttons;
}

export function drawHelpOverlay(ctx) {
  ctx.fillStyle = "rgba(4,16,26,0.78)";
  ctx.fillRect(0, 0, 1280, 720);
  drawPanel(ctx, 190, 70, 900, 580, "HOW TO PLAY — FLOODLINE TACTICS");
  const lines = [
    ["THE ONE RULE", "Every tile a unit leaves floods. Shallow flood costs +1 move and 2 HP at turn end."],
    ["", "Leave a flooded tile again and it turns DEEP: +2 move, 5 HP, and the current drags you south."],
    ["", "Bridges and boulders never flood. Forest cover (-20 hit) drowns away once flooded."],
    ["YOUR TURN", "Units act in initiative order (left rail). Click blue tiles to move — pips show the cost."],
    ["", "Red corner brackets are attack range. Click an enemy to preview damage / hit / crit,"],
    ["", "read WHY a shot might miss, then click again to strike. Q uses the signature ability."],
    ["WINNING", "Flank with an ally (+15 hit, +2 dmg). Shove enemies into deep flood (+6) or rock (+4)."],
    ["", "Hills give +1 range and +10 hit. End your turn on dry ground — or on the bridge."],
    ["KEYS", "Arrows/WASD cursor · Enter confirm · Tab next unit · Space end turn · H help · M mute."],
    ["DEMO", "▶ Auto Demo (or ?demo=1) lets the heroes fight a whole mission by themselves."],
  ];
  let y = 140;
  for (const [head, body] of lines) {
    if (head) { drawText(ctx, head, 230, y, 17, COLORS.gold, "left"); y += 26; }
    drawText(ctx, body, 250, y, 16.5, COLORS.parchment, "left", "normal");
    y += 27;
  }
  drawText(ctx, "Press H or click anywhere to close", 640, 618, 16, COLORS.dim, "center");
}

// units.js — big readable silhouettes: every class and enemy kind has its own outline.
import { TILE, tileCenterX, tileTop, COLORS } from "../config.js";
import { drawHpBar, drawText } from "./text.js";

function shadowEllipse(ctx, cx, baseY, w) {
  ctx.fillStyle = "rgba(8,24,36,0.35)";
  ctx.beginPath(); ctx.ellipse(cx, baseY, w, w * 0.26, 0, 0, Math.PI * 2); ctx.fill();
}
function head(ctx, cx, cy, r, skin) {
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#20303c";
  ctx.beginPath(); ctx.arc(cx - r * 0.35, cy, r * 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + r * 0.35, cy, r * 0.14, 0, Math.PI * 2); ctx.fill();
}
function robe(ctx, cx, baseY, w, h, color, accent) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, baseY);
  ctx.quadraticCurveTo(cx - w / 3, baseY - h * 0.75, cx, baseY - h);
  ctx.quadraticCurveTo(cx + w / 3, baseY - h * 0.75, cx + w / 2, baseY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx - w / 2 + 3, baseY - 3); ctx.lineTo(cx + w / 2 - 3, baseY - 3); ctx.stroke();
}

const FIGURE_PAINTERS = {
  lancer(ctx, u, cx, baseY, s) {
    robe(ctx, cx, baseY, 34 * s, 44 * s, u.color, u.accent);
    head(ctx, cx, baseY - 50 * s, 9 * s, u.skin);
    ctx.fillStyle = u.accent; // plumed helm
    ctx.beginPath(); ctx.arc(cx, baseY - 54 * s, 10 * s, Math.PI, 0); ctx.fill();
    ctx.fillRect(cx - 2 * s, baseY - 72 * s, 4 * s, 12 * s);
    ctx.strokeStyle = "#6e522e"; ctx.lineWidth = 4 * s; // long spear
    ctx.beginPath(); ctx.moveTo(cx + 16 * s, baseY); ctx.lineTo(cx + 24 * s, baseY - 78 * s); ctx.stroke();
    ctx.fillStyle = "#e8eef4";
    ctx.beginPath(); ctx.moveTo(cx + 24 * s, baseY - 92 * s); ctx.lineTo(cx + 18 * s, baseY - 74 * s); ctx.lineTo(cx + 30 * s, baseY - 74 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = u.accent; // kite shield
    ctx.beginPath(); ctx.moveTo(cx - 20 * s, baseY - 40 * s); ctx.lineTo(cx - 6 * s, baseY - 40 * s); ctx.lineTo(cx - 8 * s, baseY - 14 * s); ctx.lineTo(cx - 13 * s, baseY - 4 * s); ctx.lineTo(cx - 18 * s, baseY - 14 * s); ctx.closePath(); ctx.fill();
  },
  archer(ctx, u, cx, baseY, s) {
    robe(ctx, cx, baseY, 30 * s, 42 * s, u.color, u.accent);
    head(ctx, cx, baseY - 48 * s, 8.5 * s, u.skin);
    ctx.fillStyle = "#2e6e3e"; // hood
    ctx.beginPath(); ctx.arc(cx, baseY - 50 * s, 11 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.lineTo(cx + 8 * s, baseY - 38 * s); ctx.lineTo(cx - 8 * s, baseY - 38 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#7a4a22"; ctx.lineWidth = 4 * s; // great bow
    ctx.beginPath(); ctx.arc(cx + 14 * s, baseY - 34 * s, 26 * s, -Math.PI * 0.42, Math.PI * 0.42); ctx.stroke();
    ctx.strokeStyle = "#f3e5c3"; ctx.lineWidth = 1.6 * s;
    const bx = cx + 14 * s + Math.cos(Math.PI * 0.42) * 26 * s;
    ctx.beginPath(); ctx.moveTo(bx, baseY - 34 * s - Math.sin(Math.PI * 0.42) * 26 * s); ctx.lineTo(bx, baseY - 34 * s + Math.sin(Math.PI * 0.42) * 26 * s); ctx.stroke();
    ctx.fillStyle = u.accent; // quiver arrows
    for (let i = 0; i < 3; i++) ctx.fillRect(cx - 18 * s + i * 4 * s, baseY - 58 * s, 2.4 * s, 14 * s);
  },
  tidecaller(ctx, u, cx, baseY, s, time) {
    robe(ctx, cx, baseY, 38 * s, 48 * s, u.color, u.accent);
    head(ctx, cx, baseY - 54 * s, 9 * s, u.skin);
    ctx.fillStyle = u.accent; // wave crest hair
    ctx.beginPath(); ctx.arc(cx - 6 * s, baseY - 62 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 5 * s, baseY - 65 * s, 8 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#4a3220"; ctx.lineWidth = 4 * s; // staff
    ctx.beginPath(); ctx.moveTo(cx + 18 * s, baseY); ctx.lineTo(cx + 18 * s, baseY - 66 * s); ctx.stroke();
    const glow = 0.75 + Math.sin(time * 3) * 0.25;
    ctx.fillStyle = "rgba(110,242,226," + glow + ")"; // tide orb
    ctx.beginPath(); ctx.arc(cx + 18 * s, baseY - 74 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#eafffb";
    ctx.beginPath(); ctx.arc(cx + 15 * s, baseY - 77 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = u.accent; ctx.lineWidth = 3 * s; // wave sash
    ctx.beginPath();
    for (let i = 0; i <= 4; i++) {
      const px = cx - 14 * s + i * 7 * s, py = baseY - 26 * s + Math.sin(i * 1.6) * 4 * s;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  },
  bulwark(ctx, u, cx, baseY, s) {
    robe(ctx, cx, baseY, 34 * s, 40 * s, u.color, u.accent);
    head(ctx, cx, baseY - 46 * s, 9 * s, u.skin);
    ctx.fillStyle = "#8a8f98"; // flat helm
    ctx.fillRect(cx - 10 * s, baseY - 58 * s, 20 * s, 8 * s);
    ctx.fillStyle = "#6e522e"; // tower shield, wider than the man
    ctx.fillRect(cx - 24 * s, baseY - 52 * s, 48 * s, 50 * s);
    ctx.strokeStyle = u.accent; ctx.lineWidth = 3.5 * s;
    ctx.strokeRect(cx - 24 * s, baseY - 52 * s, 48 * s, 50 * s);
    ctx.fillStyle = u.accent;
    ctx.beginPath(); ctx.arc(cx, baseY - 28 * s, 8 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#6e522e"; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(cx - 24 * s, baseY - 40 * s); ctx.lineTo(cx + 24 * s, baseY - 40 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 24 * s, baseY - 16 * s); ctx.lineTo(cx + 24 * s, baseY - 16 * s); ctx.stroke();
  },
  scout(ctx, u, cx, baseY, s) {
    robe(ctx, cx, baseY, 26 * s, 36 * s, u.color, u.accent);
    head(ctx, cx, baseY - 42 * s, 8 * s, u.skin);
    ctx.fillStyle = "#b85a1e"; // pointed cap
    ctx.beginPath(); ctx.moveTo(cx - 10 * s, baseY - 46 * s); ctx.lineTo(cx + 4 * s, baseY - 66 * s); ctx.lineTo(cx + 11 * s, baseY - 45 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e8eef4"; // twin daggers
    ctx.beginPath(); ctx.moveTo(cx - 22 * s, baseY - 18 * s); ctx.lineTo(cx - 13 * s, baseY - 30 * s); ctx.lineTo(cx - 11 * s, baseY - 16 * s); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 22 * s, baseY - 18 * s); ctx.lineTo(cx + 13 * s, baseY - 30 * s); ctx.lineTo(cx + 11 * s, baseY - 16 * s); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = u.accent; ctx.lineWidth = 3 * s; // scarf streaming
    ctx.beginPath(); ctx.moveTo(cx - 6 * s, baseY - 38 * s); ctx.quadraticCurveTo(cx - 24 * s, baseY - 44 * s, cx - 28 * s, baseY - 32 * s); ctx.stroke();
  },
  alchemist(ctx, u, cx, baseY, s, time) {
    robe(ctx, cx, baseY, 36 * s, 40 * s, u.color, u.accent);
    head(ctx, cx, baseY - 46 * s, 9 * s, u.skin);
    ctx.fillStyle = "#3c3c4e"; // goggles
    ctx.fillRect(cx - 10 * s, baseY - 50 * s, 20 * s, 6 * s);
    ctx.fillStyle = u.accent;
    ctx.beginPath(); ctx.arc(cx - 5 * s, baseY - 47 * s, 3.4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 5 * s, baseY - 47 * s, 3.4 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(150,255,140,0.9)"; // big round flask
    ctx.beginPath(); ctx.arc(cx + 18 * s, baseY - 22 * s, 12 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(cx + 14 * s, baseY - 42 * s, 8 * s, 10 * s);
    ctx.fillStyle = "#eaffea";
    ctx.beginPath(); ctx.arc(cx + 14 * s, baseY - 27 * s, 3.5 * s, 0, Math.PI * 2); ctx.fill();
    const bubble = (time * 14) % 10;
    ctx.fillStyle = "rgba(190,255,170,0.85)";
    ctx.beginPath(); ctx.arc(cx + 18 * s, baseY - 44 * s - bubble * s, 2.6 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7a4a22"; // belt bottles
    ctx.fillRect(cx - 16 * s, baseY - 24 * s, 6 * s, 10 * s);
    ctx.fillRect(cx - 8 * s, baseY - 22 * s, 6 * s, 8 * s);
  },
  brute(ctx, u, cx, baseY, s) {
    robe(ctx, cx, baseY, 46 * s, 46 * s, u.color, u.accent);
    head(ctx, cx, baseY - 52 * s, 11 * s, u.skin);
    ctx.fillStyle = "#f3e5c3"; // horns
    ctx.beginPath(); ctx.moveTo(cx - 10 * s, baseY - 58 * s); ctx.quadraticCurveTo(cx - 26 * s, baseY - 66 * s, cx - 24 * s, baseY - 80 * s); ctx.quadraticCurveTo(cx - 14 * s, baseY - 68 * s, cx - 6 * s, baseY - 64 * s); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 10 * s, baseY - 58 * s); ctx.quadraticCurveTo(cx + 26 * s, baseY - 66 * s, cx + 24 * s, baseY - 80 * s); ctx.quadraticCurveTo(cx + 14 * s, baseY - 68 * s, cx + 6 * s, baseY - 64 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#5a4028"; // club
    ctx.save(); ctx.translate(cx + 24 * s, baseY - 26 * s); ctx.rotate(-0.5);
    ctx.fillRect(-4 * s, -34 * s, 9 * s, 38 * s); ctx.restore();
    ctx.fillStyle = "#f3e5c3"; // tusks
    ctx.beginPath(); ctx.moveTo(cx - 7 * s, baseY - 44 * s); ctx.lineTo(cx - 4 * s, baseY - 38 * s); ctx.lineTo(cx - 2 * s, baseY - 45 * s); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx + 7 * s, baseY - 44 * s); ctx.lineTo(cx + 4 * s, baseY - 38 * s); ctx.lineTo(cx + 2 * s, baseY - 45 * s); ctx.closePath(); ctx.fill();
  },
  skitter(ctx, u, cx, baseY, s, time) {
    ctx.strokeStyle = "#3c2448"; ctx.lineWidth = 4 * s; ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) { // six jointed legs
      const lift = Math.sin(time * 6 + i * 2) * 3 * s;
      ctx.beginPath(); ctx.moveTo(cx - 8 * s, baseY - 18 * s); ctx.lineTo(cx - 24 * s, baseY - 26 * s + i * 6 * s); ctx.lineTo(cx - 28 * s, baseY - 2 * s + lift); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + 8 * s, baseY - 18 * s); ctx.lineTo(cx + 24 * s, baseY - 26 * s + i * 6 * s); ctx.lineTo(cx + 28 * s, baseY - 2 * s - lift); ctx.stroke();
    }
    ctx.fillStyle = u.color; // round abdomen
    ctx.beginPath(); ctx.ellipse(cx, baseY - 24 * s, 20 * s, 17 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = u.accent;
    ctx.beginPath(); ctx.ellipse(cx, baseY - 28 * s, 10 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill();
    head(ctx, cx, baseY - 44 * s, 8 * s, u.skin);
    ctx.fillStyle = "#ff5347"; // extra eyes
    ctx.beginPath(); ctx.arc(cx - 7 * s, baseY - 48 * s, 2.2 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 7 * s, baseY - 48 * s, 2.2 * s, 0, Math.PI * 2); ctx.fill();
  },
  spitter(ctx, u, cx, baseY, s) {
    robe(ctx, cx, baseY, 34 * s, 40 * s, u.color, u.accent);
    ctx.fillStyle = "rgba(190,255,110,0.85)"; // acid sac belly
    ctx.beginPath(); ctx.ellipse(cx, baseY - 20 * s, 15 * s, 14 * s, 0, 0, Math.PI * 2); ctx.fill();
    head(ctx, cx, baseY - 48 * s, 9 * s, u.skin);
    ctx.fillStyle = u.accent; // frill
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(cx + i * 7 * s, baseY - 54 * s); ctx.lineTo(cx + i * 9 * s, baseY - 68 * s); ctx.lineTo(cx + i * 7 * s + 5 * s, baseY - 53 * s); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#2e4a1e"; // open spitting mouth
    ctx.beginPath(); ctx.ellipse(cx, baseY - 42 * s, 5 * s, 4 * s, 0, 0, Math.PI * 2); ctx.fill();
  },
  warden(ctx, u, cx, baseY, s) {
    robe(ctx, cx, baseY, 40 * s, 48 * s, u.color, u.accent);
    head(ctx, cx, baseY - 54 * s, 9.5 * s, u.skin);
    ctx.fillStyle = "#2e2e3e"; // crown helm
    ctx.fillRect(cx - 11 * s, baseY - 68 * s, 22 * s, 10 * s);
    for (let i = 0; i < 4; i++) ctx.fillRect(cx - 11 * s + i * 6.5 * s, baseY - 78 * s, 4 * s, 11 * s);
    ctx.fillStyle = "#3c3c52"; // gate shield with bars
    ctx.fillRect(cx - 22 * s, baseY - 48 * s, 44 * s, 46 * s);
    ctx.strokeStyle = u.accent; ctx.lineWidth = 3 * s;
    ctx.strokeRect(cx - 22 * s, baseY - 48 * s, 44 * s, 46 * s);
    ctx.lineWidth = 2.4 * s;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(cx - 22 * s + i * 11 * s, baseY - 48 * s); ctx.lineTo(cx - 22 * s + i * 11 * s, baseY - 2 * s); ctx.stroke(); }
    if (u.boss) {
      ctx.fillStyle = "#ffd75e";
      ctx.beginPath(); ctx.arc(cx, baseY - 72 * s, 4.5 * s, 0, Math.PI * 2); ctx.fill();
    }
  },
  hexer(ctx, u, cx, baseY, s, time) {
    robe(ctx, cx, baseY, 32 * s, 46 * s, u.color, u.accent);
    head(ctx, cx, baseY - 52 * s, 8.5 * s, u.skin);
    ctx.fillStyle = "#1e1e36"; // tall bent hat
    ctx.beginPath(); ctx.moveTo(cx - 16 * s, baseY - 56 * s); ctx.lineTo(cx + 2 * s, baseY - 92 * s); ctx.quadraticCurveTo(cx + 16 * s, baseY - 84 * s, cx + 12 * s, baseY - 72 * s); ctx.lineTo(cx + 16 * s, baseY - 56 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = u.accent;
    ctx.fillRect(cx - 17 * s, baseY - 58 * s, 34 * s, 5 * s);
    const glow = 0.7 + Math.sin(time * 4 + 2) * 0.3;
    ctx.fillStyle = "rgba(255,110,242," + glow + ")"; // curse orb
    ctx.beginPath(); ctx.arc(cx + 20 * s, baseY - 34 * s, 8 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = u.accent; ctx.lineWidth = 2.4 * s; // rune ring
    ctx.beginPath(); ctx.ellipse(cx, baseY - 8 * s, 18 * s, 6 * s, 0, 0, Math.PI * 2); ctx.stroke();
  },
};

export function drawUnitFigure(ctx, unit, cx, baseY, scale, time) {
  const painter = FIGURE_PAINTERS[unit.classId] || FIGURE_PAINTERS.lancer;
  painter(ctx, unit, cx, baseY, scale, time || 0);
}

// Full board token: team ring, bobbing figure, HP bar with numbers, status pips.
export function drawBoardUnit(ctx, unit, time, options = {}) {
  const cx = tileCenterX(unit.drawX);
  const baseY = tileTop(unit.drawY) + TILE - 6;
  const bob = options.still ? 0 : Math.sin(time * 2.4 + unit.bobSeed) * 2;
  shadowEllipse(ctx, cx, baseY + 2, 24);
  ctx.strokeStyle = unit.team === "hero" ? COLORS.heroLight : COLORS.enemyLight;
  ctx.lineWidth = options.active ? 4 : 2.5;
  ctx.beginPath(); ctx.ellipse(cx, baseY + 1, 25, 8, 0, 0, Math.PI * 2); ctx.stroke();
  if (options.active) {
    ctx.strokeStyle = COLORS.gold;
    ctx.lineWidth = 3;
    const pulse = 27 + Math.sin(time * 5) * 2.5;
    ctx.beginPath(); ctx.ellipse(cx, baseY + 1, pulse, pulse * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = COLORS.gold; // active marker chevron
    ctx.beginPath();
    ctx.moveTo(cx - 9, baseY - 104 + bob); ctx.lineTo(cx + 9, baseY - 104 + bob); ctx.lineTo(cx, baseY - 92 + bob);
    ctx.closePath(); ctx.fill();
  }
  drawUnitFigure(ctx, unit, cx, baseY + bob, 0.92, time);
  if (unit.flash > 0) {
    ctx.globalAlpha = Math.min(0.75, unit.flash * 2.4);
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(cx, baseY - 34, 24, 38, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  drawHpBar(ctx, cx - 24, baseY - 88 + bob, 48, unit.hp, unit.maxHp, unit.team);
  drawText(ctx, unit.hp + "/" + unit.maxHp, cx, baseY - 96 + bob, 12.5, "#ffffff", "center");
  if (unit.cooldown === 0 && unit.team === "hero") {
    ctx.fillStyle = COLORS.gold;
    ctx.beginPath(); ctx.arc(cx + 24, baseY - 80 + bob, 4.5, 0, Math.PI * 2); ctx.fill();
  }
}

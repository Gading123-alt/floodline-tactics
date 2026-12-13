// particles.js — splashes, sparks, floating damage numbers and screen shake.
import { tileCenterX, tileCenterY } from "../config.js";
import { drawOutlinedText } from "./text.js";

export function createEffects() {
  return { particles: [], floaters: [], shake: 0, flashes: [] };
}
export function spawnSplash(fx, col, row, strength = 1) {
  const cx = tileCenterX(col), cy = tileCenterY(row) + 16;
  for (let i = 0; i < 16 * strength; i++) {
    const angle = Math.random() * Math.PI - Math.PI;
    const speed = 40 + Math.random() * 130 * strength;
    fx.particles.push({
      x: cx + (Math.random() - 0.5) * 34, y: cy,
      vx: Math.cos(angle) * speed * 0.6, vy: -Math.abs(Math.sin(angle)) * speed - 40,
      life: 0, maxLife: 0.55 + Math.random() * 0.4,
      size: 2 + Math.random() * 4, color: Math.random() < 0.4 ? "#bfeaff" : "#3fa9e0",
      gravity: 420,
    });
  }
}
export function spawnHitSparks(fx, col, row, crit) {
  const cx = tileCenterX(col), cy = tileCenterY(row) - 8;
  for (let i = 0; i < (crit ? 30 : 16); i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 60 + Math.random() * (crit ? 220 : 140);
    fx.particles.push({
      x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 50,
      life: 0, maxLife: 0.4 + Math.random() * 0.35,
      size: 2 + Math.random() * 3.5, color: crit ? "#ffd75e" : "#ff9a5e", gravity: 300,
    });
  }
}
export function spawnDeathBurst(fx, col, row, color) {
  const cx = tileCenterX(col), cy = tileCenterY(row);
  for (let i = 0; i < 36; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 190;
    fx.particles.push({
      x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 80,
      life: 0, maxLife: 0.7 + Math.random() * 0.5,
      size: 2.5 + Math.random() * 4.5, color, gravity: 260,
    });
  }
}
export function addFloater(fx, col, row, text, color, size = 24) {
  fx.floaters.push({
    x: tileCenterX(col), y: tileCenterY(row) - 34,
    text, color, size, life: 0, maxLife: 1.5,
  });
}
export function addTileFlash(fx, col, row, color) {
  fx.flashes.push({ col, row, color, life: 0, maxLife: 0.45 });
}
export function addShake(fx, amount) { fx.shake = Math.max(fx.shake, amount); }

export function updateEffects(fx, dt) {
  for (const p of fx.particles) {
    p.life += dt;
    p.vy += p.gravity * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
  }
  fx.particles = fx.particles.filter((p) => p.life < p.maxLife);
  for (const f of fx.floaters) { f.life += dt; f.y -= 34 * dt; }
  fx.floaters = fx.floaters.filter((f) => f.life < f.maxLife);
  for (const f of fx.flashes) f.life += dt;
  fx.flashes = fx.flashes.filter((f) => f.life < f.maxLife);
  fx.shake = Math.max(0, fx.shake - dt * 26);
}
export function drawEffects(ctx, fx) {
  for (const p of fx.particles) {
    const alpha = 1 - p.life / p.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of fx.floaters) {
    const alpha = f.life < 0.15 ? f.life / 0.15 : 1 - Math.max(0, (f.life - 0.9) / 0.6);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    drawOutlinedText(ctx, f.text, f.x, f.y, f.size, f.color);
  }
  ctx.globalAlpha = 1;
}

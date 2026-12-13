// FLOODLINE entry point: battle loop, human input, autopilot cold play,
// and deterministic screenshot staging via ?shot=1..4.
import { newBattle, current, moveRange, moveUnit, attack, castAbility, endTurn, unitAt, at } from './state.js';
import { takeTurn } from './ai.js';
import { draw, tileXY } from './render.js';
import { ensureAudio, sfx } from './audio.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') || 0);
let battleIndex = shot === 4 ? 16 : 3; // shot 4 stages the first boss battle
let s = newBattle(battleIndex);
let view = shot === 2 ? 'campaign' : shot === 3 ? 'codex' : 'battle';
let lastAct = performance.now();
let idleSince = performance.now();

if (shot) { // stage a rich mid-battle frame deterministically
  for (let i = 0; i < (shot === 1 ? 14 : 9); i++) takeTurn(s);
  while (shot === 1 && current(s).side !== 0 && !s.over) takeTurn(s); // cover: hero to move, range lit
  s.tide = Math.max(s.tide, 17);
  s.fx.push({ kind: 'splash', x: current(s).x, y: current(s).y, t: 0.35 });
}
window.__game = { get state() { return s; }, get view() { return view; } };

canvas.addEventListener('click', ev => {
  ensureAudio();
  const r = canvas.getBoundingClientRect();
  const mx = (ev.clientX - r.left) * 1280 / r.width;
  const my = (ev.clientY - r.top) * 720 / r.height;
  s.manual = true; idleSince = performance.now();
  if (s.over) { battleIndex++; s = newBattle(battleIndex); return; }
  const u = current(s);
  if (u.side !== 0) return;
  for (let y = 0; y < 9; y++) for (let x = 0; x < 12; x++) {
    const [px, py] = tileXY(x, y);
    if (mx < px || mx > px + 72 || my < py - 12 || my > py + 56) continue;
    const target = unitAt(s, x, y);
    if (target && target.side === 1 && Math.abs(x - u.x) + Math.abs(y - u.y) <= u.range) {
      attack(s, u, target); sfx.hit(); endTurn(s); return;
    }
    if (moveRange(s, u).has(at(s, x, y))) { moveUnit(s, u, x, y); sfx.splash(); return; }
  }
});
window.addEventListener('keydown', ev => {
  ensureAudio(); s.manual = true; idleSince = performance.now();
  const u = current(s);
  if (ev.key >= '1' && ev.key <= '4' && u.side === 0) { if (castAbility(s, u, Number(ev.key) - 1)) sfx.cast(); }
  if (ev.key === ' ') { ev.preventDefault(); if (u.side === 0) endTurn(s); }
  if (ev.key === 'c') view = view === 'campaign' ? 'battle' : 'campaign';
  if (ev.key === 'x') view = view === 'codex' ? 'battle' : 'codex';
});

function frame(now) {
  const t = shot ? 2.35 : now / 1000;
  // Cold play: autopilot runs the battle with zero human clicks; a human
  // click pauses it for 20 seconds so manual play is never fought.
  const autopilot = !shot && (!s.manual || now - idleSince > 20000 || current(s).side === 1);
  if (autopilot && now - lastAct > 620) {
    lastAct = now;
    if (s.over) { sfx.victory(); battleIndex = (battleIndex + 1) % 120; s = newBattle(battleIndex); }
    else takeTurn(s);
  }
  s.fx = s.fx.filter(f => (f.t += 0.022) < 1);
  draw(ctx, s, view, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

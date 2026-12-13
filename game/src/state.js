// FLOODLINE battle state. The one resource is floodwater itself:
// every tile a unit leaves floods one depth deeper, and that same water
// is the tide mana tide abilities spend. Move to make mana; spend mana
// to move the water. Standing deep hurts; draining costs the tide you made.
import { CAMPAIGN, UNITS } from './data.js';

export const W = 12, H = 9;
let seed = 20261214;
export function rng() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
export function reseed(n) { seed = n >>> 0; }

export function newBattle(index = 0) {
  reseed(9000 + index * 137);
  const spec = CAMPAIGN[index % CAMPAIGN.length];
  const depth = [], height = [], terrain = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const r = rng();
    height.push(r < 0.14 ? 2 : r < 0.42 ? 1 : 0);
    depth.push(rng() < 0.16 + spec.startDepth * 0.05 ? 1 : 0);
    terrain.push(rng() < 0.07 ? 'bell' : rng() < 0.12 ? 'ruin' : rng() < 0.1 ? 'reeds' : 'stone');
  }
  const units = [];
  const kinds = [0, 1, 2, 4, 7, 8];
  kinds.forEach((k, i) => units.push(makeUnit(k, 0, 1 + (i % 2), 1 + i, 'hero')));
  const foeKinds = [6, 9, 10, 3, 5, 12, 13, 11];
  for (let i = 0; i < spec.foes + 2; i++) {
    units.push(makeUnit(foeKinds[i % foeKinds.length], 1, W - 2 - (i % 2), 1 + (i % 7), 'foe'));
  }
  if (spec.boss) { const b = makeUnit(6, 1, W - 2, 4, 'foe'); b.name = spec.boss; b.hp = b.maxHp = 86; b.boss = true; units.push(b); }
  const order = [...units].sort((a, b) => b.speed - a.speed);
  return {
    index, spec, depth, height, terrain, units, order, turn: 0, round: 1,
    tide: 6, foeTide: 6, log: [`Battle ${spec.n}: ${spec.map} — ${spec.objective}.`],
    over: null, kills: 0, floodedByYou: 0, spent: 0, manual: false, fx: [],
  };
}
function makeUnit(kind, side, x, y, team) {
  const [name, glyph, hp, move, range, dmg, speed, colour, role] = UNITS[kind];
  return { kind, name, glyph, hp, maxHp: hp, move, range, dmg, speed, colour, role, side, team, x, y, alive: true, acted: false, boss: false };
}
export const at = (s, x, y) => y * W + x;
export const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
export const unitAt = (s, x, y) => s.units.find(u => u.alive && u.x === x && u.y === y);
export const current = s => s.order[s.turn % s.order.length];

export function moveRange(s, u) {
  const seen = new Map([[at(s, u.x, u.y), 0]]); const q = [[u.x, u.y, 0]];
  while (q.length) {
    const [x, y, d] = q.shift();
    if (d === u.move) continue;
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy;
      if (!inside(nx, ny) || unitAt(s, nx, ny)) continue;
      const cost = 1 + (s.depth[at(s, nx, ny)] >= 2 && u.glyph !== 'G' ? 1 : 0);
      const nd = d + cost;
      if (nd <= u.move && (seen.get(at(s, nx, ny)) ?? 99) > nd) { seen.set(at(s, nx, ny), nd); q.push([nx, ny, nd]); }
    }
  }
  seen.delete(at(s, u.x, u.y));
  return seen;
}
export function moveUnit(s, u, x, y) {
  const from = at(s, u.x, u.y);
  // THE RULE: the tile you leave floods. Your footprints become your mana.
  s.depth[from] = Math.min(3, s.depth[from] + 1);
  if (u.side === 0) { s.tide += s.depth[from]; s.floodedByYou++; } else s.foeTide += s.depth[from];
  s.fx.push({ kind: 'splash', x: u.x, y: u.y, t: 0 });
  u.x = x; u.y = y;
  log(s, `${u.name} leaves ${u.side === 0 ? 'your' : 'their'} tile flooding (depth ${s.depth[from]}).`);
}
export function attack(s, u, target) {
  const wet = s.depth[at(s, target.x, target.y)];
  const high = s.height[at(s, u.x, u.y)] > s.height[at(s, target.x, target.y)] ? 2 : 0;
  const dmg = u.dmg + wet * 2 + high;
  target.hp -= dmg;
  s.fx.push({ kind: 'hit', x: target.x, y: target.y, t: 0, text: `-${dmg}` });
  log(s, `${u.name} hits ${target.name} for ${dmg}${wet ? ` (+${wet * 2} standing water)` : ''}${high ? ' (+2 high ground)' : ''}.`);
  if (target.hp <= 0) { target.alive = false; if (u.side === 0) s.kills++; log(s, `${target.name} goes under.`); }
  checkEnd(s);
  return dmg;
}
export function castAbility(s, u, slot) {
  // Four tide abilities on keys 1-4; each spends the flood you created.
  const costs = [4, 3, 6, 5];
  const names = ['Raise the Street', 'Drain to Mud', 'Brine Bomb', 'Second Breath'];
  const pool = u.side === 0 ? 'tide' : 'foeTide';
  if (s[pool] < costs[slot]) { log(s, `Not enough tide for ${names[slot]} (needs ${costs[slot]}).`); return false; }
  s[pool] -= costs[slot]; if (u.side === 0) s.spent += costs[slot];
  if (slot === 0) { for (let dy=-1;dy<=1;dy++) for (let dx=-1;dx<=1;dx++) if (inside(u.x+dx,u.y+dy)) s.depth[at(s,u.x+dx,u.y+dy)] = Math.min(3, s.depth[at(s,u.x+dx,u.y+dy)]+1); }
  if (slot === 1) { s.depth[at(s,u.x,u.y)] = 0; }
  if (slot === 2) { const t = nearestFoe(s, u); if (t) { t.hp -= 9 + s.depth[at(s,t.x,t.y)]*3; s.fx.push({kind:'hit',x:t.x,y:t.y,t:0,text:'BRINE'}); if (t.hp<=0){t.alive=false; if(u.side===0)s.kills++;} } }
  if (slot === 3) { u.hp = Math.min(u.maxHp, u.hp + 6 + s.depth[at(s,u.x,u.y)]*2); s.fx.push({kind:'heal',x:u.x,y:u.y,t:0,text:'+heal'}); }
  log(s, `${u.name} spends ${costs[slot]} tide: ${names[slot]}.`);
  checkEnd(s);
  return true;
}
export function nearestFoe(s, u) {
  return s.units.filter(v => v.alive && v.side !== u.side)
    .sort((a, b) => (Math.abs(a.x-u.x)+Math.abs(a.y-u.y)) - (Math.abs(b.x-u.x)+Math.abs(b.y-u.y)))[0];
}
export function endTurn(s) {
  const u = current(s);
  const d = s.depth[at(s, u.x, u.y)];
  if (d >= 3 && u.alive) { u.hp -= 3; log(s, `${u.name} is waist-deep: -3 hp. The flood collects.`); if (u.hp <= 0) u.alive = false; }
  u.acted = true;
  do { s.turn++; if (s.turn % s.order.length === 0) { s.round++; s.order.forEach(v => v.acted = false); } }
  while (!current(s).alive && !s.over);
  checkEnd(s);
}
function checkEnd(s) {
  if (!s.units.some(u => u.alive && u.side === 1)) s.over = 'victory';
  if (!s.units.some(u => u.alive && u.side === 0)) s.over = 'defeat';
}
export function log(s, line) { s.log.push(line); if (s.log.length > 7) s.log.shift(); }

// FLOODLINE renderer: a rain-drowned city board where the flood state is
// readable at thumbnail size — depth is colour, the tide meter is huge,
// move range and damage preview are drawn on the board itself.
import { ABILITIES, BOSSES, CAMPAIGN, COUNTS, MAPS, UNITS } from './data.js';
import { H, W, at, current, moveRange } from './state.js';
import { previewDamage } from './ai.js';

const BX = 36, BY = 118, TW = 72, TH = 56;
export const tileXY = (x, y) => [BX + x * TW, BY + y * TH];
let grainSeed = 7;
function grain() { grainSeed = (grainSeed * 48271) % 2147483647; return grainSeed / 2147483647; }

export function draw(ctx, s, view, t) {
  grainSeed = 7;
  sky(ctx, t);
  if (view === 'campaign') return campaign(ctx, s, t);
  if (view === 'codex') return codex(ctx, s, t);
  header(ctx, s);
  board(ctx, s, t);
  units(ctx, s, t);
  fx(ctx, s, t);
  sidePanel(ctx, s);
  footer(ctx, s);
  rain(ctx, t);
  vignette(ctx);
}
function sky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#0a2e47'); g.addColorStop(0.45, '#071e30'); g.addColorStop(1, '#03101b');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  // moon + halo
  const mg = ctx.createRadialGradient(1120, 74, 8, 1120, 74, 150);
  mg.addColorStop(0, 'rgba(255,244,200,.95)'); mg.addColorStop(0.18, 'rgba(255,230,160,.35)'); mg.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(1120, 74, 150, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(1120, 74, 30, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(190,170,120,.5)';
  [[1110,64,7],[1132,84,5],[1118,88,4]].forEach(([x,y,r]) => { ctx.beginPath(); ctx.arc(x,y,r,0,7); ctx.fill(); });
  // drowned skyline silhouette with lit windows
  ctx.fillStyle = '#062033';
  for (let i = 0; i < 26; i++) {
    const w = 34 + grain() * 46, h = 60 + grain() * 130, x = i * 50 - 8;
    ctx.fillRect(x, 150 - h, w, h + 40);
    if (grain() < 0.5) { ctx.beginPath(); ctx.moveTo(x, 150 - h); ctx.lineTo(x + w / 2, 122 - h); ctx.lineTo(x + w, 150 - h); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,205,110,.85)';
    for (let k = 0; k < 7; k++) if (grain() < 0.55) ctx.fillRect(x + 5 + grain() * (w - 12), 158 - h + grain() * h * 0.8, 4, 6);
    ctx.fillStyle = '#062033';
  }
  ctx.fillStyle = 'rgba(90,180,220,.16)'; ctx.fillRect(0, 148, 1280, 3);
}
function header(ctx, s) {
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#eaf7ff'; ctx.font = '900 44px system-ui, sans-serif';
  ctx.fillText('FLOODLINE', 36, 44);
  ctx.fillStyle = '#ffd166'; ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText('every tile you leave floods = your mana', 292, 46);
  ctx.fillStyle = '#9fd4ea'; ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(`Battle ${s.spec.n} of ${COUNTS.battles} · ${s.spec.map} · ${s.spec.objective} · Round ${s.round}`, 38, 80);
  // turn order strip
  const alive = s.order.filter(u => u.alive);
  alive.slice(0, 12).forEach((u, i) => {
    const x = 700 + i * 46, y = 34;
    const active = u === current(s);
    ctx.fillStyle = active ? '#ffd166' : u.side === 0 ? 'rgba(76,201,240,.85)' : 'rgba(239,71,111,.85)';
    roundRect(ctx, x, y - 18, 40, 36, 9); ctx.fill();
    ctx.fillStyle = '#04121e'; ctx.font = '900 19px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(u.glyph, x + 20, y + 1); ctx.textAlign = 'left';
    if (active) { ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.moveTo(x + 12, y + 24); ctx.lineTo(x + 28, y + 24); ctx.lineTo(x + 20, y + 34); ctx.fill(); }
  });
  ctx.fillStyle = '#9fd4ea'; ctx.font = '700 12px system-ui'; ctx.fillText('TURN ORDER', 700, 86);
}
function board(ctx, s, t) {
  const u = current(s);
  const range = s.over ? new Map() : moveRange(s, u);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const [px, py] = tileXY(x, y);
    const i = at(s, x, y), d = s.depth[i], h = s.height[i];
    const lift = h * 5;
    // tile side (depth of the street)
    ctx.fillStyle = '#0a2436'; ctx.fillRect(px + 2, py + TH - 8 - lift, TW - 4, 10);
    const cols = ['#3d5a4c', '#2e6f8e', '#1d5f9e', '#123f7d'];
    const top = ctx.createLinearGradient(px, py - lift, px, py + TH - lift);
    top.addColorStop(0, lighten(cols[d], 26)); top.addColorStop(1, cols[d]);
    ctx.fillStyle = top;
    roundRect(ctx, px + 2, py + 2 - lift, TW - 4, TH - 6, 7); ctx.fill();
    // stone speckle / water sparkle
    for (let k = 0; k < 9; k++) {
      ctx.fillStyle = d ? `rgba(190,235,255,${0.12 + grain() * 0.3})` : `rgba(0,0,0,${0.08 + grain() * 0.16})`;
      ctx.fillRect(px + 5 + grain() * (TW - 12), py + 5 - lift + grain() * (TH - 16), d ? 7 : 3, 2);
    }
    if (d > 0) { // animated wave lines, depth pips
      ctx.strokeStyle = 'rgba(200,240,255,.55)'; ctx.lineWidth = 2; ctx.beginPath();
      for (let px2 = 6; px2 < TW - 8; px2 += 4) {
        const wy = py + TH - 16 - lift + Math.sin((px2 + x * 40 + t * 2.4)) * 2.4;
        px2 === 6 ? ctx.moveTo(px + px2, wy) : ctx.lineTo(px + px2, wy);
      }
      ctx.stroke();
      for (let p = 0; p < d; p++) { ctx.fillStyle = '#bfe9ff'; ctx.beginPath(); ctx.arc(px + 12 + p * 11, py + 12 - lift, 3.4, 0, 7); ctx.fill(); }
    }
    if (s.terrain[i] === 'ruin') { ctx.fillStyle = 'rgba(20,26,30,.75)'; ctx.fillRect(px + 12, py + 16 - lift, 30, 18); ctx.fillRect(px + 18, py + 8 - lift, 12, 12); }
    if (s.terrain[i] === 'reeds') { ctx.strokeStyle = '#7fb069'; ctx.lineWidth = 2.4;
      for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(px + 14 + k * 8, py + TH - 12 - lift); ctx.quadraticCurveTo(px + 12 + k * 8, py + 22 - lift, px + 18 + k * 8, py + 12 - lift); ctx.stroke(); } }
    if (s.terrain[i] === 'bell') { ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(px + TW / 2, py + 20 - lift, 9, Math.PI, 0); ctx.fill(); ctx.fillRect(px + TW / 2 - 11, py + 20 - lift, 22, 4); }
    if (range.has(i)) {
      ctx.fillStyle = `rgba(255,209,102,${0.34 + 0.13 * Math.sin(t * 4)})`;
      roundRect(ctx, px + 5, py + 5 - lift, TW - 10, TH - 12, 6); ctx.fill();
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(6,24,38,.55)'; ctx.lineWidth = 1;
    roundRect(ctx, px + 2, py + 2 - lift, TW - 4, TH - 6, 7); ctx.stroke();
  }
}
function units(ctx, s, t) {
  const u = current(s);
  const sorted = [...s.units].filter(v => v.alive).sort((a, b) => a.y - b.y);
  for (const v of sorted) {
    const [px, py] = tileXY(v.x, v.y);
    const lift = s.height[at(s, v.x, v.y)] * 5;
    const cx = px + TW / 2, base = py + TH - 10 - lift + Math.sin(t * 3 + v.x) * 1.4;
    // shadow + reflection in floodwater
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(cx, base + 3, 20, 6, 0, 0, 7); ctx.fill();
    if (s.depth[at(s, v.x, v.y)] > 0) { ctx.fillStyle = 'rgba(160,225,255,.28)'; ctx.beginPath(); ctx.ellipse(cx, base + 6, 24 + Math.sin(t * 4 + v.y) * 3, 5, 0, 0, 7); ctx.fill(); }
    const foe = v.side === 1;
    const body = foe ? '#5b2333' : '#173f5f';
    // cloak body (distinct silhouette per kind via glyph crest + weapon)
    ctx.fillStyle = body; ctx.beginPath();
    ctx.moveTo(cx - 15, base); ctx.quadraticCurveTo(cx - 17, base - 30, cx - 8, base - 40);
    ctx.lineTo(cx + 8, base - 40); ctx.quadraticCurveTo(cx + 17, base - 30, cx + 15, base); ctx.closePath(); ctx.fill();
    ctx.fillStyle = v.colour; ctx.fillRect(cx - 15, base - 14, 30, 5); // sash
    ctx.fillStyle = '#f2c9a0'; ctx.beginPath(); ctx.arc(cx, base - 47, 10, 0, 7); ctx.fill(); // head
    ctx.fillStyle = v.colour; ctx.beginPath(); ctx.arc(cx, base - 51, 11, Math.PI, 0); ctx.fill(); // hood/helm
    ctx.fillRect(cx - 12, base - 52, 24, 3);
    // weapon by range: spear for melee, staff/bow for ranged
    ctx.strokeStyle = '#d9c7a7'; ctx.lineWidth = 3.4; ctx.beginPath();
    if (v.range >= 3) { ctx.moveTo(cx + 14, base - 2); ctx.lineTo(cx + 20, base - 56); ctx.stroke();
      ctx.fillStyle = '#aee9ff'; ctx.beginPath(); ctx.arc(cx + 20, base - 58, 5.5, 0, 7); ctx.fill(); }
    else { ctx.moveTo(cx + 12, base - 6); ctx.lineTo(cx + 24, base - 48); ctx.stroke();
      ctx.fillStyle = '#e8f6ff'; ctx.beginPath(); ctx.moveTo(cx + 24, base - 58); ctx.lineTo(cx + 19, base - 44); ctx.lineTo(cx + 29, base - 44); ctx.fill(); }
    // glyph crest
    ctx.fillStyle = '#04121e'; ctx.beginPath(); ctx.arc(cx, base - 28, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 12px system-ui'; ctx.textAlign = 'center'; ctx.fillText(v.glyph, cx, base - 27); ctx.textAlign = 'left';
    if (v.boss) { ctx.fillStyle = '#ffd166'; ctx.font = '900 13px system-ui'; ctx.textAlign = 'center'; ctx.fillText('★ BOSS ★', cx, base - 70); ctx.textAlign = 'left'; }
    // hp bar
    ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillRect(cx - 19, base + 8, 38, 7);
    ctx.fillStyle = v.hp / v.maxHp > 0.45 ? '#80ed99' : v.hp / v.maxHp > 0.22 ? '#ffd166' : '#ef476f';
    ctx.fillRect(cx - 18, base + 9, 36 * Math.max(0, v.hp / v.maxHp), 5);
    if (v === u && !s.over) {
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, base + 4, 27, 9, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = '#ffd166'; ctx.beginPath();
      const bob = Math.sin(t * 5) * 3;
      ctx.moveTo(cx - 8, base - 78 + bob); ctx.lineTo(cx + 8, base - 78 + bob); ctx.lineTo(cx, base - 66 + bob); ctx.fill();
    }
    // damage preview on foes in range of the active unit
    if (!s.over && foe && Math.abs(v.x - u.x) + Math.abs(v.y - u.y) <= u.range && u.side === 0) {
      const p = previewDamage(s, u, v);
      ctx.fillStyle = p.lethal ? '#ef476f' : 'rgba(4,18,30,.88)';
      roundRect(ctx, cx - 34, base - 96, 68, 22, 6); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = '800 13px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(p.lethal ? `${p.total} LETHAL!` : `${p.total} damage`, cx, base - 84); ctx.textAlign = 'left';
    }
  }
}
function fx(ctx, s, t) {
  for (const f of s.fx) {
    const [px, py] = tileXY(f.x, f.y); const cx = px + TW / 2, cy = py + 22;
    if (f.kind === 'splash') {
      ctx.strokeStyle = `rgba(170,230,255,${1 - f.t})`; ctx.lineWidth = 3;
      for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(cx, cy + 16);
        ctx.lineTo(cx + Math.cos(a) * (12 + f.t * 26), cy + 16 + Math.sin(a) * (5 + f.t * 12) - f.t * 16); ctx.stroke(); }
    }
    if (f.text) { ctx.fillStyle = f.kind === 'heal' ? '#80ed99' : '#ffd166';
      ctx.font = '900 21px system-ui'; ctx.textAlign = 'center';
      ctx.fillText(f.text, cx, cy - 26 - f.t * 30); ctx.textAlign = 'left'; }
  }
}
function sidePanel(ctx, s) {
  const x = 928, u = current(s);
  ctx.fillStyle = 'rgba(4,22,36,.88)'; roundRect(ctx, x, 104, 316, 520, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(120,200,230,.35)'; ctx.lineWidth = 1.5; ctx.stroke();
  // tide meter: the resource, huge
  ctx.fillStyle = '#9fd4ea'; ctx.font = '800 13px system-ui'; ctx.fillText('TIDE — floodwater you made, mana you spend', x + 18, 128);
  const frac = Math.min(1, s.tide / 30);
  ctx.fillStyle = '#0a2c42'; roundRect(ctx, x + 18, 140, 280, 34, 9); ctx.fill();
  const tg = ctx.createLinearGradient(x, 0, x + 300, 0);
  tg.addColorStop(0, '#1d7fb8'); tg.addColorStop(1, '#6ee7ff');
  ctx.fillStyle = tg; roundRect(ctx, x + 18, 140, 280 * frac, 34, 9); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '900 24px system-ui'; ctx.fillText(`TIDE ${s.tide}`, x + 28, 158);
  ctx.font = '700 13px system-ui'; ctx.fillStyle = '#cdeffb';
  ctx.fillText(`tiles you flooded: ${s.floodedByYou} · tide spent: ${s.spent}`, x + 130, 158);
  // active unit card
  ctx.fillStyle = u.colour; roundRect(ctx, x + 18, 192, 52, 52, 12); ctx.fill();
  ctx.fillStyle = '#04121e'; ctx.font = '900 30px system-ui'; ctx.textAlign = 'center'; ctx.fillText(u.glyph, x + 44, 220); ctx.textAlign = 'left';
  ctx.fillStyle = '#fff'; ctx.font = '900 21px system-ui'; ctx.fillText(u.name, x + 82, 208);
  ctx.fillStyle = '#9fd4ea'; ctx.font = '600 13.5px system-ui';
  ctx.fillText(u.role, x + 82, 230);
  ctx.fillStyle = '#eaf7ff'; ctx.font = '700 15px system-ui';
  ctx.fillText(`HP ${Math.max(0, u.hp)}/${u.maxHp}   Move ${u.move}   Range ${u.range}   Dmg ${u.dmg}`, x + 18, 266);
  ctx.fillText(`Standing depth ${s.depth[at(s, u.x, u.y)]} · height ${s.height[at(s, u.x, u.y)]} · ${u.side === 0 ? 'YOUR TURN' : 'ENEMY TURN'}`, x + 18, 290);
  // abilities with costs
  ctx.fillStyle = '#ffd166'; ctx.font = '800 13px system-ui'; ctx.fillText('TIDE ABILITIES (keys 1–4)', x + 18, 322);
  const four = [0, 1, 3, 5];
  four.forEach((ai, i) => {
    const [name, cost, , text] = ABILITIES[ai]; const y = 336 + i * 52;
    ctx.fillStyle = s.tide >= cost ? 'rgba(29,95,158,.55)' : 'rgba(40,50,60,.55)';
    roundRect(ctx, x + 18, y, 280, 44, 9); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 15px system-ui'; ctx.fillText(`${i + 1}  ${name}`, x + 30, y + 16);
    ctx.fillStyle = '#ffd166'; ctx.font = '900 15px system-ui'; ctx.textAlign = 'right'; ctx.fillText(`tide ${cost}`, x + 286, y + 16); ctx.textAlign = 'left';
    ctx.fillStyle = '#bfe6f5'; ctx.font = '600 12px system-ui'; ctx.fillText(text, x + 30, y + 34);
  });
  // battle log
  ctx.fillStyle = '#ffd166'; ctx.font = '800 13px system-ui'; ctx.fillText('BATTLE LOG', x + 18, 556);
  ctx.fillStyle = '#cdeffb'; ctx.font = '600 12.5px system-ui';
  s.log.slice(-4).forEach((line, i) => ctx.fillText(truncate(line, 46), x + 18, 578 + i * 17));
}
function footer(ctx, s) {
  ctx.fillStyle = 'rgba(4,22,36,.88)'; roundRect(ctx, 36, 640, 864, 56, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(120,200,230,.3)'; ctx.stroke();
  ctx.fillStyle = '#eaf7ff'; ctx.font = '800 16px system-ui';
  const heroes = s.units.filter(u => u.alive && u.side === 0).length;
  const foes = s.units.filter(u => u.alive && u.side === 1).length;
  ctx.fillText(s.over ? (s.over === 'victory' ? 'VICTORY — the street is yours, and it is underwater.' : 'DEFEAT — the tide collects everyone.')
    : `Heroes ${heroes}  vs  Foes ${foes}    ·    kills ${s.kills}    ·    deep water (depth 3) costs 3 hp a turn    ·    wet foes take +2 dmg per depth`, 56, 668);
}
function campaign(ctx, s, t) {
  header(ctx, s);
  ctx.fillStyle = '#eaf7ff'; ctx.font = '900 34px system-ui';
  ctx.fillText(`The drowning campaign — ${COUNTS.battles} battles, ${COUNTS.maps} maps, ${COUNTS.bosses} bosses`, 48, 128);
  MAPS.forEach((name, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 48 + col * 202, y = 162 + row * 158;
    const g = ctx.createLinearGradient(x, y, x, y + 138);
    g.addColorStop(0, ['#14507a', '#1d5f9e', '#0f3d63'][i % 3]); g.addColorStop(1, '#062033');
    ctx.fillStyle = g; roundRect(ctx, x, y, 188, 138, 14); ctx.fill();
    ctx.strokeStyle = i === s.index % 18 ? '#ffd166' : 'rgba(140,210,240,.3)'; ctx.lineWidth = i === s.index % 18 ? 3 : 1.2; ctx.stroke();
    // mini flooded map art
    for (let k = 0; k < 26; k++) { ctx.fillStyle = `rgba(170,230,255,${0.1 + grain() * 0.35})`;
      ctx.fillRect(x + 10 + grain() * 168, y + 34 + grain() * 62, 14, 3); }
    ctx.fillStyle = '#ffd166'; ctx.font = '900 15px system-ui'; ctx.fillText(`MAP ${i + 1}`, x + 14, y + 22);
    ctx.fillStyle = '#fff'; ctx.font = '800 16.5px system-ui';
    wrap(ctx, name, x + 14, y + 108, 164, 19);
  });
  ctx.fillStyle = '#bfe6f5'; ctx.font = '700 16px system-ui';
  ctx.fillText(`Bosses: ${BOSSES.join(' · ')}`, 48, 672);
  rain(ctx, t); vignette(ctx);
}
function codex(ctx, s, t) {
  header(ctx, s);
  ctx.fillStyle = '#eaf7ff'; ctx.font = '900 32px system-ui';
  ctx.fillText(`${COUNTS.units} unit kinds · ${COUNTS.abilities} tide abilities — all paid for in floodwater`, 48, 126);
  UNITS.forEach(([name, glyph, hp, move, range, dmg, , colour, role], i) => {
    const col = i % 7, row = Math.floor(i / 7);
    const x = 48 + col * 172, y = 148 + row * 150;
    ctx.fillStyle = 'rgba(6,32,51,.92)'; roundRect(ctx, x, y, 160, 138, 13); ctx.fill();
    ctx.strokeStyle = 'rgba(140,210,240,.3)'; ctx.stroke();
    ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x + 34, y + 36, 21, 0, 7); ctx.fill();
    ctx.fillStyle = '#04121e'; ctx.font = '900 22px system-ui'; ctx.textAlign = 'center'; ctx.fillText(glyph, x + 34, y + 38); ctx.textAlign = 'left';
    ctx.fillStyle = '#fff'; ctx.font = '800 14.5px system-ui'; wrap(ctx, name, x + 64, y + 28, 92, 17);
    ctx.fillStyle = '#9fd4ea'; ctx.font = '700 12.5px system-ui';
    ctx.fillText(`HP ${hp} · Move ${move}`, x + 14, y + 76);
    ctx.fillText(`Range ${range} · Dmg ${dmg}`, x + 14, y + 94);
    ctx.fillStyle = '#cdeffb'; ctx.font = '600 11.5px system-ui'; wrap(ctx, role, x + 14, y + 114, 134, 14);
  });
  ABILITIES.slice(0, 16).forEach(([name, cost], i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 48 + col * 302, y = 462 + row * 52;
    ctx.fillStyle = 'rgba(29,95,158,.5)'; roundRect(ctx, x, y, 290, 42, 9); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 15px system-ui'; ctx.fillText(name, x + 14, y + 22);
    ctx.fillStyle = '#ffd166'; ctx.textAlign = 'right'; ctx.fillText(`tide ${cost}`, x + 276, y + 22); ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#bfe6f5'; ctx.font = '700 15px system-ui';
  ctx.fillText('…and 16 more in the full codex. Every one spends the flood your own footsteps made.', 48, 692);
  rain(ctx, t); vignette(ctx);
}
function rain(ctx, t) {
  ctx.strokeStyle = 'rgba(180,225,250,.34)'; ctx.lineWidth = 1.6; ctx.beginPath();
  for (let i = 0; i < 130; i++) {
    const x = (grain() * 1400 + t * 130) % 1320 - 20, y = (grain() * 760 + t * 420) % 740;
    ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17);
  }
  ctx.stroke();
}
function vignette(ctx) {
  const g = ctx.createRadialGradient(640, 360, 420, 640, 360, 860);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.42)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function lighten(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (n >> 16) + amt), g = Math.min(255, ((n >> 8) & 255) + amt), b = Math.min(255, (n & 255) + amt);
  return `rgb(${r},${g},${b})`;
}
function truncate(s, n) { return s.length > n ? s.slice(0, n - 1) + '…' : s; }
function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { ctx.fillText(line, x, yy); yy += lh; line = ''; }
    line += w + ' ';
  }
  ctx.fillText(line.trim(), x, yy);
}
export { CAMPAIGN };

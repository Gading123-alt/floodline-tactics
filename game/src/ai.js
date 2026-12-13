// FLOODLINE autopilot + enemy brain. Cold play: with no human input the
// whole battle plays itself to victory or defeat, then the next of the
// 120 campaign battles begins. Enemies use the same flood economy.
import { attack, castAbility, current, endTurn, moveRange, moveUnit, nearestFoe, at } from './state.js';

export function takeTurn(s) {
  if (s.over) return;
  const u = current(s);
  const foe = nearestFoe(s, u);
  if (!foe) return;
  const dist = Math.abs(foe.x - u.x) + Math.abs(foe.y - u.y);
  const pool = u.side === 0 ? s.tide : s.foeTide;
  // Spend tide when rich: brine the wettest foe, raise streets when dry.
  if (pool >= 10 && dist <= 4) castAbility(s, u, 2);
  else if (pool >= 8 && s.depth[at(s, u.x, u.y)] === 0) castAbility(s, u, 0);
  if (dist > u.range) {
    const options = [...moveRange(s, u).keys()].map(i => [i % 12, Math.floor(i / 12)]);
    options.sort((a, b) => {
      const da = Math.abs(foe.x - a[0]) + Math.abs(foe.y - a[1]);
      const db = Math.abs(foe.x - b[0]) + Math.abs(foe.y - b[1]);
      const wetA = s.depth[at(s, a[0], a[1])] >= 3 ? 3 : 0;
      const wetB = s.depth[at(s, b[0], b[1])] >= 3 ? 3 : 0;
      return (da + wetA) - (db + wetB);
    });
    if (options.length) moveUnit(s, u, options[0][0], options[0][1]);
  }
  const foe2 = nearestFoe(s, u);
  if (foe2 && Math.abs(foe2.x - u.x) + Math.abs(foe2.y - u.y) <= u.range) attack(s, u, foe2);
  else if (u.hp < u.maxHp * 0.4 && pool >= 5) castAbility(s, u, 3);
  endTurn(s);
}
export function previewDamage(s, u, target) {
  const wet = s.depth[at(s, target.x, target.y)];
  const high = s.height[at(s, u.x, u.y)] > s.height[at(s, target.x, target.y)] ? 2 : 0;
  return { total: u.dmg + wet * 2 + high, wet: wet * 2, high, lethal: u.dmg + wet * 2 + high >= target.hp };
}

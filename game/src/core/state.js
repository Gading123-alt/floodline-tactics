// state.js — battle state construction: spawn heroes and enemies onto a mission map.
import { buildTerrainGrid } from "./grid.js";
import { buildTurnQueue, startUnitTurn, activeUnit } from "./turn-order.js";
import { HERO_ORDER, heroClass } from "../data/unit-classes.js";
import { enemyType } from "../data/enemy-types.js";
import { createSeededRandom } from "./rng.js";

let nextUnitId = 1;
export function spawnUnit(team, classId, col, row, options = {}) {
  const base = team === "hero" ? heroClass(classId) : enemyType(classId);
  const bossBoost = options.boss ? { hp: 12, atk: 2, def: 1 } : { hp: 0, atk: 0, def: 0 };
  return {
    id: nextUnitId++, team, classId,
    name: options.boss ? "Flood Warden" : base.name,
    title: base.title, col, row,
    maxHp: base.hp + bossBoost.hp, hp: base.hp + bossBoost.hp,
    move: base.move, moveLeft: base.move,
    rangeMin: base.rangeMin, rangeMax: base.rangeMax,
    atk: base.atk + bossBoost.atk, def: base.def + bossBoost.def,
    hit: base.hit, crit: base.crit, critBonus: 0,
    initiative: base.initiative, ability: base.ability, cooldown: 0,
    color: base.color, accent: base.accent, skin: base.skin,
    boss: Boolean(options.boss), hasActed: false, hasMoved: false,
    drawX: col, drawY: row, flash: 0, bobSeed: (col * 7 + row * 13) % 10,
  };
}

export function createBattle(mission, seed) {
  nextUnitId = 1;
  const units = [];
  HERO_ORDER.forEach((classId, i) => {
    const [col, row] = mission.heroes[i];
    units.push(spawnUnit("hero", classId, col, row));
  });
  for (const spec of mission.enemies) {
    units.push(spawnUnit("enemy", spec.type, spec.col, spec.row, { boss: spec.boss }));
  }
  const state = {
    mission, terrain: buildTerrainGrid(mission.map), units,
    flood: new Map(), floodedCount: 0,
    round: 1, queue: [], queueIndex: 0,
    rng: createSeededRandom(seed || 1), seed: seed || 1,
    log: [], result: null, kills: 0, heroLosses: 0,
    banner: "", bannerUntil: 0,
  };
  state.queue = buildTurnQueue(state);
  const first = activeUnit(state);
  if (first) startUnitTurn(state, first);
  pushLog(state, "Mission " + mission.id + ": " + mission.name + " — " + mission.objective + ".");
  pushLog(state, "Every tile you leave floods. Bridges never do.");
  return state;
}
export function pushLog(state, text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.shift();
}
export function checkBattleEnd(state) {
  const heroesAlive = state.units.some((u) => u.team === "hero" && u.hp > 0);
  const enemiesAlive = state.units.some((u) => u.team === "enemy" && u.hp > 0);
  if (!enemiesAlive) state.result = "victory";
  else if (!heroesAlive) state.result = "defeat";
  return state.result;
}
export function battleStars(state) {
  if (state.result !== "victory") return 0;
  let stars = 1;
  if (state.heroLosses === 0) stars += 1;
  if (state.round <= 6) stars += 1;
  return stars;
}

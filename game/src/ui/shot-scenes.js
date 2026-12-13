// shot-scenes.js — staged mid-battle scenes for screenshots (?shot=cover|range|flood|mission).
// These are real battle states built with the game's own rules: flood trails are laid by
// floodTileLeftBehind, previews by previewAttack, ranges by computeMoveRange.
import { createBattle } from "../core/state.js";
import { missionById } from "../data/missions.js";
import { floodTileLeftBehind } from "../core/flood.js";
import { computeMoveRange } from "../core/pathfinding.js";
import { previewAttack, attackRangeTiles } from "../core/combat.js";
import { createEffects, addFloater } from "../render/particles.js";
import { tileCenterX, tileCenterY } from "../config.js";

function place(unit, col, row, hp) {
  unit.col = col; unit.row = row; unit.drawX = col; unit.drawY = row;
  if (hp) unit.hp = hp;
  return unit;
}
function hero(state, classId) { return state.units.find((u) => u.team === "hero" && u.classId === classId); }
function enemies(state, classId) { return state.units.filter((u) => u.team === "enemy" && u.classId === classId); }
function layFloodTrail(state, tiles, deepTiles = []) {
  for (const [col, row] of tiles) floodTileLeftBehind(state, col, row);
  for (const [col, row] of deepTiles) {
    floodTileLeftBehind(state, col, row);
    floodTileLeftBehind(state, col, row);
  }
}
function setActive(state, unit, round) {
  state.round = round;
  state.queueIndex = Math.max(0, state.queue.indexOf(unit.id));
  unit.moveLeft = unit.move;
  unit.hasActed = false;
}
// Fixed-offset splash droplets so staged screenshots render the same every time.
function frozenSplash(fx, col, row, scale = 1) {
  const cx = tileCenterX(col), cy = tileCenterY(row) + 14;
  const drops = [[-22, -26], [-14, -42], [-5, -54], [4, -60], [13, -46], [21, -30], [-18, -12], [17, -14], [0, -38], [8, -24]];
  for (const [dx, dy] of drops) {
    fx.particles.push({
      x: cx + dx * scale, y: cy + dy * scale, vx: 0, vy: 0,
      life: 0.1, maxLife: 1, size: 3.4 * scale,
      color: dx % 2 ? "#bfeaff" : "#3fa9e0", gravity: 0,
    });
  }
}
function frozenFloater(fx, col, row, text, color, size = 25) {
  addFloater(fx, col, row, text, color, size);
  fx.floaters[fx.floaters.length - 1].life = 0.35;
}
function baseView(active) {
  return {
    active, moveRange: null, rangeTiles: null, abilityTiles: null,
    hoverPath: null, cursor: null, preview: null, previewTarget: null,
    bannerText: "", bannerColor: "#ffffff", hoverButton: null,
    hoverMission: null, demo: false, muted: false, still: true,
  };
}

export function stageCoverScene() {
  const state = createBattle(missionById(3), 7);
  const lancer = place(hero(state, "lancer"), 6, 3, 26);
  place(hero(state, "archer"), 9, 2, 22);
  place(hero(state, "scout"), 8, 4, 19);
  place(hero(state, "tidecaller"), 4, 5, 24);
  place(hero(state, "bulwark"), 6, 6, 38);
  place(hero(state, "alchemist"), 3, 6, 23);
  const brute = place(enemies(state, "brute")[0], 8, 3, 17);
  place(enemies(state, "warden")[0], 9, 4, 31);
  place(enemies(state, "spitter")[0], 10, 2, 22);
  place(enemies(state, "hexer")[0], 11, 5, 21);
  place(enemies(state, "skitter")[0], 7, 6, 14);
  place(enemies(state, "skitter")[1], 9, 7, 20);
  place(enemies(state, "brute")[1], 10, 6, 36);
  layFloodTrail(state,
    [[2, 3], [3, 3], [5, 4], [6, 4], [7, 4], [6, 2], [7, 2], [8, 2], [3, 5], [1, 6], [2, 6], [10, 3], [9, 3], [9, 6], [8, 7]],
    [[4, 3], [5, 3], [4, 6], [5, 6]]);
  setActive(state, lancer, 3);
  state.log = [
    "Scout flanked the Brute: +15 hit, +2 damage.",
    "Tidecaller flooded the west road shut.",
    "Archer holds the hill: range +1.",
    "Lancer to move — the Brute is cornered.",
  ];
  const view = baseView(lancer);
  view.moveRange = computeMoveRange(state, lancer);
  view.rangeTiles = attackRangeTiles(state, lancer);
  view.previewTarget = brute;
  view.preview = previewAttack(state, lancer, brute);
  view.bannerText = "ROUND 3 · LANCER — FLANK THE BRUTE!";
  view.bannerColor = "#ffd75e";
  const fx = createEffects();
  frozenSplash(fx, 5, 3, 1.1);
  frozenSplash(fx, 8, 4, 0.9);
  frozenFloater(fx, 9, 4, "-12 CRIT!", "#ffd75e", 27);
  frozenFloater(fx, 4, 5, "FLOODLINE!", "#6ef2e2", 23);
  return { state, view, fx, screen: "battle" };
}

export function stageRangeScene() {
  const state = createBattle(missionById(1), 11);
  const archer = place(hero(state, "archer"), 9, 4, 22); // the hill tile: +1 range, +10 hit
  place(hero(state, "lancer"), 6, 4, 30);
  place(hero(state, "scout"), 7, 5, 24);
  place(hero(state, "tidecaller"), 4, 6, 24);
  place(hero(state, "bulwark"), 6, 3, 42);
  place(hero(state, "alchemist"), 3, 4, 23);
  place(enemies(state, "brute")[0], 11, 4, 29);
  place(enemies(state, "spitter")[0], 9, 1, 22);
  const forestSkitter = place(enemies(state, "skitter")[0], 9, 6, 20);
  place(enemies(state, "skitter")[1], 8, 7, 15);
  place(enemies(state, "skitter")[2], 10, 6, 20);
  layFloodTrail(state,
    [[2, 4], [3, 4], [4, 4], [6, 5], [5, 3], [2, 6], [3, 6], [10, 3], [10, 5], [7, 7]],
    [[5, 4], [4, 5]]);
  setActive(state, archer, 2);
  state.log = [
    "Archer climbs the hill: +1 range, +10 hit.",
    "Skitter hides in pinewood: -20 hit cover.",
    "Preview shows both — then you decide.",
  ];
  const view = baseView(archer);
  view.moveRange = computeMoveRange(state, archer);
  view.rangeTiles = attackRangeTiles(state, archer);
  view.previewTarget = forestSkitter;
  view.preview = previewAttack(state, archer, forestSkitter);
  view.bannerText = "HILLTOP ARCHER — RANGE 5, COVER OR NOT";
  view.bannerColor = "#bfeaff";
  const fx = createEffects();
  frozenSplash(fx, 5, 4, 1);
  frozenFloater(fx, 10, 4, "MISS — pinewood cover!", "#ff9a7a", 22);
  return { state, view, fx, screen: "battle" };
}

export function stageFloodScene() {
  const state = createBattle(missionById(2), 5);
  place(hero(state, "bulwark"), 7, 4, 39);
  place(hero(state, "tidecaller"), 8, 1, 24);
  place(hero(state, "lancer"), 4, 4, 27);
  place(hero(state, "archer"), 3, 2, 22);
  place(hero(state, "scout"), 7, 3, 21);
  place(hero(state, "alchemist"), 3, 6, 23);
  const brute = place(enemies(state, "brute")[0], 8, 4, 19);
  place(enemies(state, "warden")[0], 6, 4, 34);
  place(enemies(state, "spitter")[0], 10, 1, 22);
  place(enemies(state, "hexer")[0], 11, 4, 21);
  place(enemies(state, "skitter")[0], 9, 6, 20);
  place(enemies(state, "skitter")[1], 10, 7, 16);
  layFloodTrail(state,
    [[2, 4], [3, 4], [2, 2], [3, 6], [4, 6], [9, 3], [9, 5], [10, 4], [7, 5], [7, 6]],
    [[8, 2], [8, 3], [8, 4], [8, 5], [4, 5], [4, 3]]);
  setActive(state, brute, 4);
  state.log = [
    "Bulwark Shove: Brute pushed 2 tiles east.",
    "Deep flood landing: +6 damage!",
    "Tidecaller's Floodline drowned column 8.",
    "Brute ends his turn in deep water: -5, dragged south.",
  ];
  const view = baseView(brute);
  view.moveRange = computeMoveRange(state, brute);
  view.rangeTiles = attackRangeTiles(state, brute);
  view.abilityTiles = [{ col: 8, row: 2 }, { col: 8, row: 3 }, { col: 8, row: 4 }, { col: 8, row: 5 }];
  view.bannerText = "BRUTE DROWNING IN DEEP FLOOD!";
  view.bannerColor = "#7fd4ff";
  const fx = createEffects();
  frozenSplash(fx, 8, 4, 1.35);
  frozenSplash(fx, 8, 3, 1);
  frozenSplash(fx, 8, 5, 1);
  frozenFloater(fx, 8, 4, "PUSHED INTO DEEP FLOOD -6", "#7fd4ff", 24);
  frozenFloater(fx, 8, 1, "FLOODLINE!", "#6ef2e2", 24);
  return { state, view, fx, screen: "battle" };
}

export function stageMissionScene() {
  const state = createBattle(missionById(1), 3);
  const view = baseView(null);
  view.hoverMission = 4;
  const campaign = { unlocked: 4, stars: { 1: 3, 2: 2, 3: 1 }, victories: 3 };
  return { state, view, fx: createEffects(), screen: "campaign", campaign };
}

export function stageShotScene(name) {
  if (name === "cover") return stageCoverScene();
  if (name === "range") return stageRangeScene();
  if (name === "flood") return stageFloodScene();
  if (name === "mission") return stageMissionScene();
  return null;
}

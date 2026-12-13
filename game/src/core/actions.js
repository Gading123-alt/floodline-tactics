// actions.js — executing moves, attacks, pushes and abilities; returns events for effects.
import { terrainAt, setTerrain, unitAt, inBounds, crossTiles, lineTiles, directionBetween } from "./grid.js";
import { floodTileLeftBehind, floodDepthAt, applyFloodAtTurnEnd } from "./flood.js";
import { resolveAttack, previewAttack } from "./combat.js";
import { abilityOf } from "../data/abilities.js";
import { pushLog, checkBattleEnd } from "./state.js";

// One step of a walk: the tile left behind floods. This is the whole game in one function.
export function stepUnitTo(state, unit, col, row, events) {
  const depth = floodTileLeftBehind(state, unit.col, unit.row);
  events.push({ kind: "flood", col: unit.col, row: unit.row, depth });
  unit.col = col; unit.row = row;
  unit.hasMoved = true;
}
export function walkPath(state, unit, path, events) {
  for (const tile of path) stepUnitTo(state, unit, tile.col, tile.row, events);
}

// Push a unit along a direction; rock/water/edge slams and flood landings hurt.
export function pushUnit(state, target, dc, dr, distance, events) {
  let pushed = 0, slam = false;
  for (let i = 0; i < distance; i++) {
    const col = target.col + dc, row = target.row + dr;
    if (!inBounds(col, row)) { slam = true; break; }
    const terrainId = terrainAt(state, col, row);
    if (terrainId === "rock" || unitAt(state, col, row)) { slam = true; break; }
    if (terrainId === "water") {
      target.hp -= 6; slam = true;
      events.push({ kind: "riverSlam", unit: target, damage: 6 });
      break;
    }
    floodTileLeftBehind(state, target.col, target.row);
    target.col = col; target.row = row; pushed += 1;
  }
  const depth = floodDepthAt(state, target.col, target.row);
  let bonus = 0;
  if (slam) bonus += 4;
  if (depth === 2) bonus += 6; else if (depth === 1) bonus += 3;
  if (bonus > 0 && pushed >= 0) {
    target.hp -= bonus;
    events.push({ kind: "pushBonus", unit: target, damage: bonus, depth, slam });
  }
  events.push({ kind: "pushed", unit: target, pushed, depth });
  return { pushed, depth, bonus };
}

export function performAttack(state, attacker, target, events) {
  const outcome = resolveAttack(state, attacker, target, state.rng);
  attacker.hasActed = true;
  events.push({ kind: "attack", attacker, target, outcome });
  if (outcome.hit) {
    pushLog(state, attacker.name + " hits " + target.name + " for " + outcome.damage +
      (outcome.crit ? " (CRIT!)" : "") + ".");
  } else {
    pushLog(state, attacker.name + " misses " + target.name + " — " + outcome.reason + ".");
  }
  registerDeaths(state, events);
  return outcome;
}

export function registerDeaths(state, events) {
  for (const unit of state.units) {
    if (unit.hp <= 0 && !unit.deathLogged) {
      unit.deathLogged = true;
      if (unit.team === "enemy") state.kills += 1; else state.heroLosses += 1;
      events.push({ kind: "death", unit });
      pushLog(state, unit.name + " falls" + (floodDepthAt(state, unit.col, unit.row) ? " into the flood." : "."));
    }
  }
  checkBattleEnd(state);
}

// Ability execution. `target` is {col,row} (tile/direction) or a unit for enemy-target powers.
export function performAbility(state, unit, target, events) {
  const ability = abilityOf(unit.ability);
  unit.hasActed = true;
  unit.cooldown = ability.cooldown;
  events.push({ kind: "ability", unit, ability, target });
  if (ability.id === "shove" || ability.id === "piercingCharge") {
    const victim = target.unit;
    const dir = directionBetween(unit, victim) || { dc: Math.sign(victim.col - unit.col), dr: 0 };
    const damage = ability.id === "shove" ? 3 : Math.max(1, unit.atk - victim.def);
    victim.hp -= damage;
    events.push({ kind: "abilityDamage", unit: victim, damage });
    pushUnit(state, victim, dir.dc, dir.dr, ability.id === "shove" ? 2 : 1, events);
    pushLog(state, unit.name + " uses " + ability.name + " on " + victim.name + "!");
  } else if (ability.id === "floodline") {
    const dir = directionBetween(unit, target) || { dc: 1, dr: 0 };
    for (const tile of lineTiles(unit, dir.dc, dir.dr, 4)) {
      const before = floodDepthAt(state, tile.col, tile.row);
      floodTileLeftBehind(state, tile.col, tile.row);
      if (before === 0) floodTileLeftBehind(state, tile.col, tile.row); // called water arrives deep
      events.push({ kind: "flood", col: tile.col, row: tile.row, depth: 2 });
      const victim = unitAt(state, tile.col, tile.row);
      if (victim && victim.team !== unit.team) {
        victim.hp -= 4;
        events.push({ kind: "abilityDamage", unit: victim, damage: 4 });
        pushUnit(state, victim, dir.dr, dir.dc, 1, events); // current shoves sideways
      }
    }
    pushLog(state, unit.name + " calls the Floodline — the river answers!");
  } else if (ability.id === "arrowRain" || ability.id === "acidFlask") {
    for (const tile of crossTiles(target)) {
      if (ability.id === "acidFlask" && terrainAt(state, tile.col, tile.row) === "forest") {
        setTerrain(state, tile.col, tile.row, "plain");
        events.push({ kind: "coverMelted", col: tile.col, row: tile.row });
      }
      const victim = unitAt(state, tile.col, tile.row);
      if (victim && victim.team !== unit.team) {
        const damage = Math.max(1, Math.round((unit.atk - victim.def) * 0.7));
        victim.hp -= damage;
        events.push({ kind: "abilityDamage", unit: victim, damage });
      }
    }
    pushLog(state, unit.name + " uses " + ability.name + "!");
  } else if (ability.id === "vanishStep") {
    // Blink in an L: flood the row walked, then the column — a visible water trail.
    let col = unit.col, row = unit.row;
    while (col !== target.col) { col += Math.sign(target.col - col); stepUnitTo(state, unit, col, row, events); }
    while (row !== target.row) { row += Math.sign(target.row - row); stepUnitTo(state, unit, col, row, events); }
    unit.critBonus = 35;
    pushLog(state, unit.name + " vanish-steps, leaving only floodwater.");
  }
  registerDeaths(state, events);
}

export function endUnitTurn(state, unit, events) {
  applyFloodAtTurnEnd(state, unit, events);
  registerDeaths(state, events);
}
export { previewAttack };

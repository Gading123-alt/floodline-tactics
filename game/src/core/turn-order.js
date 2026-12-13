// turn-order.js — initiative queue: heroes and enemies interleaved, shown on the left rail.
import { livingUnits } from "./grid.js";

export function buildTurnQueue(state) {
  return livingUnits(state)
    .slice()
    .sort((a, b) => (b.initiative - a.initiative) || (a.id - b.id))
    .map((u) => u.id);
}
export function unitById(state, id) { return state.units.find((u) => u.id === id) || null; }
export function activeUnit(state) { return unitById(state, state.queue[state.queueIndex]); }
export function upcomingUnits(state, count) {
  const list = [];
  for (let i = state.queueIndex; i < state.queue.length && list.length < count; i++) {
    const unit = unitById(state, state.queue[i]);
    if (unit && unit.hp > 0) list.push(unit);
  }
  return list;
}
export function startUnitTurn(state, unit) {
  unit.moveLeft = unit.move;
  unit.hasActed = false;
  unit.hasMoved = false;
  if (unit.cooldown > 0) unit.cooldown -= 1;
}
export function advanceTurn(state) {
  state.queueIndex += 1;
  while (state.queueIndex < state.queue.length) {
    const unit = activeUnit(state);
    if (unit && unit.hp > 0) return unit;
    state.queueIndex += 1;
  }
  state.round += 1;
  state.queue = buildTurnQueue(state);
  state.queueIndex = 0;
  return activeUnit(state);
}
export function isRoundOver(state) { return state.queueIndex >= state.queue.length; }

// autopilot.js — demo mode driver: heroes plan with the hero brain, no clicks needed.
import { planHeroTurn, planEnemyTurn } from "../core/ai-hero.js";

export function createAutopilot(enabled, fast) {
  return {
    enabled: Boolean(enabled),
    fast: Boolean(fast),
    turnsPlayed: 0,
    result: null,
    stepDelay: fast ? 25 : 130,
    thinkDelay: fast ? 40 : 420,
  };
}
// The plan for whoever is active: heroes only when demo mode is on.
export function planForActiveUnit(state, unit, autopilot) {
  if (unit.team === "enemy") return planEnemyTurn(state, unit);
  if (autopilot.enabled) return planHeroTurn(state, unit);
  return null;
}
export function describeDemoResult(state, autopilot) {
  const heroesAlive = state.units.filter((u) => u.team === "hero" && u.hp > 0).length;
  const enemiesAlive = state.units.filter((u) => u.team === "enemy" && u.hp > 0).length;
  return "DEMO RESULT: " + (state.result || "unfinished").toUpperCase() +
    " mission=" + state.mission.id +
    " rounds=" + state.round +
    " heroesAlive=" + heroesAlive +
    " enemiesAlive=" + enemiesAlive +
    " floodedTiles=" + state.flood.size +
    " turnsPlayed=" + autopilot.turnsPlayed;
}

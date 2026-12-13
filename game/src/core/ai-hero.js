// ai-hero.js — the autopilot hero brain used by demo mode; same planner, wiser feet.
import { planTurn } from "./ai-enemy.js";
import { teamUnits } from "./grid.js";
import { manhattan } from "../config.js";

// Heroes play cautiously around deep flood and focus the weakest enemy first.
export function planHeroTurn(state, unit) {
  const plan = planTurn(state, unit, true);
  if (plan.action.type === "attack") {
    const foes = teamUnits(state, "enemy");
    const weakest = foes.slice().sort((a, b) => a.hp - b.hp)[0];
    if (weakest && weakest.hp <= 8 && manhattan(unit, weakest) <= unit.rangeMax + unit.move) {
      plan.focusTarget = weakest;
    }
  }
  return plan;
}
export function planEnemyTurn(state, unit) {
  return planTurn(state, unit, false);
}

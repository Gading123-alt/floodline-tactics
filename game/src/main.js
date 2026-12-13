// main.js — game controller: screens, turn flow, input routing, demo and screenshot modes.
import { TILE, tileKey, manhattan } from "./config.js";
import { createBattle, battleStars, pushLog } from "./core/state.js";
import { missionById } from "./data/missions.js";
import { activeUnit, advanceTurn, startUnitTurn } from "./core/turn-order.js";
import { computeMoveRange } from "./core/pathfinding.js";
import { previewAttack, attackRangeTiles, isInAttackRange } from "./core/combat.js";
import { stepUnitTo, performAttack, performAbility, endUnitTurn } from "./core/actions.js";
import { unitAt, teamUnits } from "./core/grid.js";
import { abilityOf } from "./data/abilities.js";
import { loadCampaign, recordVictory } from "./core/campaign.js";
import { drawBackdrop, drawBattlefield } from "./render/board.js";
import { drawTurnRail } from "./render/turn-rail.js";
import { drawBanner, drawRightPanel, drawCommandBar, commandButtons } from "./render/hud.js";
import { drawCampaignScreen, drawResultScreen, drawHelpOverlay, missionCardRects, resultButtons } from "./render/screens.js";
import { createEffects, spawnSplash, spawnHitSparks, spawnDeathBurst, addFloater, addTileFlash, addShake, updateEffects } from "./render/particles.js";
import { installMouseInput, findButtonAt, pointInRect } from "./ui/input-mouse.js";
import { installKeyboardInput, moveCursor } from "./ui/input-keys.js";
import { createTutorial, advanceTutorial, drawTutorialCard } from "./ui/tutorial.js";
import { createAutopilot, planForActiveUnit, describeDemoResult } from "./ui/autopilot.js";
import { stageShotScene } from "./ui/shot-scenes.js";
import { unlockAudio, toggleMute, isMuted, sfx } from "./audio/sfx.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const params = new URLSearchParams(window.location.search);
const shotName = params.get("shot");
const seed = Number(params.get("seed") || 1);

const game = {
  screen: "campaign",
  campaign: loadCampaign(),
  state: null,
  fx: createEffects(),
  view: freshView(),
  busy: false,
  helpOpen: false,
  tutorial: createTutorial(),
  autopilot: createAutopilot(params.get("demo") === "1", params.get("fast") === "1"),
  abilityTargeting: false,
  bannerUntil: 0,
  frozenTime: shotName ? 2.0 : null,
  startedAt: performance.now(),
};
function freshView() {
  return {
    active: null, moveRange: null, rangeTiles: null, abilityTiles: null,
    hoverPath: null, cursor: null, preview: null, previewTarget: null,
    bannerText: "", bannerColor: "#ffffff", hoverButton: null,
    hoverMission: null, demo: false, muted: false, still: false,
  };
}
function setStatus(text) { statusEl.textContent = text; }
function showBanner(text, color = "#ffffff", ms = 1600) {
  game.view.bannerText = text;
  game.view.bannerColor = color;
  game.bannerUntil = performance.now() + ms;
}

function startBattle(missionId) {
  game.state = createBattle(missionById(missionId), seed + missionId * 101);
  game.screen = "battle";
  game.fx = createEffects();
  game.abilityTargeting = false;
  game.tutorial = createTutorial();
  if (missionId !== 1) game.tutorial.done = true;
  const first = activeUnit(game.state);
  showBanner("MISSION " + missionId + " — " + game.state.mission.name.toUpperCase(), "#ffd75e", 2000);
  setStatus("Floodline Tactics — Mission " + missionId + ": " + game.state.mission.objective +
    ". Every tile you leave floods.");
  refreshView();
  maybeRunAiTurn();
  return first;
}

function isHumanTurn() {
  const unit = game.state && activeUnit(game.state);
  return Boolean(unit && unit.team === "hero" && !game.autopilot.enabled && !game.state.result);
}

function abilityTargetTiles(unit) {
  const ability = abilityOf(unit.ability);
  const tiles = [];
  for (let row = 0; row < 9; row++) for (let col = 0; col < 12; col++) {
    const dist = Math.abs(col - unit.col) + Math.abs(row - unit.row);
    if (dist < ability.rangeMin || dist > ability.rangeMax) continue;
    if (ability.target === "direction" && col !== unit.col && row !== unit.row) continue;
    if (ability.target === "enemy") {
      const target = unitAt(game.state, col, row);
      if (!target || target.team === unit.team) continue;
      if (ability.id === "piercingCharge" && col !== unit.col && row !== unit.row) continue;
    }
    tiles.push({ col, row });
  }
  return tiles;
}

function refreshView() {
  if (!game.state) return;
  const view = game.view;
  const unit = activeUnit(game.state);
  view.active = unit;
  view.demo = game.autopilot.enabled;
  view.muted = isMuted();
  view.moveRange = null;
  view.rangeTiles = null;
  view.abilityTiles = null;
  if (unit && isHumanTurn() && !game.busy) {
    if (game.abilityTargeting) {
      view.abilityTiles = abilityTargetTiles(unit);
    } else {
      if (unit.moveLeft > 0) view.moveRange = computeMoveRange(game.state, unit);
      if (!unit.hasActed) view.rangeTiles = attackRangeTiles(game.state, unit);
    }
  }
  if (view.previewTarget && unit && !view.previewTarget.hp) {
    view.previewTarget = null; view.preview = null;
  }
}

// Turn events -> particles, floaters, sounds, shake.
function presentEvents(events) {
  for (const event of events) {
    if (event.kind === "flood" && event.depth > 0) {
      spawnSplash(game.fx, event.col, event.row, event.depth === 2 ? 1.2 : 0.7);
    } else if (event.kind === "attack") {
      const { target, outcome } = event;
      target.flash = 0.35;
      if (outcome.hit) {
        spawnHitSparks(game.fx, target.col, target.row, outcome.crit);
        addFloater(game.fx, target.col, target.row,
          "-" + outcome.damage + (outcome.crit ? " CRIT!" : ""), outcome.crit ? "#ffd75e" : "#ffffff",
          outcome.crit ? 30 : 25);
        addTileFlash(game.fx, target.col, target.row, "#ff5347");
        addShake(game.fx, outcome.crit ? 7 : 3.5);
        if (outcome.crit) sfx.crit(); else sfx.hit();
      } else {
        addFloater(game.fx, target.col, target.row, "MISS — " + outcome.reason + "!", "#ff9a7a", 21);
        sfx.miss();
      }
    } else if (event.kind === "ability") {
      addFloater(game.fx, event.unit.col, event.unit.row, event.ability.name.toUpperCase() + "!", "#ffd75e", 24);
      sfx.ability();
    } else if (event.kind === "abilityDamage") {
      event.unit.flash = 0.35;
      addFloater(game.fx, event.unit.col, event.unit.row, "-" + event.damage, "#ffb08a", 24);
      spawnSplash(game.fx, event.unit.col, event.unit.row, 0.9);
    } else if (event.kind === "pushBonus") {
      addFloater(game.fx, event.unit.col, event.unit.row,
        event.depth === 2 ? "DEEP FLOOD -" + event.damage : "SLAM -" + event.damage, "#7fd4ff", 24);
      spawnSplash(game.fx, event.unit.col, event.unit.row, 1.3);
      addShake(game.fx, 5);
    } else if (event.kind === "riverSlam") {
      addFloater(game.fx, event.unit.col, event.unit.row, "INTO THE RIVER -6", "#7fd4ff", 22);
    } else if (event.kind === "floodDamage") {
      addFloater(game.fx, event.unit.col, event.unit.row,
        (event.depth === 2 ? "DEEP FLOOD -" : "FLOOD -") + event.damage, "#7fd4ff", 22);
      spawnSplash(game.fx, event.unit.col, event.unit.row, 1);
      sfx.flood();
    } else if (event.kind === "currentPush") {
      addFloater(game.fx, event.unit.col, event.unit.row, "CURRENT DRAGS YOU!", "#bfeaff", 20);
    } else if (event.kind === "coverMelted") {
      addFloater(game.fx, event.col, event.row, "COVER MELTED!", "#b0ff9a", 20);
    } else if (event.kind === "death") {
      spawnDeathBurst(game.fx, event.unit.col, event.unit.row, event.unit.color);
      addFloater(game.fx, event.unit.col, event.unit.row, "DEFEATED!", "#ffd75e", 26);
      sfx.death();
    }
  }
}

function afterAction(unit) {
  refreshView();
  if (game.state.result) return finishBattle();
  if (unit.hasActed && unit.moveLeft <= 0 && isHumanTurn()) {
    setTimeout(() => { if (isHumanTurn() && activeUnit(game.state) === unit) finishUnitTurn(unit); }, 650);
  }
}

function finishBattle() {
  const state = game.state;
  game.screen = "result";
  if (state.result === "victory") {
    recordVictory(game.campaign, state.mission.id, battleStars(state));
    sfx.victory();
  } else sfx.defeat();
  if (game.autopilot.enabled) {
    const summary = describeDemoResult(state, game.autopilot);
    game.autopilot.result = summary;
    setStatus(summary);
    document.title = summary;
  } else {
    setStatus("Floodline Tactics — " + state.result + " on mission " + state.mission.id + ".");
  }
  refreshView();
}

function finishUnitTurn(unit) {
  if (game.state.result) return finishBattle();
  const events = [];
  endUnitTurn(game.state, unit, events);
  presentEvents(events);
  game.view.preview = null;
  game.view.previewTarget = null;
  game.abilityTargeting = false;
  if (game.state.result) return finishBattle();
  const next = advanceTurn(game.state);
  if (next) {
    startUnitTurn(game.state, next);
    if (next.team === "hero" && !game.autopilot.enabled) {
      showBanner(next.name.toUpperCase() + "'S TURN", "#bfeaff", 1100);
      sfx.turn();
    } else if (next.team === "enemy") {
      showBanner("ENEMY TURN — " + next.name.toUpperCase(), "#ff9a7a", 900);
    }
  }
  if (game.autopilot.enabled) {
    setStatus("DEMO RUNNING round=" + game.state.round +
      " heroesAlive=" + teamUnits(game.state, "hero").length +
      " enemiesAlive=" + teamUnits(game.state, "enemy").length +
      " floodedTiles=" + game.state.flood.size);
  }
  refreshView();
  maybeRunAiTurn();
}

// Animated walk: one tile per beat, flooding each tile left behind.
function walkAnimated(unit, path, done) {
  if (!path.length) return done();
  game.busy = true;
  refreshView();
  let index = 0;
  const step = () => {
    if (index >= path.length) {
      game.busy = false;
      refreshView();
      return done();
    }
    const tile = path[index++];
    const events = [];
    const cost = unit.moveLeft;
    stepUnitTo(game.state, unit, tile.col, tile.row, events);
    unit.moveLeft = Math.max(0, cost - 1); // exact cost settled by caller budget check
    presentEvents(events);
    sfx.step();
    setTimeout(step, game.autopilot.fast ? 25 : 150);
  };
  step();
}

function executePlan(unit, plan) {
  game.autopilot.turnsPlayed += 1;
  const pathCost = plan.path.length ? plan.dest.cost : 0;
  walkAnimated(unit, plan.path, () => {
    unit.moveLeft = Math.max(0, unit.move - pathCost);
    const events = [];
    if (plan.action.type === "attack" && plan.action.target.hp > 0 &&
        isInAttackRange(game.state, unit, plan.action.target)) {
      game.view.previewTarget = plan.action.target;
      game.view.preview = previewAttack(game.state, unit, plan.action.target);
      refreshView();
      setTimeout(() => {
        performAttack(game.state, unit, plan.action.target, events);
        presentEvents(events);
        game.view.preview = null; game.view.previewTarget = null;
        setTimeout(() => finishUnitTurn(unit), game.autopilot.fast ? 50 : 380);
      }, game.autopilot.fast ? 50 : 420);
    } else if (plan.action.type === "ability") {
      performAbility(game.state, unit, plan.action.target, events);
      presentEvents(events);
      setTimeout(() => finishUnitTurn(unit), game.autopilot.fast ? 60 : 460);
    } else {
      setTimeout(() => finishUnitTurn(unit), game.autopilot.fast ? 30 : 220);
    }
  });
}

function maybeRunAiTurn() {
  if (!game.state || game.state.result || game.screen !== "battle") return;
  const unit = activeUnit(game.state);
  if (!unit) return;
  const plan = planForActiveUnit(game.state, unit, game.autopilot);
  if (!plan) return;
  if (game.autopilot.turnsPlayed > 800) {
    // Safety net only; the AI's late-round desperation should end battles long before this.
    game.state.result = teamUnits(game.state, "enemy").length === 0 ? "victory" : "defeat";
    return finishBattle();
  }
  game.busy = true;
  refreshView();
  setTimeout(() => {
    game.busy = false;
    if (activeUnit(game.state) === unit && !game.state.result) executePlan(unit, plan);
  }, game.autopilot.thinkDelay);
}

// --- player commands -------------------------------------------------------
function playerMoveTo(entry) {
  const unit = activeUnit(game.state);
  const budget = unit.moveLeft;
  walkAnimated(unit, entry.path, () => {
    unit.moveLeft = budget - entry.cost;
    advanceTutorial(game.tutorial, "move");
    refreshView();
  });
}
function playerAttack(target) {
  const unit = activeUnit(game.state);
  const events = [];
  performAttack(game.state, unit, target, events);
  presentEvents(events);
  game.view.preview = null;
  game.view.previewTarget = null;
  advanceTutorial(game.tutorial, "preview");
  afterAction(unit);
}
function playerAbility(target) {
  const unit = activeUnit(game.state);
  const events = [];
  performAbility(game.state, unit, target, events);
  presentEvents(events);
  game.abilityTargeting = false;
  advanceTutorial(game.tutorial, "shove");
  afterAction(unit);
}
function toggleAbilityTargeting() {
  const unit = activeUnit(game.state);
  if (!unit || !isHumanTurn() || unit.hasActed) return;
  if (unit.cooldown > 0) {
    showBanner(abilityOf(unit.ability).name.toUpperCase() + " ON COOLDOWN (" + unit.cooldown + ")", "#ff9a7a", 1200);
    return;
  }
  game.abilityTargeting = !game.abilityTargeting;
  game.view.preview = null; game.view.previewTarget = null;
  if (game.abilityTargeting) {
    showBanner(abilityOf(unit.ability).name.toUpperCase() + " — CHOOSE A TARGET", "#ffd75e", 1500);
  }
  refreshView();
}

function handleTileClick(tile) {
  if (!tile || !isHumanTurn() || game.busy) return;
  const unit = activeUnit(game.state);
  game.view.cursor = tile;
  const clicked = unitAt(game.state, tile.col, tile.row);
  if (game.abilityTargeting) {
    const valid = abilityTargetTiles(unit).some((t) => t.col === tile.col && t.row === tile.row);
    if (valid) {
      const ability = abilityOf(unit.ability);
      playerAbility(ability.target === "enemy" ? { unit: clicked, col: tile.col, row: tile.row } : tile);
    } else {
      game.abilityTargeting = false;
      refreshView();
    }
    return;
  }
  if (clicked && clicked.team === "enemy" && !unit.hasActed && isInAttackRange(game.state, unit, clicked)) {
    if (game.view.previewTarget === clicked) return playerAttack(clicked);
    game.view.previewTarget = clicked;
    game.view.preview = previewAttack(game.state, unit, clicked);
    sfx.select();
    refreshView();
    return;
  }
  if (clicked && clicked.team === "hero" && clicked !== unit) {
    pushLog(game.state, clicked.name + " acts on their own initiative — " + unit.name + " is up now.");
    refreshView();
    return;
  }
  const entry = game.view.moveRange && game.view.moveRange.get(tileKey(tile.col, tile.row));
  if (entry && unit.moveLeft > 0) {
    game.view.preview = null; game.view.previewTarget = null;
    playerMoveTo(entry);
  }
}

function handleButton(id) {
  unlockAudio();
  if (id === "help") { game.helpOpen = !game.helpOpen; return; }
  if (id === "mute") { toggleMute(); refreshView(); return; }
  if (id === "campaign") { game.screen = "campaign"; game.autopilot.enabled = false; return; }
  if (id === "demo") {
    game.autopilot.enabled = !game.autopilot.enabled;
    if (game.screen !== "battle") startBattle(1);
    refreshView();
    maybeRunAiTurn();
    return;
  }
  if (game.screen === "result") {
    if (id === "retry") startBattle(game.state.mission.id);
    if (id === "next") startBattle(game.state.mission.id + 1);
    return;
  }
  if (!isHumanTurn() || game.busy) return;
  if (id === "ability") toggleAbilityTargeting();
  if (id === "wait") finishUnitTurn(activeUnit(game.state));
}

installMouseInput(canvas, {
  onHover(point, tile) {
    if (shotName) return;
    game.view.hoverButton = null;
    game.view.hoverMission = null;
    if (game.screen === "campaign" && point) {
      const card = missionCardRects().find((c) => pointInRect(point, c));
      if (card) game.view.hoverMission = card.mission.id;
    }
    if (game.screen === "battle" && point) {
      const button = findButtonAt(commandButtons(game.view), point);
      if (button) game.view.hoverButton = button.id;
      game.view.hoverPath = null;
      if (tile && isHumanTurn() && game.view.moveRange) {
        const entry = game.view.moveRange.get(tileKey(tile.col, tile.row));
        if (entry) game.view.hoverPath = entry.path;
        game.view.cursor = tile;
      }
    }
    if (game.screen === "result" && point && game.state) {
      const button = findButtonAt(resultButtons(game.state), point);
      if (button) game.view.hoverButton = button.id;
    }
  },
  onClick(point, tile) {
    unlockAudio();
    if (shotName) return;
    if (game.helpOpen) { game.helpOpen = false; return; }
    if (game.screen === "campaign") {
      const card = missionCardRects().find((c) => pointInRect(point, c));
      if (card && card.mission.id <= game.campaign.unlocked) {
        game.autopilot.enabled = false;
        startBattle(card.mission.id);
      } else if (point && point.y > 592) {
        game.autopilot.enabled = true;
        startBattle(1);
      }
      return;
    }
    if (game.screen === "result") {
      const button = findButtonAt(resultButtons(game.state), point);
      if (button) handleButton(button.id);
      return;
    }
    const button = findButtonAt(commandButtons(game.view), point);
    if (button) return handleButton(button.id);
    handleTileClick(tile);
  },
});

installKeyboardInput({
  onKeyAction(action) {
    unlockAudio();
    if (action === "help") { game.helpOpen = !game.helpOpen; return; }
    if (action === "mute") { toggleMute(); refreshView(); return; }
    if (game.screen !== "battle" || !isHumanTurn() || game.busy) return;
    const unit = activeUnit(game.state);
    if (action.startsWith("cursor-")) {
      game.view.cursor = moveCursor(game.view.cursor || { col: unit.col, row: unit.row }, action);
    } else if (action === "confirm" && game.view.cursor) {
      handleTileClick(game.view.cursor);
    } else if (action === "ability") {
      toggleAbilityTargeting();
    } else if (action === "end-turn") {
      finishUnitTurn(unit);
    } else if (action === "cancel") {
      game.abilityTargeting = false;
      game.view.preview = null; game.view.previewTarget = null;
      refreshView();
    } else if (action === "next-unit") {
      const heroes = teamUnits(game.state, "hero");
      const current = game.view.cursor;
      const next = heroes.find((h) => !current || h.col > current.col || (h.col === current.col && h.row > current.row)) || heroes[0];
      if (next) game.view.cursor = { col: next.col, row: next.row };
    }
  },
});

// --- boot: screenshot staging, demo, direct mission, or campaign map -------
if (shotName) {
  // Screenshot mode: the canvas fills the whole 1280x720 frame, no page chrome.
  document.body.style.margin = "0";
  document.getElementById("stage").style.cssText = "padding:0;min-height:0;display:block";
  canvas.style.cssText = "width:1280px;height:720px;border:none;border-radius:0;box-shadow:none";
  statusEl.style.display = "none";
  game.tutorial.done = true;
  const staged = stageShotScene(shotName);
  if (staged) {
    game.state = staged.state;
    game.view = staged.view;
    game.fx = staged.fx;
    game.screen = staged.screen;
    if (staged.campaign) game.campaign = staged.campaign;
    setStatus("Floodline Tactics — staged " + shotName + " scene. Every tile you leave floods.");
  }
} else if (params.get("mission")) {
  startBattle(Math.max(1, Math.min(6, Number(params.get("mission")) || 1)));
} else if (game.autopilot.enabled) {
  startBattle(1);
} else {
  setStatus("Floodline Tactics — choose a mission. Every tile you leave floods.");
}

// --- render loop -------------------------------------------------------------
let frameCount = 0;
function frame(now) {
  frameCount += 1;
  // Fast demo (cold-play checks) renders every third frame; logic timers are unaffected.
  if (game.autopilot.fast && game.autopilot.enabled && frameCount % 3 !== 0) {
    requestAnimationFrame(frame);
    return;
  }
  const time = game.frozenTime !== null ? game.frozenTime : (now - game.startedAt) / 1000;
  if (game.frozenTime === null) {
    updateEffects(game.fx, 1 / 60);
    if (game.state) {
      for (const unit of game.state.units) {
        unit.drawX += (unit.col - unit.drawX) * 0.22;
        unit.drawY += (unit.row - unit.drawY) * 0.22;
        unit.flash = Math.max(0, unit.flash - 1 / 60);
      }
    }
    if (game.view.bannerText && now > game.bannerUntil) game.view.bannerText = "";
  }
  ctx.save();
  if (game.fx.shake > 0 && game.frozenTime === null) {
    ctx.translate((Math.random() - 0.5) * game.fx.shake, (Math.random() - 0.5) * game.fx.shake);
  }
  drawBackdrop(ctx, time);
  if (game.screen === "campaign") {
    drawCampaignScreen(ctx, game.campaign, game.view, time);
  } else if (game.state) {
    drawTurnRail(ctx, game.state, game.view, time);
    drawBattlefield(ctx, game.state, game.view, game.fx, time);
    drawBanner(ctx, game.state, game.view);
    drawRightPanel(ctx, game.state, game.view);
    drawCommandBar(ctx, game.view);
    if (game.screen === "battle" && !game.autopilot.enabled) drawTutorialCard(ctx, game.tutorial);
    if (game.screen === "result") drawResultScreen(ctx, game.state, game.view);
  }
  if (game.helpOpen) drawHelpOverlay(ctx);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
export { TILE, manhattan };

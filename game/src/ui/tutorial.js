// tutorial.js — three in-battle coach marks for the first mission, dismissed by playing.
import { COLORS } from "../config.js";
import { drawPanel, drawText, wrapText } from "../render/text.js";

export const TUTORIAL_STEPS = [
  {
    id: "move", title: "1 · MOVE — AND FLOOD",
    text: "Click a blue tile to move. Watch: every tile your hero leaves turns to water behind them.",
  },
  {
    id: "preview", title: "2 · PREVIEW BEFORE YOU STRIKE",
    text: "Click an enemy inside the red brackets. The panel shows damage, hit chance and exactly why a shot might miss. Click again to strike.",
  },
  {
    id: "shove", title: "3 · DROWN THEM",
    text: "Push enemies into deep flood with the Bulwark's Shove or the Lancer's Charge. End your own turn on dry ground — deep water drags you south.",
  },
];
export function createTutorial() { return { step: 0, done: false }; }
export function advanceTutorial(tutorial, eventId) {
  if (tutorial.done) return;
  const current = TUTORIAL_STEPS[tutorial.step];
  if (current && current.id === eventId) {
    tutorial.step += 1;
    if (tutorial.step >= TUTORIAL_STEPS.length) tutorial.done = true;
  }
}
export function drawTutorialCard(ctx, tutorial) {
  if (!tutorial || tutorial.done) return;
  const step = TUTORIAL_STEPS[tutorial.step];
  if (!step) return;
  drawPanel(ctx, 196, 540, 560, 92, "COACH · " + step.title);
  wrapText(ctx, step.text, 214, 584, 524, 20, 15.5, COLORS.parchment, "left");
}

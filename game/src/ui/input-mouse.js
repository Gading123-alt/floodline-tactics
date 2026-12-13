// input-mouse.js — pointer events scaled from CSS pixels to the 1280x720 stage.
import { STAGE_W, STAGE_H, pixelToTile } from "../config.js";

export function stagePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (STAGE_W / rect.width),
    y: (event.clientY - rect.top) * (STAGE_H / rect.height),
  };
}
export function installMouseInput(canvas, handlers) {
  canvas.addEventListener("pointermove", (event) => {
    const point = stagePoint(canvas, event);
    handlers.onHover(point, pixelToTile(point.x, point.y));
  });
  canvas.addEventListener("pointerdown", (event) => {
    const point = stagePoint(canvas, event);
    handlers.onClick(point, pixelToTile(point.x, point.y));
  });
  canvas.addEventListener("pointerleave", () => handlers.onHover(null, null));
}
export function pointInRect(point, rect) {
  return point && point.x >= rect.x && point.x <= rect.x + rect.w &&
    point.y >= rect.y && point.y <= rect.y + rect.h;
}
export function findButtonAt(buttons, point) {
  return buttons.find((button) => pointInRect(point, button)) || null;
}

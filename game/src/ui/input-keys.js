// input-keys.js — keyboard play: cursor, confirm, ability, end turn, help, mute.
const KEY_ACTIONS = {
  ArrowUp: "cursor-up", KeyW: "cursor-up",
  ArrowDown: "cursor-down", KeyS: "cursor-down",
  ArrowLeft: "cursor-left", KeyA: "cursor-left",
  ArrowRight: "cursor-right", KeyD: "cursor-right",
  Enter: "confirm", NumpadEnter: "confirm",
  Space: "end-turn", Tab: "next-unit",
  KeyQ: "ability", KeyH: "help", KeyM: "mute", Escape: "cancel",
};
export function installKeyboardInput(handlers) {
  window.addEventListener("keydown", (event) => {
    const action = KEY_ACTIONS[event.code];
    if (!action) return;
    event.preventDefault();
    handlers.onKeyAction(action);
  });
}
export function moveCursor(cursor, action) {
  const next = { col: cursor.col, row: cursor.row };
  if (action === "cursor-up") next.row -= 1;
  if (action === "cursor-down") next.row += 1;
  if (action === "cursor-left") next.col -= 1;
  if (action === "cursor-right") next.col += 1;
  next.col = Math.max(0, Math.min(11, next.col));
  next.row = Math.max(0, Math.min(8, next.row));
  return next;
}

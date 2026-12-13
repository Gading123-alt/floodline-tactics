// enemy-types.js — five enemy kinds, each with a readable silhouette and a dirty trick.
export const ENEMY_TYPES = {
  brute: {
    id: "brute", name: "Brute", title: "Horned Flood-Breaker",
    hp: 36, move: 4, rangeMin: 1, rangeMax: 1, atk: 12, def: 3, hit: 82, crit: 10, initiative: 9,
    color: "#a8322c", accent: "#ffb08a", skin: "#c96a4a", ability: "shove",
    blurb: "Shoves heroes into their own flood trails.",
  },
  skitter: {
    id: "skitter", name: "Skitter", title: "Six-Legged Ambusher",
    hp: 20, move: 6, rangeMin: 1, rangeMax: 1, atk: 9, def: 1, hit: 90, crit: 18, initiative: 19,
    color: "#5a2e6e", accent: "#d08aff", skin: "#8a5aa8", ability: "vanishStep",
    blurb: "Leaps over floodwater to bite your back line.",
  },
  spitter: {
    id: "spitter", name: "Spitter", title: "Acid Sac",
    hp: 22, move: 4, rangeMin: 2, rangeMax: 3, atk: 9, def: 1, hit: 84, crit: 8, initiative: 13,
    color: "#6e8a2e", accent: "#e2ff8a", skin: "#a8c86a", ability: "acidFlask",
    blurb: "Lobs acid that strips forest cover bare.",
  },
  warden: {
    id: "warden", name: "Warden", title: "Keeper of the Bridge",
    hp: 40, move: 3, rangeMin: 1, rangeMax: 2, atk: 10, def: 6, hit: 86, crit: 6, initiative: 7,
    color: "#4a4a5e", accent: "#c8d4ff", skin: "#9aa4b8", ability: "shove",
    blurb: "An armoured wall. Push him off dry ground to hurt him.",
  },
  hexer: {
    id: "hexer", name: "Hexer", title: "Curse of Slick Stone",
    hp: 21, move: 4, rangeMin: 2, rangeMax: 4, atk: 8, def: 1, hit: 88, crit: 12, initiative: 15,
    color: "#2e2e4e", accent: "#ff6ef2", skin: "#b8a8d8", ability: "floodline",
    blurb: "Long-range curses and a stolen floodline spell.",
  },
};
export function enemyType(id) { return ENEMY_TYPES[id]; }

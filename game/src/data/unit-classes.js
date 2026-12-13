// unit-classes.js — the six hero classes: stats, silhouette colours and signature ability.
export const HERO_CLASSES = {
  lancer: {
    id: "lancer", name: "Lancer", title: "Spear of the Dry Road",
    hp: 30, move: 5, rangeMin: 1, rangeMax: 2, atk: 11, def: 3, hit: 88, crit: 12, initiative: 14,
    color: "#2e7fd9", accent: "#ffd75e", skin: "#f2c894", ability: "piercingCharge",
    blurb: "Charges down a line and shoves the target into the flood.",
  },
  archer: {
    id: "archer", name: "Archer", title: "Hilltop Rain",
    hp: 22, move: 4, rangeMin: 2, rangeMax: 4, atk: 10, def: 1, hit: 86, crit: 16, initiative: 16,
    color: "#3fae5a", accent: "#e8ffb0", skin: "#e8b088", ability: "arrowRain",
    blurb: "Long bow. Hills add range; forests steal her accuracy.",
  },
  tidecaller: {
    id: "tidecaller", name: "Tidecaller", title: "Voice of the River",
    hp: 24, move: 4, rangeMin: 1, rangeMax: 3, atk: 9, def: 2, hit: 90, crit: 8, initiative: 12,
    color: "#7a4fd0", accent: "#6ef2e2", skin: "#d9a0c8", ability: "floodline",
    blurb: "Calls a wall of water down a whole line of tiles.",
  },
  bulwark: {
    id: "bulwark", name: "Bulwark", title: "The Walking Gate",
    hp: 42, move: 3, rangeMin: 1, rangeMax: 1, atk: 9, def: 6, hit: 92, crit: 6, initiative: 8,
    color: "#b07a2e", accent: "#ffe1a0", skin: "#c98a5a", ability: "shove",
    blurb: "A tower shield that pushes enemies two tiles into deep water.",
  },
  scout: {
    id: "scout", name: "Scout", title: "First Footprints",
    hp: 24, move: 6, rangeMin: 1, rangeMax: 1, atk: 10, def: 2, hit: 90, crit: 24, initiative: 20,
    color: "#e07b2e", accent: "#fff0b0", skin: "#f2c894", ability: "vanishStep",
    blurb: "Fastest feet on the field. Flanks for huge critical hits.",
  },
  alchemist: {
    id: "alchemist", name: "Alchemist", title: "Bottled Weather",
    hp: 23, move: 4, rangeMin: 2, rangeMax: 3, atk: 9, def: 1, hit: 84, crit: 10, initiative: 11,
    color: "#d04f8a", accent: "#b0ff9a", skin: "#e8c8a8", ability: "acidFlask",
    blurb: "Acid flasks melt forest cover and splash whole clusters.",
  },
};
export const HERO_ORDER = ["lancer", "archer", "tidecaller", "bulwark", "scout", "alchemist"];
export function heroClass(id) { return HERO_CLASSES[id]; }

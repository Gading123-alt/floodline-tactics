// abilities.js — signature powers. Every one bends the flood, the line, or the cover.
export const ABILITIES = {
  piercingCharge: {
    id: "piercingCharge", name: "Piercing Charge", icon: "➤", cooldown: 2,
    target: "enemy", rangeMin: 1, rangeMax: 3,
    text: "Strike an enemy up to 3 tiles away in a straight line and push it 1 tile. Pushes into flood deal +5.",
  },
  arrowRain: {
    id: "arrowRain", name: "Arrow Rain", icon: "☂", cooldown: 3,
    target: "tile", rangeMin: 2, rangeMax: 5,
    text: "Arrows fall on a tile and its neighbours for 70% damage. No cover bonus against rain.",
  },
  floodline: {
    id: "floodline", name: "Floodline", icon: "≈", cooldown: 3,
    target: "direction", rangeMin: 1, rangeMax: 4,
    text: "Flood 4 tiles in a straight line. Enemies caught take 4 and are pushed sideways by the current.",
  },
  shove: {
    id: "shove", name: "Bulwark Shove", icon: "✋", cooldown: 2,
    target: "enemy", rangeMin: 1, rangeMax: 1,
    text: "Push an adjacent enemy 2 tiles. Slamming rock or landing in deep flood deals +6.",
  },
  vanishStep: {
    id: "vanishStep", name: "Vanish Step", icon: "✦", cooldown: 2,
    target: "tile", rangeMin: 1, rangeMax: 4,
    text: "Blink up to 4 tiles, flooding every tile you pass over. Next attack crits far more often.",
  },
  acidFlask: {
    id: "acidFlask", name: "Acid Flask", icon: "⚗", cooldown: 2,
    target: "tile", rangeMin: 2, rangeMax: 4,
    text: "Splash a tile and neighbours: damage plus forest cover melts away permanently.",
  },
};
export function abilityOf(id) { return ABILITIES[id]; }

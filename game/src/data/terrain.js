// terrain.js — what each map tile does to movement, cover, range and flood.
export const TERRAIN = {
  plain:  { id: "plain",  glyph: ".", name: "Meadow",  moveCost: 1, cover: 0,  rangeBonus: 0, floodable: true,
            top: "#7fae56", topLight: "#9cc873", edge: "#55763a", note: "Open ground. Floods when left." },
  forest: { id: "forest", glyph: "F", name: "Pinewood", moveCost: 2, cover: 20, rangeBonus: 0, floodable: true,
            top: "#4e7d46", topLight: "#649a58", edge: "#33542e", note: "Cover: attackers suffer -20 hit. Flood kills the cover." },
  hill:   { id: "hill",   glyph: "H", name: "High Hill", moveCost: 2, cover: 0, rangeBonus: 1, floodable: true,
            top: "#b89a5e", topLight: "#d4ba82", edge: "#7d6638", note: "+1 attack range, +10 hit. Slow to climb." },
  water:  { id: "water",  glyph: "~", name: "River",   moveCost: 99, cover: 0, rangeBonus: 0, floodable: false,
            top: "#1e6ea8", topLight: "#2e94cc", edge: "#144a70", note: "Impassable river. Being pushed in hurts." },
  bridge: { id: "bridge", glyph: "=", name: "Bridge",  moveCost: 1, cover: 0,  rangeBonus: 0, floodable: false,
            top: "#a87e4e", topLight: "#c49c66", edge: "#6e522e", note: "Dry planks. Never floods — hold it!" },
  rock:   { id: "rock",   glyph: "#", name: "Boulder", moveCost: 99, cover: 0, rangeBonus: 0, floodable: false,
            top: "#8a8f98", topLight: "#aeb4be", edge: "#565b64", note: "Solid stone. Blocks movement; shoves slam into it." },
};
export const GLYPH_TO_TERRAIN = { ".": "plain", F: "forest", H: "hill", "~": "water", "=": "bridge", "#": "rock" };
export function terrainOf(id) { return TERRAIN[id]; }
export function isPassable(terrainId) { return TERRAIN[terrainId].moveCost < 99; }

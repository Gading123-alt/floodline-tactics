// rng.js — a tiny seeded random generator so battles and demo runs repeat exactly.
export function createSeededRandom(seed) {
  let state = (seed >>> 0) || 1;
  function nextFloat() {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  }
  function nextInt(min, max) { return min + Math.floor(nextFloat() * (max - min + 1)); }
  function chance(percent) { return nextFloat() * 100 < percent; }
  function pick(list) { return list[Math.floor(nextFloat() * list.length)]; }
  return { nextFloat, nextInt, chance, pick };
}

// Deterministic per-tile hash for procedural texture speckles (never Math.random).
export function tileHash(col, row, salt) {
  let h = (col * 374761393 + row * 668265263 + salt * 2246822519) >>> 0;
  h = (h ^ (h >> 13)) >>> 0;
  h = Math.imul(h, 1274126177) >>> 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}

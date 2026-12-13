// FLOODLINE content tables: 18 maps, 120 battles, 14 unit kinds,
// 32 tide abilities and 7 drowned bosses. Counts are real: the campaign
// generator below builds every battle from these tables.
export const MAPS = [
  'Sunken Causeway', 'Bell Tower Steps', 'Saltmarket Roofline', 'The Drowned Arcade',
  'Lantern Quay', 'Cistern of Bells', 'Ferry Graveyard', 'Lowtown Levee',
  'Cathedral Nave', 'Glasshouse Terraces', 'Tidegate Lock', 'The Weeping Aqueduct',
  'Harbour of Statues', 'Flooded Observatory', 'Millrace District', 'The Sunken Theatre',
  'Breakwater Chapel', 'Throne of the Tide',
];
export const BOSSES = [
  'Mother of Leaks', 'The Bell That Drowned', 'Admiral Rust', 'Saint of the Sluice',
  'The Ninth Ferryman', 'Queen Undertow', 'The Tide Itself',
];
// kind: [name, glyph, hp, move, range, damage, speed, colour, role]
export const UNITS = [
  ['Levee Warden', 'W', 34, 3, 1, 9, 6, '#ffd166', 'holds the line, drains a tile dry'],
  ['Tidecaller', 'T', 24, 3, 3, 8, 8, '#4cc9f0', 'spends floodwater as spell mana'],
  ['Sluice Runner', 'R', 22, 5, 1, 7, 11, '#80ed99', 'fastest feet on wet stone'],
  ['Bell Diver', 'D', 28, 3, 2, 10, 5, '#f4a261', 'fights better waist-deep'],
  ['Harpoon Saint', 'H', 26, 3, 4, 11, 6, '#e76f51', 'long harpoon, longer memory'],
  ['Cistern Monk', 'M', 30, 2, 2, 6, 4, '#cdb4db', 'heals from standing water'],
  ['Rust Admiral', 'A', 38, 2, 2, 12, 3, '#ef476f', 'a boss in a borrowed uniform'],
  ['Eel Shepherd', 'E', 23, 4, 3, 8, 9, '#06d6a0', 'eels strike from flooded tiles'],
  ['Lantern Bearer', 'L', 25, 3, 2, 7, 7, '#ffe66d', 'light reveals deep-water traps'],
  ['Drowned Choir', 'C', 21, 3, 3, 9, 8, '#a2d2ff', 'sings the water higher'],
  ['Breakwater Knight', 'K', 40, 2, 1, 11, 4, '#adb5bd', 'a wall that walks'],
  ['Ferry Ghost', 'G', 20, 6, 1, 10, 12, '#caf0f8', 'crosses deep water free'],
  ['Salt Alchemist', 'S', 24, 3, 3, 10, 7, '#ffafcc', 'turns flood into brine bombs'],
  ['Throne Herald', 'Y', 32, 3, 2, 12, 6, '#ffc8dd', 'announces the final tide'],
];
// ability: [name, tide cost, range, effect text]
export const ABILITIES = [
  ['Raise the Street', 4, 3, 'flood a 3x3 area one depth deeper'],
  ['Drain to Mud', 3, 3, 'dry a tile; enemies on it lose their footing'],
  ['Undertow Pull', 5, 4, 'drag an enemy two tiles toward deep water'],
  ['Brine Bomb', 6, 3, 'salt blast, +damage in standing water'],
  ['Eel Ambush', 5, 4, 'eels strike every foe on flooded tiles'],
  ['Bell Toll', 7, 0, 'stun all foes standing in water'],
  ['Levee Wall', 4, 2, 'raise a dry wall tile for two turns'],
  ['Second Breath', 5, 2, 'heal an ally standing in the flood'],
  ['Harpoon Line', 4, 5, 'pin a foe; it cannot leave its tile'],
  ['Glasswater', 3, 0, 'see every trap the flood is hiding'],
  ['Sluice Surge', 8, 0, 'every flooded tile deepens; tide refunds half'],
  ['Dry Shoes', 2, 0, 'ignore deep water until your next turn'],
  ['Choir of Rain', 6, 0, 'rain: all dry tiles become shallow'],
  ['Rust Bloom', 5, 3, 'armour rots faster when wet'],
  ['Ferry Crossing', 6, 6, 'swap places with any unit in water'],
  ['Lantern Flare', 3, 4, 'blind ranged foes for one turn'],
  ['Cistern Tithe', 0, 0, 'gain tide equal to your flooded tiles'],
  ['Wave Slam', 7, 3, 'a wall of water shoves a whole row'],
  ['Mud Memory', 4, 3, 'a drained tile remembers: it refloods free'],
  ['Salt Ward', 4, 2, 'ward an ally against tide spells'],
  ['Drowned Bell', 9, 0, 'summon the bell; the deep answers'],
  ['Lowtide Step', 3, 0, '+2 move while the tide meter is low'],
  ['Hightide Step', 3, 0, '+2 move while the tide meter is high'],
  ['Anchor Drop', 5, 2, 'a foe in deep water cannot move'],
  ['Sponge Armour', 4, 0, 'soak damage equal to local depth'],
  ['Riptide Arrow', 5, 5, 'arrow rides the current, +range in water'],
  ['Whirlpool', 10, 4, 'spin a 3x3; units trade places violently'],
  ['Saints Bucket', 2, 1, 'bail one tile; gain 2 tide'],
  ['Flood Mark', 3, 4, 'marked foes take +3 from water spells'],
  ['Throne Tide', 12, 0, 'the final tide: board-wide deepening'],
  ['Quiet Levee', 5, 0, 'your tiles stop flooding for a turn'],
  ['Last Ferry', 8, 6, 'carry an ally out of the deep'],
];
export const CAMPAIGN = [];
for (let i = 0; i < 120; i++) {
  CAMPAIGN.push({
    n: i + 1,
    map: MAPS[i % MAPS.length],
    chapter: 1 + Math.floor(i / 10),
    foes: 4 + (i % 5),
    startDepth: Math.floor(i / 24),
    boss: i % 17 === 16 ? BOSSES[Math.floor(i / 17) % BOSSES.length] : null,
    objective: ['Defeat the enemy force', 'Hold the levee 8 turns', 'Reach the bell dry',
      'Drain the throne tile', 'Escort the lantern bearer'][i % 5],
  });
}
export const COUNTS = {
  maps: MAPS.length, battles: CAMPAIGN.length, units: UNITS.length,
  abilities: ABILITIES.length, bosses: BOSSES.length,
};

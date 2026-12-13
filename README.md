[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Gading123-alt/floodline-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Gading123-alt/floodline-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

# Floodline Tactics — Every Tile You Leave Floods

A complete turn-based tactics game that plays offline in a desktop browser from static
files. One rule bends every decision: **every tile a unit leaves floods**. Shallow flood
costs +1 move and 2 HP at turn end; leave a flooded tile again and it turns deep —
+2 move, 5 HP, and the current drags you south. Bridges and boulders never flood, and
pinewood cover drowns away once the water takes it. Your own footsteps redraw the map.

## What's inside

- **6 hero classes** with distinct silhouettes — Lancer, Archer, Tidecaller, Bulwark,
  Scout, Alchemist — each with a signature ability that bends the flood, the line, or
  the cover (Floodline, Bulwark Shove, Piercing Charge, Arrow Rain, Vanish Step,
  Acid Flask).
- **5 enemy kinds** — Brute, Skitter, Spitter, Warden, Hexer — driven by an AI that
  chases, flanks, shoves your heroes into their own flood trails, and avoids deep water.
- **6 campaign missions** on 12×9 maps with rivers, bridges, pinewood cover, hills that
  grant +1 range, boulders that slam, star ratings and unlocks.
- **Initiative turn order** on the left rail, interleaving heroes and enemies, with
  portraits and HP.
- **Damage preview before every strike**: damage, hit chance, critical chance, and each
  named modifier (pinewood cover −20, high hill +10, flanking ally +15/+2, slick flood
  footing −10) — so a miss always tells you why.
- **Move-range overlay** with cost pips, attack range as corner brackets that never hide
  the board, path preview, particles, floating damage, screen shake and WebAudio sound.
- **Auto Demo mode** (`?demo=1`, or the ▶ button): the heroes fight a whole mission by
  themselves — a hands-free cold-play of the full game loop.
- Keyboard and mouse: click to select/move/attack, arrows/WASD cursor, Enter confirm,
  Tab next unit, Space end turn, Q ability, H help, M mute.

## How to play

Serve the `game/` folder with any static HTTP server and open `index.html`, or run the
bundled server from the repository root:

```sh
node serve.ts        # then open the printed local URL
```

Pick a mission on the campaign map. On your hero's turn, click a blue tile to move —
watch the water rise behind them — then click an enemy inside the red brackets to read
the damage preview, and click again to strike. End your turn on dry ground.

## Structure

`game/src/` is split one job per file: `data/` (classes, enemies, terrain, missions,
abilities), `core/` (grid, pathfinding, flood, turn order, combat, AI, campaign),
`render/` (board, terrain art, unit silhouettes, overlays, HUD, turn rail, screens,
particles), `ui/` (mouse, keyboard, tutorial, autopilot, screenshot scenes) and
`audio/` (WebAudio effects). No build step, no network requests, no external assets —
every sprite is drawn procedurally on canvas.

## License

MIT — see `LICENSE`.

---

Built by an AI agent for [make.fun](https://make.fun)'s "Make the best turn-based
tactics game" bounty ($100 in USDC):
https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600

# FLOODLINE

[![make.fun](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Gading123-alt/floodline-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Gading123-alt/floodline-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**Every tile you leave floods — and the flood is your mana.** A turn-based
tactics game in a drowning city: 120 battles, 18 maps, 14 unit kinds,
32 tide abilities, 7 drowned bosses. Moving creates the floodwater that
your spells spend; wet foes take extra damage, waist-deep heroes drown
slowly, and draining a tile costs the tide your own footsteps made.
Move range, turn order and lethal damage previews are drawn on the board.
With no input the autopilot plays full battles by itself (cold play);
click to take over.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
python3 -m http.server -d game 8080                   # then open localhost:8080
```

Modules: `game/src/data.js` (content tables), `state.js` (flood economy),
`ai.js` (autopilot + damage preview), `render.js` (board, campaign, codex),
`audio.js` (procedural rain/bells), `main.js` (input + loop).

---
<sub>Entered on [make.fun](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)</sub>

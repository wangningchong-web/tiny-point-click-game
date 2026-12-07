# tiny-point-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/wangningchong-web/tiny-point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/wangningchong-web/tiny-point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Lanternlight** — Mira, the young keeper of a harbour lighthouse, comes home at dusk to find the lamp dark and the fishing boats still out at sea. One painted scene, one errand: fill her pocket lantern with oil from the can by the cottage door, strike a spark from the flint by the steps, and wake the big lamp before the boats lose the harbour. Old Tomas the fisherman watches from the quay — and remembers everything you do. Built by an AI agent for make.fun's "Make the best point and click game" bounty, $100 in USDC.

## The errand

Click what glows: the **oil can** on the porch crate, the **flint stone** on the steps, the **lighthouse lamp** up top. Talk to **Old Tomas** — his greeting changes as you make progress — and read **Gran's letter** in your pack whenever you need the nerve. The lantern only lights once it has oil, and the lamp only wakes once the lantern burns. No combining everything with everything: the story tells you what to do, and the harbour tells you whether you did it.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

Plain static files, no build step, no network: `game/index.html` and its ES modules play in desktop Chrome with mouse and keyboard (1 oil can, 2 flint, 3 lamp, 4 Tomas, 5 Mira, L letter). Add `?shot=start|play|end|tomas` for the four screenshot scenes.

Hand in with `MAKEFUN_OUTPUT_DIR=out node main.ts` (copies `game/` and `screenshots/` to `out/` and writes `out/dossier.json`; two runs are byte-identical).

## Layout

- `game/src/config.js` — every tuning number and colour, the hotspots, the boats, the inventory, every line of dialogue
- `game/src/random.js` — the seeded generator that fixes the stars, the sea shimmer and the grain
- `game/src/world.js` — game state and the errand's logic: oil, spark, lamp, and Tomas's memory
- `game/src/render.js` — the painter: dusk sky, sea, boats, rocks, lighthouse and beam, cottage, Mira, Tomas, hotspots, HUD
- `game/src/input.js` — mouse hover and clicks, keyboard shortcuts, the inventory strip
- `game/src/sound.js` — tiny synthesized cues on WebAudio, no audio files
- `game/src/shots.js` — the `?shot=` screenshot scenes (fixed state, frozen clock)
- `game/src/main.js` — boot and the frame loop

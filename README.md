# The Last Light of Gull Rock

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Shallowhave/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Shallowhave/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point and click adventure that plays offline in a desktop browser from its own files. Mara, apprentice keeper of Gull Rock lighthouse, must light the lamp before the supply ship Meridian reaches the rocks in the storm.

Feed Pip the cat to get at the drawer, find the brass key and the dry matches, climb the winding stair, fill the lamp tank with oil, and strike the light — while the cat remembers what you did for him.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Click a glowing outline to walk there and use it; click an object in the inventory strip, then click where to use it. Esc deselects.

## How it is built

- `game/index.html` — the page; everything it loads is a file under `game/`.
- `game/src/config.js` — canvas size, layout and palette.
- `game/src/scenes.js` — each room's hotspots and the story's lines.
- `game/src/world.js` — game state and puzzle logic.
- `game/src/walk.js` — Mara's walk across the floor.
- `game/src/render.js` — all canvas painting: rooms, Mara, Pip, dialogue, inventory.
- `game/src/input.js` — pointer and keyboard input, cursor and tooltips.
- `game/src/audio.js` — small procedural WebAudio sounds, no audio files.
- `game/src/main.js` — boot, game loop, and the fixed `?shot=` states the screenshots use.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.

No libraries, no network requests, no build step. All art is drawn in code; all names, characters and story are original.

---

<sub>Entered on [make.fun](https://make.fun/?ref=shallowhave&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

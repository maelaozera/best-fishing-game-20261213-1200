# Lantern Pier — One Dusk to Fill the Ledger

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/maelaozera/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/maelaozera/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete, original fishing game that runs offline in desktop Chrome
from static files. You have one dusk — three minutes of falling light —
to fill the ledger on the right of the screen with fish, coin by coin,
before the lanterns take over from the sun.

## How to play

- **A / D** or **← / →** — walk the pier.
- **Mouse** — aim the cast. **Hold click or Space** to charge power
  (the dotted arc and ring show where the bobber will splash),
  **release** to cast. Longer casts reach deeper, richer water.
- Watch the bobber and the shadow circling it. When the **!** flashes,
  **click or press Space** to strike — too early scares the fish,
  too late loses it.
- **Hold click / Space to reel** the fish toward the pier, but watch
  the tension meter: when the fish surges, ease off or the line snaps.
  The fish leaps clear of the water on the end of your line as it comes.
- Every catch is counted on a card and written into **Today's Ledger**
  with its species, weight and coin value. The ledger always shows
  what the day has been worth.
- **B** (or the PIER SHOP button) opens the shop: spend coins on a
  Willow Rod (faster reeling), Glow Bait (quicker bites, rarer fish)
  and Silk Line (tension builds more slowly). Spending never erases
  the ledger's total.
- **M** mutes the synthesised sound. When the sun is gone, the dusk
  summary totals your day; press **R** to fish the next dusk with your
  coins and tackle kept.

Seven invented species swim the dusk water, from the humble Cinder
Minnow to the legendary Old Emberback. All art is painted with canvas
paths and all sound — splashes, reel clicks, gull cries, the catch
bell — is synthesised with WebAudio. No image or audio files, no
network requests.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`.

## Handing in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22) copies `game/` and `screenshots/` into the output
directory and writes `dossier.json` with `buildDossier` from
`vendor/makefun-game.ts`.

## Layout

- `game/index.html` — the page and canvas.
- `game/src/fish.js` — the seven species and the catch roll.
- `game/src/audio.js` — WebAudio sound synthesis.
- `game/src/world.js` — state and the fishing simulation.
- `game/src/render.js` — sky, water, pier, angler and fish painting.
- `game/src/panels.js` — HUD, ledger, shop, catch card and summary.
- `game/src/main.js` — input, frame loop and screenshot scenes.
- `screenshots/` — four real renders of the game (`?shot=1` … `?shot=4`).

MIT licensed; see `LICENSE`.

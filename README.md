[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/AIPRATE/candy-island-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/AIPRATE/candy-island-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000)

# Candy Island — a unicorn-cart open world

A pink-haired, blue-eyed explorer with a unicorn hair ornament rides her
unicorn cart across one big candy island (3400×2400 world units). Follow the
six-quest chain through eight landmarks, collect star candies, light the
candy lamps, and relight the great lighthouse at sunset.

## The island

- **Eight landmarks**, joined by a visible road network: Marshmallow Village,
  Lollipop Forest, Cupcake Castle, Candy Cane Gate, the Chocolate Bridge over
  the Chocolate River, Jellybean Beach, Starlight Harbor and Lighthouse Point.
- **Cross it your way**: walk on foot, or press **E** to hop on the unicorn
  cart and gallop (Shift to dash). The river only crosses at the bridge, and
  the sea bounds the island.
- **A real map**: corner minimap with landmarks, roads, river, your pink dot
  and the gold quest star — press **M** for the full labelled island map.
- **Six quests** with a big quest tracker and a guiding arrow: meet Mayor
  Mochi, collect 8 star candies, deliver a parcel to Captain Miso, light 3
  candy lamps, find Pip the Fox, then light the lighthouse.
- Animal NPCs with dialogue (bunny mayor, bear baker, cat captain, fox,
  princess, lighthouse keeper), star particles, synthesized WebAudio chimes
  and a music-box loop, title / pause / help screens, and a sunset finale
  with your time and stats. Touch-drag also moves you on mobile.

## Controls

| Key | Action |
| --- | --- |
| WASD / arrow keys | Walk / ride |
| E or F | Hop on / off the unicorn cart |
| Shift | Dash |
| Space | Talk / interact |
| M | Island map |
| H | Help |
| P | Pause |
| N | Sound on/off |
| R | Play again (after winning) |

## Play

Static files, no build step, no network requests:

```sh
node serve.ts        # http://localhost:8080
```

Open `game/index.html` for English or `game/index-zh.html` for the full
Chinese version （糖果岛大冒险）. Screenshot poses: `?shot=start|play|map|end`.

## Structure

- `game/index.html` / `game/index-zh.html` — entry pages (same code, `window.__LANG`)
- `game/src/config.js` — island data: landmarks, roads, NPCs, quests, bilingual text
- `game/src/world.js` — seeded world generation and collision
- `game/src/render.js` — all canvas drawing: island, heroine, cart, HUD, maps
- `game/src/audio.js` — synthesized sound and music
- `game/src/main.js` — game loop, input, quest logic
- `screenshots/` — 1-start (title + village), 2-play (Chocolate Bridge quest),
  3-map (full island map), 4-end (lighthouse lit at sunset)
- `main.ts` + `vendor/makefun-game.ts` — make.fun hand-in (copies `game/` and
  `screenshots/` to `/output`, writes `dossier.json`)

MIT licensed. All art, names and sounds are original and drawn/synthesized in code.

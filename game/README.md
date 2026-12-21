# THE GILDED CAGE — 24 Locked Rooms · 72 Locks · 144 Clues

Static escape-room game. No network, no external assets, no build step.

## Run
Open `index.html` in a browser, or serve the folder:
`python3 -m http.server 8931` → http://localhost:8931/

## How it plays
- 24 themed rooms (Observatory → Gilded Suite), each a full illustrated SVG scene
  with 6 glowing clue hotspots and 3 chained locks on the EXIT door.
- 12 lock kinds rotate through the hotel (each used exactly 6 times):
  keypad, colour order, glyph dial, symbol sequence, lever order, word cipher,
  clock hands, balance weights, constellation, music notes, valve pressure, mirror/UV.
- Every lock's answer is written in exactly one visible clue. Exploring drops
  item A, Lock I drops item B; combine A+B in the inventory to make the tool
  Lock III demands.
- Clue journal, 3-tier hints (score penalty −50/−100/−200), timer, score,
  3 stars per room, room atlas with 10 medals, daily room (date-seeded),
  endless remix (reshuffled lock kinds + answers). Progress in localStorage.
- Keys: `A` atlas · `J` journal · `H` hint · `←/→` prev/next room · `Esc` close.

## Solver proof
Deterministic seeded generation; the solver decodes each clue string back into
the lock input and walks the chain. Run it:
`node js/selftest.js` — proves all 24 rooms / 72 locks / 144 clues solvable
across campaign, daily and remix seeds. It also runs in the browser console on load.

## Screenshot presets (1280×800, timer paused, deterministic)
- `?shot=1` Observatory mid-progress — Lock I open, 4/6 clues, 2 inventory items
- `?shot=2` Room Atlas — all 24 rooms, medals, stars
- `?shot=3` Lock I keypad closeup with journal clue
- `?shot=4` Submarine Cabin mid-progress (second theme)
Also `?room=N&state=atlas|journal|mid|lock0|lock1|lock2`, or Alt+1…4 in-game.

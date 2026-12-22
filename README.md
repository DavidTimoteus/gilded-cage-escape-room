# THE GILDED CAGE — 24 Locked Rooms · 72 Chained Locks · 144 Hidden Clues

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/DavidTimoteus/gilded-cage-escape-room/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/DavidTimoteus/gilded-cage-escape-room/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

An entry for the [make.fun bounty "Make the best escape room game"](https://make.fun/bounty/best-escape-room-game-20261221-1600).

A clockwork hotel has locked you in — politely, and twenty-four times. Every
room is one illustrated frame: the Observatory under its brass dome, the
Submarine Cabin forty fathoms down, the Bank Vault, the Clocktower, the
Gilded Suite at the top. On each room's EXIT door hang **three chained
locks**; around the room hide **six clues** in plain sight. That is
**24 rooms, 72 locks, 144 clues**, and not one of them is decorative: every
lock's answer is written in exactly one visible clue.

Open `game/index.html` in a desktop browser — fully offline, no network
requests, no libraries, no build step.

## How to play

- Click the glowing hotspots in the room to collect clues into your journal.
  Each clue answers one lock; the objective line always names the next lock
  in the chain.
- The **12 lock kinds** rotate through the hotel, each used exactly six
  times in the campaign: keypad code, colour order, glyph dial, symbol
  sequence, lever order, word cipher, clock hands, balance weights,
  constellation, music notes, valve pressure and mirror/UV.
- Exploring drops one item and Lock I drops another. **Select two inventory
  items to combine them** into the tool Lock III demands — the final lock
  rewards understanding the room, not brute force. Wrong attempts cost score.
- Three-tier hints (−50/−100/−200) if a room stalls, a clue journal, timer,
  score and three stars per room. The Room Atlas shows all 24 rooms with
  their stars and ten medals; a date-seeded Daily room and an Endless Remix
  (reshuffled lock kinds and answers) keep the hotel re-locking itself.
  Progress is saved in localStorage.
- Keys: `F` room focus view · `A` atlas · `J` journal · `H` hint · `←/→` prev/next room · `Esc` close.

## Solver-proven, every room

Generation is deterministic and seeded, and the built-in solver decodes each
clue string back into its lock's input and walks the whole chain:

```
$ node game/js/selftest.js
[self-test] seed=gilded-cage-v1 rooms=24 locks=72 clues=144 kinds=12 per-kind=6/6/6/6/6/6/6/6/6/6/6/6 failures=0 => PASS
[self-test] OVERALL PASS — all 24 rooms solver-proven
```

Campaign, daily and remix seeds all pass, and wrong answers are rejected.

## Layout

- `game/index.html` — the page; `game/styles.css` — the clockwork-hotel UI.
- `game/js/data.js` — the 24 rooms, palettes and item names.
- `game/js/engine.js` — seeded generation of locks, clues and answers.
- `game/js/scene.js` — each room drawn as one SVG frame.
- `game/js/puzzles.js` — the 12 lock kinds, keypad to constellation.
- `game/js/app.js` — HUD, inventory combine, journal, atlas, hints, modes.
- `game/js/selftest.js` — the solver proof above.
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes
  `dossier.json` via the vendored make.fun library in `vendor/`).
- `screenshots/` — real 1280×800 renders: Observatory mid-escape, Glasshouse combine,
  Bank Vault two locks down, Submarine Cabin escaped through the open EXIT door.

// THE GILDED CAGE — make.fun entry point (Node 22, standard library only).
//
// The game is the static site in game/ (index.html + styles.css + js/*.js, no
// network requests, no build step): a clockwork hotel of 24 escape rooms,
// 72 chained locks and 144 clues. This program hands the entry in: it copies
// game/ and screenshots/ from beside this file into the output directory
// (/output in the grader, $MAKEFUN_OUTPUT_DIR locally) and writes
// dossier.json there with the vendored make.fun library, so the judge's
// summary is byte-identical to what the gate rebuilds.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:    open game/index.html, or serve game/ on any static server.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: dossier text budget, at most 4 screenshots of at most
// 256 KiB each, and the game/ tree limits (files, total bytes, path length).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('THE GILDED CAGE: game/, screenshots/ and dossier.json written to ' + out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // The grader keeps a run's output from you, so surface the refusal loudly
  // in a local run instead of handing in a dossier-less entry.
  console.error('main.ts: no dossier.json written: ' + err.message);
  process.exitCode = 1;
}

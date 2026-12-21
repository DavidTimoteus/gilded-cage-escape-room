/* THE GILDED CAGE — deterministic generation + solver.
   Pure logic, no DOM: runs in the browser and under Node for the self-test.
   Every lock solution is encoded into a visible clue string; the solver
   decodes that string back, which is how solvability is proven. */
(function (root) {
  'use strict';
  var DATA = root.GC_DATA || (typeof require !== 'undefined' ? require('./data.js') : null);

  var COLOURS = [
    { name: 'Ruby', hex: '#e6455a' }, { name: 'Amber', hex: '#f2a93b' },
    { name: 'Jade', hex: '#3ecf8e' }, { name: 'Teal', hex: '#2bb3c0' },
    { name: 'Sapphire', hex: '#4a7de0' }, { name: 'Violet', hex: '#9b6de0' }
  ];
  var SYMBOLS = ['☀', '☾', '★', '♞', '⚜', '♠', '♥', '♦'];
  var SYMBOL_NAMES = ['Sun', 'Moon', 'Star', 'Knight', 'Fleur', 'Spade', 'Heart', 'Diamond'];
  var NOTES = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Ti', 'Do′'];
  var STAR_NAMES = ['Vega', 'Lyra', 'Cygnus', 'Aquila', 'Orion', 'Cassia', 'Draco', 'Perseus', 'Auriga'];
  var WEIGHTS = [1, 2, 3, 5, 8, 10, 15, 20];
  var ROMAN = ['I', 'II', 'III', 'IV'];

  var KINDS = [
    { id: 'keypad', name: 'Keypad Code', icon: '⌨', verb: 'Enter the 4-digit code' },
    { id: 'colour', name: 'Colour Order', icon: '◐', verb: 'Press the colours in order' },
    { id: 'dial', name: 'Glyph Dial', icon: '◎', verb: 'Turn the three rings to the glyphs' },
    { id: 'symbol', name: 'Symbol Sequence', icon: '✦', verb: 'Tap the symbols in sequence' },
    { id: 'lever', name: 'Lever Order', icon: '⇕', verb: 'Pull the levers in the worn order' },
    { id: 'cipher', name: 'Word Cipher', icon: 'Aa', verb: 'Decode the Caesar-shifted word' },
    { id: 'clock', name: 'Clock Hands', icon: '◷', verb: 'Set the hands to the stopped time' },
    { id: 'weight', name: 'Balance Weights', icon: '⚖', verb: 'Balance the scale with three weights' },
    { id: 'constellation', name: 'Constellation', icon: '✧', verb: 'Trace the stars in order' },
    { id: 'music', name: 'Music Notes', icon: '♪', verb: 'Play the five-note phrase' },
    { id: 'valve', name: 'Valve Pressure', icon: '◉', verb: 'Set the three valves to the gauge marks' },
    { id: 'mirror', name: 'Mirror / UV', icon: '⧉', verb: 'Read the mirror writing, type it true' }
  ];

  function hashSeed(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(r, n) { return Math.floor(r() * n); }
  function seq(r, len, n, distinct) {
    var out = [], guard = 0;
    while (out.length < len && guard++ < 500) {
      var v = pick(r, n);
      if (distinct && out.indexOf(v) >= 0) continue;
      if (!distinct && out.length && out[out.length - 1] === v) continue;
      out.push(v);
    }
    return out;
  }
  function shuffle(r, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = pick(r, i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function caesar(word, shift) {
    return word.split('').map(function (c) {
      return String.fromCharCode(((c.charCodeAt(0) - 65 + shift) % 26) + 65);
    }).join('');
  }

  /* --- solution generation + clue encoding (the visible derivation) --- */
  function genSolution(kind, r, roomIdx) {
    switch (kind) {
      case 'keypad': return seq(r, 4, 10, false);
      case 'colour': return seq(r, 4, 6, false);
      case 'dial': return seq(r, 3, 8, true);
      case 'symbol': return seq(r, 4, 8, false);
      case 'lever': return shuffle(r, [0, 1, 2, 3]);
      case 'cipher': {
        var w = DATA.WORDS[(roomIdx * 7 + pick(r, DATA.WORDS.length)) % DATA.WORDS.length];
        return { word: w, shift: 1 + pick(r, 9) };
      }
      case 'clock': return { h: 1 + pick(r, 12), m: pick(r, 12) * 5 };
      case 'weight': return seq(r, 3, WEIGHTS.length, true).sort(function (a, b) { return a - b; });
      case 'constellation': return seq(r, 5, 9, true);
      case 'music': return seq(r, 5, 8, false);
      case 'valve': return [pick(r, 11), pick(r, 11), pick(r, 11)];
      case 'mirror': return DATA.WORDS[(roomIdx * 5 + 3 + pick(r, DATA.WORDS.length)) % DATA.WORDS.length];
    }
    throw new Error('unknown kind ' + kind);
  }

  function encodeClue(kind, sol) {
    switch (kind) {
      case 'keypad': return sol.join('-');
      case 'colour': return sol.map(function (i) { return COLOURS[i].name; }).join(', ');
      case 'dial': return sol.map(function (i) { return SYMBOLS[i]; }).join(' ');
      case 'symbol': return sol.map(function (i) { return SYMBOL_NAMES[i]; }).join(' → ');
      case 'lever': return sol.map(function (i) { return ROMAN[i]; }).join(' → ');
      case 'cipher': return caesar(sol.word, sol.shift) + ' (shift +' + sol.shift + ')';
      case 'clock': return sol.h + ':' + (sol.m < 10 ? '0' : '') + sol.m;
      case 'weight': return sol.map(function (i) { return WEIGHTS[i] + 'kg'; }).join(' + ');
      case 'constellation': return sol.map(function (i) { return STAR_NAMES[i]; }).join(' → ');
      case 'music': return sol.map(function (i) { return NOTES[i]; }).join(' · ');
      case 'valve': return sol.join(' / ');
      case 'mirror': return sol.split('').reverse().join('');
    }
    throw new Error('unknown kind ' + kind);
  }

  /* Solver: derive the solution ONLY from the encoded clue string. */
  function decodeClue(kind, enc) {
    var parts;
    switch (kind) {
      case 'keypad': return enc.split('-').map(Number);
      case 'colour': return enc.split(', ').map(function (n) {
        return COLOURS.findIndex(function (c) { return c.name === n; });
      });
      case 'dial': return enc.split(' ').map(function (s) { return SYMBOLS.indexOf(s); });
      case 'symbol': return enc.split(' → ').map(function (n) { return SYMBOL_NAMES.indexOf(n); });
      case 'lever': return enc.split(' → ').map(function (n) { return ROMAN.indexOf(n); });
      case 'cipher': {
        var m = enc.match(/^([A-Z]+) \(shift \+(\d+)\)$/);
        return { word: caesar(m[1], 26 - Number(m[2])), shift: Number(m[2]) };
      }
      case 'clock': parts = enc.split(':'); return { h: Number(parts[0]), m: Number(parts[1]) };
      case 'weight': return enc.split(' + ').map(function (s) {
        return WEIGHTS.indexOf(Number(s.replace('kg', '')));
      }).sort(function (a, b) { return a - b; });
      case 'constellation': return enc.split(' → ').map(function (n) { return STAR_NAMES.indexOf(n); });
      case 'music': return enc.split(' · ').map(function (n) { return NOTES.indexOf(n); });
      case 'valve': return enc.split(' / ').map(Number);
      case 'mirror': return enc.split('').reverse().join('');
    }
    throw new Error('unknown kind ' + kind);
  }

  var CLUE_TEMPLATES = {
    keypad: 'Four numerals scratched into the brass plate: {enc}.',
    colour: 'The stained glass glows in sequence: {enc}.',
    dial: 'Three glyphs are polished bright on the ring housing: {enc}.',
    symbol: 'Carved into the lintel, worn smooth by thumbs: {enc}.',
    lever: 'The lever handles are worn in this order: {enc}.',
    cipher: 'A Caesar wheel and a pencilled note: {enc}. Shift back to read it.',
    clock: 'The painting of the hotel clock stopped at {enc}.',
    weight: 'The ledger\u2019s last balanced entry: {enc}.',
    constellation: 'A star chart is pinned open, route inked: {enc}.',
    music: 'Sheet music, five notes circled in gold: {enc}.',
    valve: 'Gauge marks chalked on the pipework: {enc}.',
    mirror: 'Written backwards in silvering on the mirror: {enc}. Read it true.'
  };
  var HOTSPOT_SPOTS = [
    { x: 12, y: 32, label: 'Window ledge' }, { x: 28, y: 64, label: 'Side table' },
    { x: 44, y: 27, label: 'Wall frame' }, { x: 57, y: 66, label: 'Cabinet' },
    { x: 67, y: 33, label: 'Shelf' }, { x: 75, y: 61, label: 'Door frame' }
  ];

  function generateRoom(roomIdx, seedBase) {
    var room = DATA.ROOMS[roomIdx];
    var r = rng(hashSeed((seedBase || 'gilded-cage-v1') + ':room:' + roomIdx));
    var kindOffset = seedBase && seedBase.indexOf('remix') === 0 ? pick(r, 12) : 0;
    var locks = [], clues = [], i, slot;
    for (slot = 0; slot < 3; slot++) {
      var kind = KINDS[(roomIdx * 3 + slot + kindOffset) % 12].id;
      var sol = genSolution(kind, r, roomIdx);
      var enc = encodeClue(kind, sol);
      locks.push({ slot: slot, kind: kind, solution: sol, encoded: enc });
      clues.push({
        id: 'lock' + slot, lockSlot: slot, title: 'Clue for Lock ' + ROMAN[slot],
        text: CLUE_TEMPLATES[kind].replace('{enc}', enc), encoded: enc, kind: kind
      });
    }
    clues.push({ id: 'item', lockSlot: -1, title: 'Something glints…',
      text: 'Tucked behind the ' + room.name.replace(/^The /, '').toLowerCase() + ' fittings: the ' + room.items[0] + '. You take it.',
      givesItem: room.items[0] });
    clues.push({ id: 'lore', lockSlot: -1, title: 'Guest book, last page', text: room.lore });
    clues.push({ id: 'observation', lockSlot: -1, title: 'A careful look around',
      text: 'Three locks, chained: each opens the next. Lock I drops the ' + room.items[1] +
        '; combine it with the ' + room.items[0] + ' to make the ' + room.items[2] + ' Lock III demands.' });
    var spots = shuffle(r, HOTSPOT_SPOTS);
    var order = shuffle(r, [0, 1, 2, 3, 4, 5]);
    var placed = order.map(function (ci, k) {
      var c = Object.assign({}, clues[ci]);
      c.spot = spots[k]; c.hotspot = k;
      return c;
    });
    return { roomIdx: roomIdx, room: room, locks: locks, clues: placed, seedBase: seedBase || 'gilded-cage-v1' };
  }

  function normalise(kind, v) {
    if (kind === 'cipher') return typeof v === 'string' ? v.toUpperCase().trim() : v.word;
    if (kind === 'mirror') return String(v).toUpperCase().trim();
    if (kind === 'weight' && Array.isArray(v)) return v.slice().sort(function (a, b) { return a - b; }).join(',');
    if (kind === 'clock') return v.h + ':' + v.m;
    if (Array.isArray(v)) return v.join(',');
    return String(v);
  }
  function checkLock(lock, input) {
    return normalise(lock.kind, lock.solution) === normalise(lock.kind, input);
  }

  /* Solver proof: decode every clue, feed it to checkLock, walk the chain. */
  function solveRoom(gen) {
    var steps = [];
    for (var slot = 0; slot < 3; slot++) {
      var clue = gen.clues.filter(function (c) { return c.lockSlot === slot; })[0];
      if (!clue) return { ok: false, why: 'missing clue for lock ' + slot };
      var derived = decodeClue(gen.locks[slot].kind, clue.encoded);
      if (!checkLock(gen.locks[slot], derived)) return { ok: false, why: 'derived input rejected at lock ' + slot };
      steps.push({ slot: slot, kind: gen.locks[slot].kind, derived: derived });
    }
    var itemClue = gen.clues.filter(function (c) { return c.givesItem; })[0];
    if (!itemClue) return { ok: false, why: 'no item clue — combine chain broken' };
    return { ok: true, steps: steps };
  }

  function selfTest(seedBase) {
    var report = { rooms: 0, locks: 0, clues: 0, kinds: {}, failures: [] };
    for (var i = 0; i < DATA.ROOMS.length; i++) {
      var gen = generateRoom(i, seedBase);
      report.rooms++; report.locks += gen.locks.length; report.clues += gen.clues.length;
      gen.locks.forEach(function (l) { report.kinds[l.kind] = (report.kinds[l.kind] || 0) + 1; });
      var solved = solveRoom(gen);
      if (!solved.ok) report.failures.push(DATA.ROOMS[i].name + ': ' + solved.why);
      /* determinism: regenerating must reproduce identical solutions */
      var again = generateRoom(i, seedBase);
      if (JSON.stringify(again.locks) !== JSON.stringify(gen.locks)) {
        report.failures.push(DATA.ROOMS[i].name + ': non-deterministic generation');
      }
    }
    report.ok = report.failures.length === 0 && report.rooms === 24 &&
      report.locks === 72 && report.clues === 144 &&
      Object.keys(report.kinds).length === 12;
    return report;
  }

  root.GC_ENGINE = {
    KINDS: KINDS, COLOURS: COLOURS, SYMBOLS: SYMBOLS, SYMBOL_NAMES: SYMBOL_NAMES,
    NOTES: NOTES, STAR_NAMES: STAR_NAMES, WEIGHTS: WEIGHTS, ROMAN: ROMAN,
    hashSeed: hashSeed, generateRoom: generateRoom, decodeClue: decodeClue,
    encodeClue: encodeClue, checkLock: checkLock, solveRoom: solveRoom, selfTest: selfTest
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.GC_ENGINE;
})(typeof window !== 'undefined' ? window : globalThis);

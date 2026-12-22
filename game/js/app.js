/* THE GILDED CAGE — game state, HUD, atlas, journal, hints, inventory,
   daily room, endless remix, medals, and deterministic screenshot presets. */
(function () {
  'use strict';
  var DATA = window.GC_DATA, E = window.GC_ENGINE;
  var $ = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(location.search);
  var SHOT = params.get('shot');

  var MEDALS = [
    { id: 'first', icon: '🗝️', name: 'First Escape', desc: 'Escape 1 room' },
    { id: 'locksmith', icon: '🔐', name: 'Locksmith', desc: 'Open 24 locks' },
    { id: 'half', icon: '🏨', name: 'Half the Hotel', desc: 'Escape 12 rooms' },
    { id: 'master', icon: '👑', name: 'Master of the Cage', desc: 'Escape all 24 rooms' },
    { id: 'nohint', icon: '🧠', name: 'No-Hint Hero', desc: 'Escape a room, 0 hints' },
    { id: 'speed', icon: '⚡', name: 'Speedrunner', desc: 'Escape in under 3:00' },
    { id: 'clues', icon: '🔎', name: 'Clue Hound', desc: 'Find 72 clues' },
    { id: 'stars', icon: '🌟', name: 'Star Collector', desc: 'Earn 36 stars' },
    { id: 'daily', icon: '📅', name: 'Daily Guest', desc: 'Escape the daily room' },
    { id: 'remix', icon: '♾️', name: 'Remix Artist', desc: 'Escape a remix room' }
  ];
  var HINT_COST = [50, 100, 200];

  var save = { completed: {}, stats: { locks: 0, clues: 0, flags: {} }, score: 0 };
  try {
    var raw = localStorage.getItem('gilded-cage-v1');
    if (raw && !SHOT) save = Object.assign(save, JSON.parse(raw));
  } catch (e) { /* private mode: play session-only */ }
  function persist() {
    if (SHOT) return;
    try { localStorage.setItem('gilded-cage-v1', JSON.stringify(save)); } catch (e) { /* ignore */ }
  }

  var S = {
    roomIdx: 0, mode: 'Campaign', seedBase: undefined, gen: null,
    opened: [false, false, false], found: {}, inventory: [], selected: [],
    hints: [0, 0, 0], seconds: 0, paused: false, finished: false,
    score: save.score || 0, remixCount: 0
  };

  function room() { return DATA.ROOMS[S.roomIdx]; }
  function difficulty(i) { return 1 + Math.floor(i / 5); } /* 1..5 */
  function fmtTime(s) {
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }
  function totalStars() {
    return Object.values(save.completed).reduce(function (a, b) { return a + b; }, 0);
  }
  function earnedMedals() {
    var done = Object.keys(save.completed).length, f = save.stats.flags;
    var test = {
      first: done >= 1, locksmith: save.stats.locks >= 24, half: done >= 12,
      master: done >= 24, nohint: !!f.nohint, speed: !!f.speed,
      clues: save.stats.clues >= 72, stars: totalStars() >= 36,
      daily: !!f.daily, remix: !!f.remix
    };
    return MEDALS.filter(function (m) { return test[m.id]; });
  }
  function itemIcon(name) {
    var map = [
      [/key|signet|seal/i, '🗝️'], [/lens|prism|glass/i, '🔍'], [/chart|map|ticket|slip|playbill|bookmark|tape/i, '📜'],
      [/vial|flask|oil|ink/i, '🧪'], [/crystal|shard|quartz|amethyst|coral/i, '💎'], [/gear|cog|wheel|bob|heart/i, '⚙️'],
      [/feather/i, '🪶'], [/compass/i, '🧭'], [/whistle|fork/i, '🎵'], [/hook|punch|whisk|corkscrew|strigil/i, '🪝'],
      [/stamp|token|eye|lid|cap|needle/i, '🏷️'], [/pod|pin|stick/i, '📌'], [/tin|rib/i, '🎀']
    ];
    for (var i = 0; i < map.length; i++) if (map[i][0].test(name)) return map[i][1];
    return '✦';
  }
  var toastTimer = null;
  function toast(text, ms) {
    var t = $('toast');
    t.textContent = text; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, ms || 3400);
  }
  function addScore(n) { S.score = Math.max(0, S.score + n); save.score = S.score; }

  /* ---------------- room lifecycle ---------------- */
  function loadRoom(idx, mode, seedBase) {
    S.roomIdx = ((idx % 24) + 24) % 24;
    S.mode = mode || 'Campaign';
    S.seedBase = seedBase;
    S.gen = E.generateRoom(S.roomIdx, seedBase);
    S.opened = [false, false, false];
    S.found = {}; S.inventory = []; S.selected = [];
    S.hints = [0, 0, 0]; S.seconds = 0; S.finished = false; S.paused = !!SHOT;
    $('hint-box').hidden = true;
    closeOverlay();
    render();
  }
  function nextLockSlot() { return S.opened.indexOf(false); }
  function hasTool() { return S.inventory.indexOf(room().items[2]) >= 0; }
  function lockAvailable(slot) {
    if (S.opened[slot]) return false;
    if (slot > 0 && !S.opened[slot - 1]) return false;
    if (slot === 2 && !hasTool()) return false;
    return true;
  }
  function lockBlockReason(slot) {
    if (S.opened[slot]) return 'Open ✓';
    if (slot > 0 && !S.opened[slot - 1]) return 'Chained — open Lock ' + E.ROMAN[slot - 1] + ' first';
    if (slot === 2 && !hasTool()) return 'Needs the ' + room().items[2] + ' (combine your items)';
    return 'Click to attempt';
  }

  /* ---------------- rendering ---------------- */
  function render() {
    var r = room(), gen = S.gen;
    $('scene').innerHTML = window.GC_SCENE.render(r, S.opened);
    $('scene-caption').innerHTML = r.icon + ' ' + r.name +
      '<small>' + r.sub + ' — find 6 clues, open 3 chained locks.</small>';

    var hs = $('hotspots'); hs.innerHTML = '';
    gen.clues.forEach(function (clue, i) {
      var b = document.createElement('button');
      b.className = 'hotspot' + (S.found[clue.id] ? ' found' : '');
      b.style.left = clue.spot.x + '%'; b.style.top = clue.spot.y + '%';
      b.textContent = S.found[clue.id] ? '❦' : '✦';
      b.title = clue.spot.label + (S.found[clue.id] ? ' (clue found)' : ' — search here');
      b.setAttribute('aria-label', 'Search ' + clue.spot.label);
      b.onclick = function () { openClue(clue); };
      hs.appendChild(b);
    });

    $('room-icon').textContent = r.icon;
    $('room-kicker').textContent = 'Room ' + (S.roomIdx + 1) + ' / 24';
    $('room-name').textContent = r.name;
    var best = save.completed[S.roomIdx] || 0;
    $('room-stars').textContent = '★'.repeat(best) + '☆'.repeat(3 - best);
    $('room-sub').textContent = '“' + r.sub + '.”';
    $('room-diff').textContent = 'Difficulty ' + '◆'.repeat(difficulty(S.roomIdx)) + '◇'.repeat(5 - difficulty(S.roomIdx));
    var foundCount = Object.keys(S.found).length;
    $('room-clues-meta').textContent = '🔎 ' + foundCount + ' / 6 clues';
    $('clue-count').textContent = '· ' + foundCount + '/6';

    var chain = $('lock-chain'); chain.innerHTML = '';
    gen.locks.forEach(function (lock, slot) {
      var kind = E.KINDS.filter(function (k) { return k.id === lock.kind; })[0];
      var card = document.createElement('button');
      card.className = 'lock-card' + (S.opened[slot] ? ' open' : '');
      card.disabled = !lockAvailable(slot);
      card.innerHTML = '<span class="lock-ico">' + (S.opened[slot] ? '✓' : kind.icon) + '</span>' +
        '<span><b>Lock ' + E.ROMAN[slot] + ' — ' + kind.name + '</b><small>' + lockBlockReason(slot) + '</small></span>' +
        '<span class="lock-state">' + (S.opened[slot] ? '🔓' : '🔒') + '</span>';
      card.onclick = function () { openPuzzle(slot); };
      chain.appendChild(card);
    });

    var slot = nextLockSlot();
    $('objective').innerHTML = S.finished
      ? '🎉 <b>Escaped!</b> Pick the next room from the Atlas.'
      : slot === -1 ? 'All locks open…'
      : '🎯 Objective: open <b>Lock ' + E.ROMAN[slot] + '</b>. ' +
        (S.found['lock' + slot]
          ? 'Its clue is in your journal 📓.'
          : 'Its clue hides at a glowing hotspot.') +
        (slot === 2 && !hasTool() ? ' First combine <b>' + r.items[0] + '</b> + <b>' + r.items[1] + '</b>.' : '');

    var dots = $('clue-dots'); dots.innerHTML = '';
    gen.clues.forEach(function (clue) {
      var d = document.createElement('span');
      d.className = 'clue-dot' + (S.found[clue.id] ? ' found' : '');
      d.textContent = S.found[clue.id] ? (clue.lockSlot >= 0 ? '🔑' : '✦') : '?';
      d.title = S.found[clue.id] ? clue.title : 'Undiscovered clue';
      dots.appendChild(d);
    });

    renderInventory();
    renderHud();
  }
  function renderHud() {
    $('stat-timer').textContent = fmtTime(S.seconds);
    $('stat-score').textContent = S.score.toLocaleString('en-US');
    $('stat-stars').textContent = totalStars() + ' / 72';
    $('stat-mode').textContent = S.mode;
    var done = Object.keys(save.completed).length;
    $('overall-label').textContent = 'Hotel escaped: ' + done + ' / 24 rooms · ' +
      save.stats.locks + ' / 72 locks · ' + save.stats.clues + ' / 144 clues';
    $('overall-fill').style.width = (done / 24 * 100) + '%';
    $('medal-strip').textContent = earnedMedals().map(function (m) { return m.icon; }).join(' ') || 'No medals yet — escape a room!';
  }
  function renderInventory() {
    var inv = $('inventory'); inv.innerHTML = '';
    if (!S.inventory.length) {
      inv.innerHTML = '<span class="inv-empty">Empty — search the room; clues and locks drop items.</span>';
    }
    S.inventory.forEach(function (name) {
      var isTool = name === room().items[2];
      var b = document.createElement('button');
      b.className = 'inv-slot' + (isTool ? ' tool' : '') + (S.selected.indexOf(name) >= 0 ? ' selected' : '');
      b.innerHTML = '<span class="inv-ico">' + itemIcon(name) + '</span><span><b>' + name + '</b><small>' +
        (isTool ? 'Opens the way to Lock III' : 'Click to select') + '</small></span>';
      b.onclick = function () { selectItem(name); };
      inv.appendChild(b);
    });
    $('inv-tip').textContent = S.selected.length === 1
      ? 'Selected: ' + S.selected[0] + '. Pick a second item to combine.'
      : hasTool() ? 'The ' + room().items[2] + ' hums. Lock III awaits.'
      : 'Select two items to combine them.';
  }
  function selectItem(name) {
    var at = S.selected.indexOf(name);
    if (at >= 0) S.selected.splice(at, 1);
    else {
      S.selected.push(name);
      if (S.selected.length === 2) {
        var parts = room().items;
        var isPair = S.selected.indexOf(parts[0]) >= 0 && S.selected.indexOf(parts[1]) >= 0;
        if (isPair) {
          S.inventory = S.inventory.filter(function (n) { return n !== parts[0] && n !== parts[1]; });
          S.inventory.push(parts[2]);
          addScore(50);
          toast('✦ Combined! You made the ' + parts[2] + ' (+50). Lock III can now be attempted.');
        } else {
          toast('Those two don\u2019t fit together. The ' + parts[0] + ' wants the ' + parts[1] + '.');
        }
        S.selected = [];
      }
    }
    render();
  }
  function giveItem(name) {
    if (S.inventory.indexOf(name) < 0) S.inventory.push(name);
  }

  /* ---------------- overlays ---------------- */
  function showOverlay(html, wide) {
    var card = $('overlay-card');
    card.className = wide ? 'wide' : '';
    card.innerHTML = html;
    $('overlay').hidden = false;
    return card;
  }
  function closeOverlay() { $('overlay').hidden = true; $('overlay-card').innerHTML = ''; }
  $('overlay').addEventListener('click', function (ev) {
    if (ev.target === $('overlay')) closeOverlay();
  });

  function openClue(clue) {
    var first = !S.found[clue.id];
    if (first) {
      S.found[clue.id] = true;
      save.stats.clues++; addScore(25);
      if (clue.givesItem) giveItem(clue.givesItem);
      persist(); render();
    }
    var icon = clue.givesItem ? itemIcon(clue.givesItem) : clue.lockSlot >= 0 ? '🔑' : '📖';
    var text = clue.text.replace(clue.encoded || '\0', '<b>' + (clue.encoded || '') + '</b>');
    var card = showOverlay(
      '<button class="modal-close" data-close aria-label="Close">✕</button>' +
      '<div class="clue-card-icon">' + icon + '</div>' +
      '<h3 class="modal-title" style="text-align:center">' + clue.title + '</h3>' +
      '<p class="clue-card-text">' + text + '</p>' +
      (first ? '<p class="modal-sub" style="text-align:center">+25 score · saved to your journal 📓' +
        (clue.givesItem ? ' · item added to inventory 🎒' : '') + '</p>' : '') +
      '<div class="center-row">' +
      (clue.lockSlot >= 0 && lockAvailable(clue.lockSlot)
        ? '<button class="btn btn-gold" id="clue-try">Try Lock ' + E.ROMAN[clue.lockSlot] + ' →</button>' : '') +
      '<button class="btn" data-close>Keep searching</button></div>');
    card.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = closeOverlay; });
    var tryBtn = card.querySelector('#clue-try');
    if (tryBtn) tryBtn.onclick = function () { openPuzzle(clue.lockSlot); };
  }

  function openPuzzle(slot) {
    if (!lockAvailable(slot)) { toast(lockBlockReason(slot)); return; }
    var lock = S.gen.locks[slot];
    var clue = S.gen.clues.filter(function (c) { return c.lockSlot === slot; })[0];
    var card = showOverlay('<div id="pz-root"></div>');
    window.GC_PUZZLES.mount(card.querySelector('#pz-root'), lock, {
      clueText: S.found[clue.id] ? clue.text : null,
      onClose: closeOverlay,
      onAttempt: function (input) {
        if (!E.checkLock(lock, input)) { addScore(-10); renderHud(); return false; }
        S.opened[slot] = true;
        save.stats.locks++; addScore(300);
        var drop = slot === 0 ? room().items[1] : null;
        if (drop) giveItem(drop);
        persist(); render();
        setTimeout(function () {
          closeOverlay();
          if (S.opened.every(Boolean)) finishRoom();
          else toast('🔓 Lock ' + E.ROMAN[slot] + ' open! +300' +
            (drop ? ' · It dropped the ' + drop + ' — combine it with the ' + room().items[0] + '.' : ''));
        }, 750);
        return true;
      }
    });
  }

  function finishRoom() {
    S.finished = true; S.paused = true;
    var hintsUsed = S.hints.reduce(function (a, b) { return a + b; }, 0);
    var stars = 3;
    if (hintsUsed >= 3 || S.seconds > 600) stars = 2;
    if (hintsUsed >= 6 || S.seconds > 1200) stars = 1;
    var bonus = 500 + Math.max(0, 600 - S.seconds) + (hintsUsed === 0 ? 250 : 0);
    addScore(bonus);
    if (S.mode === 'Campaign') {
      save.completed[S.roomIdx] = Math.max(save.completed[S.roomIdx] || 0, stars);
    }
    if (hintsUsed === 0) save.stats.flags.nohint = true;
    if (S.seconds < 180) save.stats.flags.speed = true;
    if (S.mode === 'Daily') save.stats.flags.daily = true;
    if (S.mode.indexOf('Remix') === 0) save.stats.flags.remix = true;
    persist(); render();
    var medals = earnedMedals();
    var card = showOverlay(
      '<div class="clue-card-icon">🎉</div>' +
      '<h3 class="modal-title" style="text-align:center">Escaped ' + room().name + '!</h3>' +
      '<div class="victory-stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</div>' +
      '<div class="victory-stats">' +
      '<div class="stat"><span class="stat-label">Time</span><b>' + fmtTime(S.seconds) + '</b></div>' +
      '<div class="stat"><span class="stat-label">Hints</span><b>' + hintsUsed + '</b></div>' +
      '<div class="stat"><span class="stat-label">Bonus</span><b>+' + bonus + '</b></div>' +
      '<div class="stat"><span class="stat-label">Score</span><b>' + S.score.toLocaleString('en-US') + '</b></div></div>' +
      '<p class="modal-sub" style="text-align:center">Medals: ' +
      (medals.length ? medals.map(function (m) { return m.icon + ' ' + m.name; }).join(' · ') : 'none yet') + '</p>' +
      '<div class="center-row">' +
      '<button class="btn btn-gold" id="win-next">Next room →</button>' +
      '<button class="btn" id="win-atlas">🗺 Room Atlas</button>' +
      '<button class="btn" id="win-remix">♾ Remix this room</button></div>');
    card.querySelector('#win-next').onclick = function () { loadRoom(S.roomIdx + 1); };
    card.querySelector('#win-atlas').onclick = openAtlas;
    card.querySelector('#win-remix').onclick = startRemix;
  }

  function openAtlas() {
    var done = Object.keys(save.completed).length;
    var earned = {};
    earnedMedals().forEach(function (m) { earned[m.id] = true; });
    var html = '<button class="modal-close" data-close aria-label="Close">✕</button>' +
      '<div class="atlas-head"><div><h3 class="modal-title">🗺 The Room Atlas</h3>' +
      '<p class="modal-sub">24 themed rooms · 72 chained locks · 144 clues · escaped ' + done + '/24 · ★ ' + totalStars() + '/72</p></div></div>' +
      '<div class="medals">' + MEDALS.map(function (m) {
        return '<span class="medal' + (earned[m.id] ? ' earned' : '') + '"><span class="m-ico">' + m.icon +
          '</span><span>' + m.name + '<small>' + m.desc + '</small></span></span>';
      }).join('') + '</div><div class="atlas-grid">';
    DATA.ROOMS.forEach(function (r, i) {
      var p = r.pal, best = save.completed[i] || 0;
      html += '<button class="atlas-card' + (i === S.roomIdx ? ' current' : '') + '" data-room="' + i + '" ' +
        'style="background:linear-gradient(160deg,' + p[0] + ',' + p[1] + ' 78%);box-shadow:inset 0 -34px 44px ' + p[4] + 'cc, inset 0 0 0 1px ' + p[2] + '55">' +
        '<span class="a-num">Room ' + (i + 1) + ' · ' + '◆'.repeat(difficulty(i)) + '</span>' +
        '<span class="a-icon">' + r.icon + '</span>' +
        '<span class="a-name">' + r.name + '</span>' +
        '<span class="a-meta"><span>' + (best ? '🔓🔓🔓' : '🔒🔒🔒') + '</span>' +
        '<span class="a-stars">' + '★'.repeat(best) + '☆'.repeat(3 - best) + '</span></span></button>';
    });
    html += '</div><p class="modal-sub" style="margin-top:12px">Click any room to enter it. ' +
      'Every room: 6 clue hotspots → 3 chained locks → combine items for Lock III.</p>';
    var card = showOverlay(html, true);
    card.querySelector('[data-close]').onclick = closeOverlay;
    card.querySelectorAll('[data-room]').forEach(function (b) {
      b.onclick = function () { loadRoom(Number(b.dataset.room)); };
    });
  }

  function openJournal() {
    var found = S.gen.clues.filter(function (c) { return S.found[c.id]; });
    var html = '<button class="modal-close" data-close aria-label="Close">✕</button>' +
      '<h3 class="modal-title">📓 Clue Journal</h3>' +
      '<p class="modal-sub">' + room().name + ' — ' + found.length + ' of 6 clues found. ' +
      'Each lock\u2019s answer is written in exactly one clue.</p>';
    if (!found.length) html += '<p class="modal-sub">Nothing yet. Click the glowing ? hotspots in the scene.</p>';
    found.forEach(function (c) {
      html += '<div class="journal-entry"><span class="j-room">' + c.spot.label + '</span><b>' +
        (c.lockSlot >= 0 ? '🔑 ' : '✦ ') + c.title + '</b><p>' + c.text + '</p></div>';
    });
    var card = showOverlay(html);
    card.querySelector('[data-close]').onclick = closeOverlay;
  }

  /* ---------------- hints (3 tiers, score penalty) ---------------- */
  function useHint() {
    var slot = nextLockSlot();
    if (slot === -1) { toast('All locks are open — you escaped!'); return; }
    var tier = S.hints[slot];
    if (tier >= 3) { toast('No more hints for Lock ' + E.ROMAN[slot] + ' — the journal has it all.'); return; }
    var lock = S.gen.locks[slot];
    var clue = S.gen.clues.filter(function (c) { return c.lockSlot === slot; })[0];
    var kind = E.KINDS.filter(function (k) { return k.id === lock.kind; })[0];
    var text;
    if (tier === 0) {
      text = '💡 Hint 1/3 (−' + HINT_COST[0] + '): The clue for Lock ' + E.ROMAN[slot] +
        ' (' + kind.name + ') hides at the <b>' + clue.spot.label + '</b> hotspot.';
    } else if (tier === 1) {
      text = '💡 Hint 2/3 (−' + HINT_COST[1] + '): ' + kind.verb + '. ' +
        (S.found[clue.id] ? 'Re-read its clue in your journal 📓.' : 'Find its clue first — ' + clue.spot.label + '.');
    } else {
      text = '💡 Hint 3/3 (−' + HINT_COST[2] + '): The clue reads — “' + clue.text + '”';
      if (!S.found[clue.id]) { S.found[clue.id] = true; save.stats.clues++; if (clue.givesItem) giveItem(clue.givesItem); }
    }
    S.hints[slot]++; addScore(-HINT_COST[tier]); persist();
    var box = $('hint-box');
    box.innerHTML = text; box.hidden = false;
    render();
    box.innerHTML = text; box.hidden = false; /* render() does not touch hint box, keep visible */
  }

  /* ---------------- modes ---------------- */
  function startDaily() {
    var d = new Date();
    var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    var idx = E.hashSeed('daily:' + key) % 24;
    loadRoom(idx, 'Daily', 'daily-' + key);
    toast('📅 Daily room ' + key + ': ' + room().name + ' — fresh solutions, same hotel.');
  }
  function startRemix() {
    S.remixCount++;
    var seed = 'remix-' + Date.now().toString(36) + '-' + S.remixCount;
    loadRoom(S.roomIdx, 'Remix ♾', seed);
    toast('♾ Endless remix: ' + room().name + ' reshuffled — new lock kinds, new answers.');
  }

  /* ---------------- wiring ---------------- */
  $('btn-atlas').onclick = openAtlas;
  $('btn-journal').onclick = openJournal;
  $('btn-hint').onclick = useHint;
  function toggleFocus() { document.body.classList.toggle('focus'); }
  $('btn-focus').onclick = toggleFocus;
  $('btn-focus-exit').onclick = toggleFocus;
  $('btn-daily').onclick = startDaily;
  $('btn-endless').onclick = startRemix;
  $('btn-prev').onclick = function () { loadRoom(S.roomIdx - 1); };
  $('btn-next').onclick = function () { loadRoom(S.roomIdx + 1); };
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { closeOverlay(); return; }
    if (ev.altKey && ['1', '2', '3', '4'].indexOf(ev.key) >= 0) { stageShot(Number(ev.key)); return; }
    if (!$('overlay').hidden) return;
    var k = ev.key.toLowerCase();
    if (k === 'a') openAtlas();
    else if (k === 'j') openJournal();
    else if (k === 'h') useHint();
    else if (k === 'f') toggleFocus();
    else if (ev.key === 'ArrowRight') loadRoom(S.roomIdx + 1);
    else if (ev.key === 'ArrowLeft') loadRoom(S.roomIdx - 1);
  });
  setInterval(function () {
    if (!S.paused && !S.finished) { S.seconds++; $('stat-timer').textContent = fmtTime(S.seconds); }
  }, 1000);

  /* ---------------- deterministic screenshot presets ---------------- */
  function stageMidProgress(idx, seconds, score, foundIds) {
    loadRoom(idx);
    S.opened[0] = true;
    foundIds.forEach(function (id) { S.found[id] = true; });
    giveItem(room().items[0]); giveItem(room().items[1]);
    S.seconds = seconds; S.score = score; S.paused = true;
    save.stats.locks = Math.max(save.stats.locks, 7);
    save.stats.clues = Math.max(save.stats.clues, 19);
    render();
  }
  function stageShot(n) {
    if (n === 1) { /* main room mid-progress, inventory + 1 lock open */
      document.body.classList.add('focus');
      stageMidProgress(0, 247, 1250, ['lock0', 'item', 'lore', 'observation']);
    } else if (n === 2) { /* clue chain pays off: Locks I+II open, items combined into the Lock III tool */
      document.body.classList.add('focus');
      save.completed = { 0: 3 };
      save.stats.locks = 5; save.stats.clues = 11;
      loadRoom(1); /* The Glasshouse — different theme from the cover */
      S.opened = [true, true, false];
      ['lock0', 'lock1', 'lock2', 'item', 'lore'].forEach(function (id) { S.found[id] = true; });
      giveItem(room().items[0]); giveItem(room().items[1]); giveItem(room().items[2]); /* components + combined tool fill the inventory */
      S.seconds = 278; S.score = 2680; S.paused = true;
      render();
      toast('✦ Combined! You made the ' + room().items[2] + ' (+50). Lock III can now be attempted.', 60000);
    } else if (n === 3) { /* third theme proves the 24-room scale: Bank Vault, two locks open */
      document.body.classList.add('focus');
      save.completed = { 0: 3, 1: 3, 2: 3, 3: 3, 4: 3, 5: 3 };
      save.stats.locks = 20; save.stats.clues = 38;
      loadRoom(6); /* The Bank Vault */
      S.opened = [true, true, false];
      ['lock0', 'lock1', 'lock2', 'item', 'lore'].forEach(function (id) { S.found[id] = true; });
      giveItem(room().items[0]); giveItem(room().items[1]); giveItem(room().items[2]);
      S.seconds = 312; S.score = 4210; S.paused = true;
      render();
      toast('🔐 Two locks down. The Vault Master Key turns in Lock III…', 60000);
    } else if (n === 4) { /* payoff inside a contrasting room: all 3 locks open, EXIT door ajar */
      document.body.classList.add('focus');
      save.completed = { 0: 3, 1: 3, 2: 3, 3: 2, 4: 3, 5: 2 };
      save.stats.locks = 24; save.stats.clues = 41;
      loadRoom(2); /* Submarine Cabin — teal/amber contrast to the cover */
      S.opened = [true, true, true];
      S.gen.clues.forEach(function (c) { S.found[c.id] = true; });
      giveItem(room().items[0]); giveItem(room().items[1]); giveItem(room().items[2]);
      S.seconds = 167; S.score = 4850; S.paused = true;
      render();
      toast('⚓ All three locks open — the EXIT door swings wide. Escaped!', 60000);
    }
  }

  /* ---------------- boot ---------------- */
  if (window.GC_SELFTEST) window.GC_SELFTEST();
  var startRoom = params.get('room');
  if (SHOT) {
    stageShot(Number(SHOT));
  } else if (startRoom != null) {
    loadRoom(Number(startRoom) || 0);
    var st = params.get('state');
    if (st === 'atlas') openAtlas();
    else if (st === 'journal') openJournal();
    else if (st === 'mid') stageMidProgress(S.roomIdx, 247, 1250, ['lock0', 'item', 'lore']);
    else if (/^lock[0-2]$/.test(st || '')) {
      var slot = Number(st.slice(4));
      for (var i = 0; i < slot; i++) S.opened[i] = true;
      S.found['lock' + slot] = true;
      if (slot === 2) giveItem(room().items[2]);
      render(); openPuzzle(slot);
    }
  } else {
    loadRoom(0);
    setTimeout(function () {
      toast('🗝️ Welcome to The Gilded Cage. Search the glowing hotspots, open Lock I, escape all 24 rooms!', 5200);
    }, 350);
  }
  window.GC_GAME = { state: S, loadRoom: loadRoom, stageShot: stageShot, openAtlas: openAtlas };
})();

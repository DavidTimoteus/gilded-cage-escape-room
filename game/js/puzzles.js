/* THE GILDED CAGE — the 12 lock puzzle interfaces. */
(function (root) {
  'use strict';
  var E = root.GC_ENGINE;
  function el(tag, cls, html) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (html != null) d.innerHTML = html;
    return d;
  }
  function tone(freq) {
    try {
      var ctx = tone.ctx || (tone.ctx = new (window.AudioContext || window.webkitAudioContext)());
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = freq; o.type = 'sine';
      g.gain.setValueAtTime(0.16, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
      o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.6);
    } catch (e) { /* audio is decoration only */ }
  }

  function mount(container, lock, opts) {
    container.innerHTML = '';
    var kind = E.KINDS.filter(function (k) { return k.id === lock.kind; })[0];
    var seq = [], state = {};
    var head = el('div', 'pz-head',
      '<span class="pz-icon">' + kind.icon + '</span><div><h3>Lock ' + E.ROMAN[lock.slot] +
      ' — ' + kind.name + '</h3><p>' + kind.verb + '</p></div>');
    container.appendChild(head);
    if (opts.clueText) {
      container.appendChild(el('div', 'pz-clue', '📓 Journal: ' + opts.clueText));
    } else {
      container.appendChild(el('div', 'pz-clue pz-clue-missing',
        'No clue for this lock yet — search the glowing hotspots in the room.'));
    }
    var body = el('div', 'pz-body');
    container.appendChild(body);
    var msg = el('div', 'pz-msg', '');
    container.appendChild(msg);
    container.appendChild(el('p', 'pz-note',
      'Wrong attempts cost −10 score. Stuck? Close this and press 💡 Hint (3 tiers).'));

    function attempt(input) {
      if (opts.onAttempt(input)) {
        msg.textContent = '✦ The lock clicks open.';
        msg.className = 'pz-msg ok';
      } else {
        msg.textContent = '✕ It resists. The mechanism resets.';
        msg.className = 'pz-msg bad';
        container.classList.remove('shake'); void container.offsetWidth;
        container.classList.add('shake');
        seq = []; renderSeq();
        if (state.reset) state.reset();
      }
    }
    var seqBar = el('div', 'pz-seq');
    function renderSeq() {
      var need = { keypad: 4, colour: 4, symbol: 4, lever: 4, constellation: 5, music: 5 }[lock.kind];
      if (!need) { seqBar.innerHTML = ''; return; }
      var dots = '';
      for (var i = 0; i < need; i++) {
        var v = seq[i], label = '·', style = '';
        if (v != null) {
          if (lock.kind === 'colour') { style = 'background:' + E.COLOURS[v].hex; label = ''; }
          else if (lock.kind === 'symbol') label = E.SYMBOLS[v];
          else if (lock.kind === 'lever') label = E.ROMAN[v];
          else if (lock.kind === 'music') label = E.NOTES[v];
          else if (lock.kind === 'constellation') label = E.STAR_NAMES[v].slice(0, 3);
          else label = v;
        }
        dots += '<span class="pz-dot' + (v != null ? ' filled' : '') + '" style="' + style + '">' + label + '</span>';
      }
      seqBar.innerHTML = dots;
    }
    function pushSeq(v, need) {
      if (seq.length >= need) return;
      seq.push(v); renderSeq();
      if (seq.length === need) setTimeout(function () { attempt(seq.slice()); }, 180);
    }
    function submitBtn(label, getInput) {
      var b = el('button', 'btn btn-gold pz-submit', label || 'Try the lock');
      b.onclick = function () { attempt(getInput()); };
      return b;
    }

    switch (lock.kind) {
      case 'keypad': {
        body.appendChild(seqBar);
        var pad = el('div', 'pz-keypad');
        [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0].forEach(function (n) {
          var b = el('button', 'pz-key', String(n));
          b.onclick = function () {
            if (n === '⌫') { seq.pop(); renderSeq(); }
            else { tone(520 + n * 40); pushSeq(n, 4); }
          };
          pad.appendChild(b);
        });
        body.appendChild(pad);
        break;
      }
      case 'colour': {
        body.appendChild(seqBar);
        var row = el('div', 'pz-colours');
        E.COLOURS.forEach(function (c, i) {
          var b = el('button', 'pz-colour', '<span>' + c.name + '</span>');
          b.style.background = 'radial-gradient(circle at 35% 30%, #ffffff55, transparent 55%), ' + c.hex;
          b.onclick = function () { tone(392 + i * 62); pushSeq(i, 4); };
          row.appendChild(b);
        });
        body.appendChild(row);
        break;
      }
      case 'symbol': {
        body.appendChild(seqBar);
        var grid = el('div', 'pz-symbols');
        E.SYMBOLS.forEach(function (sym, i) {
          var b = el('button', 'pz-symbol', sym + '<small>' + E.SYMBOL_NAMES[i] + '</small>');
          b.onclick = function () { tone(440 + i * 55); pushSeq(i, 4); };
          grid.appendChild(b);
        });
        body.appendChild(grid);
        break;
      }
      case 'lever': {
        body.appendChild(seqBar);
        var levers = el('div', 'pz-levers');
        [0, 1, 2, 3].forEach(function (i) {
          var b = el('button', 'pz-lever', '<span class="lever-track"><span class="lever-knob"></span></span><b>' + E.ROMAN[i] + '</b>');
          b.onclick = function () {
            if (seq.indexOf(i) >= 0) return;
            b.classList.add('pulled'); tone(220 + i * 60); pushSeq(i, 4);
          };
          levers.appendChild(b);
        });
        body.appendChild(levers);
        state.reset = function () {
          levers.querySelectorAll('.pulled').forEach(function (n) { n.classList.remove('pulled'); });
        };
        break;
      }
      case 'dial': {
        state.rings = [0, 1, 2];
        var dial = el('div', 'pz-dial');
        state.rings.forEach(function (_, i) {
          var wrap = el('div', 'pz-ring-wrap');
          var up = el('button', 'pz-step', '▲');
          var face = el('div', 'pz-ring', E.SYMBOLS[state.rings[i]]);
          var down = el('button', 'pz-step', '▼');
          function set(d) {
            state.rings[i] = (state.rings[i] + d + 8) % 8;
            face.textContent = E.SYMBOLS[state.rings[i]]; tone(600 + state.rings[i] * 40);
          }
          up.onclick = function () { set(1); };
          down.onclick = function () { set(-1); };
          face.onclick = function () { set(1); };
          wrap.appendChild(up); wrap.appendChild(face); wrap.appendChild(down);
          dial.appendChild(wrap);
        });
        body.appendChild(dial);
        body.appendChild(el('p', 'pz-note', 'Click a ring (or ▲▼) to turn it through the eight glyphs.'));
        body.appendChild(submitBtn('Turn the key', function () { return state.rings.slice(); }));
        break;
      }
      case 'cipher': case 'mirror': {
        var input = el('input', 'pz-input');
        input.type = 'text'; input.maxLength = 12; input.autocomplete = 'off';
        input.placeholder = lock.kind === 'cipher' ? 'Decoded word…' : 'The true word…';
        input.setAttribute('aria-label', 'Your answer');
        body.appendChild(input);
        body.appendChild(el('p', 'pz-note', lock.kind === 'cipher'
          ? 'Shift each letter back by the amount in your clue.'
          : 'Mirror writing reads backwards — type it forwards.'));
        var sb = submitBtn('Speak the word', function () { return input.value; });
        input.onkeydown = function (ev) { if (ev.key === 'Enter') sb.click(); };
        body.appendChild(sb);
        setTimeout(function () { input.focus(); }, 60);
        break;
      }
      case 'clock': {
        state.h = 12; state.m = 0;
        var face = el('div', 'pz-clock');
        function drawClock() {
          var ha = (state.h % 12) * 30 + state.m * 0.5, ma = state.m * 6, ticks = '';
          for (var i = 0; i < 12; i++) {
            var a = i * Math.PI / 6;
            ticks += '<line x1="' + (90 + Math.cos(a) * 70) + '" y1="' + (90 + Math.sin(a) * 70) +
              '" x2="' + (90 + Math.cos(a) * 80) + '" y2="' + (90 + Math.sin(a) * 80) + '" stroke="#8a6a34" stroke-width="4"/>';
          }
          face.innerHTML = '<svg viewBox="0 0 180 180"><circle cx="90" cy="90" r="84" fill="#f3e9d2" stroke="#c9a227" stroke-width="7"/>' + ticks +
            '<line x1="90" y1="90" x2="' + (90 + Math.sin(ha * Math.PI / 180) * 46) + '" y2="' + (90 - Math.cos(ha * Math.PI / 180) * 46) + '" stroke="#2c2418" stroke-width="9" stroke-linecap="round"/>' +
            '<line x1="90" y1="90" x2="' + (90 + Math.sin(ma * Math.PI / 180) * 66) + '" y2="' + (90 - Math.cos(ma * Math.PI / 180) * 66) + '" stroke="#2c2418" stroke-width="6" stroke-linecap="round"/>' +
            '<circle cx="90" cy="90" r="8" fill="#c9a227"/></svg>' +
            '<div class="pz-clock-read">' + state.h + ':' + (state.m < 10 ? '0' : '') + state.m + '</div>';
        }
        drawClock();
        body.appendChild(face);
        var ctrls = el('div', 'pz-steppers');
        [['Hour', 'h', 1, 12], ['Minute', 'm', 5, 55]].forEach(function (cfg) {
          var wrap = el('div', 'pz-stepper', '<span>' + cfg[0] + '</span>');
          var minus = el('button', 'pz-step', '−'), plus = el('button', 'pz-step', '+');
          minus.onclick = function () {
            state[cfg[1]] -= cfg[2];
            if (cfg[1] === 'h' && state.h < 1) state.h = 12;
            if (cfg[1] === 'm' && state.m < 0) state.m = 55;
            drawClock();
          };
          plus.onclick = function () {
            state[cfg[1]] += cfg[2];
            if (cfg[1] === 'h' && state.h > 12) state.h = 1;
            if (cfg[1] === 'm' && state.m > 55) state.m = 0;
            drawClock();
          };
          wrap.appendChild(minus); wrap.appendChild(plus);
          ctrls.appendChild(wrap);
        });
        body.appendChild(ctrls);
        body.appendChild(submitBtn('Wind the clock', function () { return { h: state.h, m: state.m }; }));
        break;
      }
      case 'weight': {
        var target = lock.solution.reduce(function (a, i) { return a + E.WEIGHTS[i]; }, 0);
        state.sel = [];
        var scale = el('div', 'pz-scale');
        function drawScale() {
          var sum = state.sel.reduce(function (a, i) { return a + E.WEIGHTS[i]; }, 0);
          var tilt = Math.max(-9, Math.min(9, (sum - target) * 0.9));
          scale.innerHTML = '<div class="pz-beam" style="transform:rotate(' + tilt + 'deg)">' +
            '<span class="pz-pan">⚖<b>' + sum + 'kg</b></span><span class="pz-pan">⚖<b>' + target + 'kg</b></span></div>' +
            '<p class="pz-note">Balance exactly <b>' + target + 'kg</b> using <b>three</b> weights.</p>';
        }
        drawScale();
        body.appendChild(scale);
        var wrow = el('div', 'pz-weights');
        E.WEIGHTS.forEach(function (w, i) {
          var b = el('button', 'pz-weight', w + '<small>kg</small>');
          b.style.height = (44 + w * 2.2) + 'px';
          b.onclick = function () {
            var at = state.sel.indexOf(i);
            if (at >= 0) { state.sel.splice(at, 1); b.classList.remove('sel'); }
            else if (state.sel.length < 3) { state.sel.push(i); b.classList.add('sel'); tone(300 + w * 18); }
            drawScale();
          };
          wrow.appendChild(b);
        });
        body.appendChild(wrow);
        state.reset = function () {
          state.sel = [];
          wrow.querySelectorAll('.sel').forEach(function (n) { n.classList.remove('sel'); });
          drawScale();
        };
        body.appendChild(submitBtn('Release the beam', function () { return state.sel.slice(); }));
        break;
      }
      case 'constellation': {
        body.appendChild(seqBar);
        var sky = el('div', 'pz-sky');
        var pos = [[12, 22], [30, 64], [44, 18], [58, 52], [70, 24], [84, 62], [22, 84], [52, 86], [88, 16]];
        var svg = el('div', 'pz-sky-lines');
        sky.appendChild(svg);
        function drawLines() {
          var pts = seq.map(function (i) { return (pos[i][0] * 4.6) + ',' + (pos[i][1] * 2.3); }).join(' ');
          svg.innerHTML = '<svg viewBox="0 0 460 230" preserveAspectRatio="none">' +
            (seq.length > 1 ? '<polyline points="' + pts + '" fill="none" stroke="#ffe9a8" stroke-width="2.6"/>' : '') + '</svg>';
        }
        E.STAR_NAMES.forEach(function (name, i) {
          var b = el('button', 'pz-star', '✦<small>' + name + '</small>');
          b.style.left = pos[i][0] + '%'; b.style.top = pos[i][1] + '%';
          b.onclick = function () {
            if (seq.indexOf(i) >= 0) return;
            b.classList.add('lit'); tone(660 + i * 70); pushSeq(i, 5); drawLines();
          };
          sky.appendChild(b);
        });
        body.appendChild(sky);
        state.reset = function () {
          sky.querySelectorAll('.lit').forEach(function (n) { n.classList.remove('lit'); });
          drawLines();
        };
        break;
      }
      case 'music': {
        body.appendChild(seqBar);
        var keys = el('div', 'pz-keys');
        var freqs = [261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3];
        E.NOTES.forEach(function (note, i) {
          var b = el('button', 'pz-piano-key', '<span>' + note + '</span>');
          b.onclick = function () {
            tone(freqs[i]);
            b.classList.add('hit'); setTimeout(function () { b.classList.remove('hit'); }, 220);
            pushSeq(i, 5);
          };
          keys.appendChild(b);
        });
        body.appendChild(keys);
        break;
      }
      case 'valve': {
        state.vals = [0, 0, 0];
        var valves = el('div', 'pz-valves');
        state.vals.forEach(function (_, i) {
          var wrap = el('div', 'pz-valve');
          var gauge = el('div', 'pz-gauge');
          var wheel = el('button', 'pz-wheel', '✛');
          var read = el('div', 'pz-valve-read', '0');
          function draw() {
            var pct = state.vals[i] * 10;
            gauge.innerHTML = '<div class="pz-gauge-fill" style="height:' + pct + '%"></div>';
            read.textContent = state.vals[i];
            wheel.style.transform = 'rotate(' + (state.vals[i] * 36) + 'deg)';
          }
          wheel.onclick = function () {
            state.vals[i] = (state.vals[i] + 1) % 11; tone(340 + state.vals[i] * 36); draw();
          };
          wheel.title = 'Click to turn valve ' + (i + 1);
          wrap.appendChild(gauge); wrap.appendChild(wheel); wrap.appendChild(read);
          wrap.appendChild(el('small', '', 'Valve ' + E.ROMAN[i]));
          valves.appendChild(wrap); draw();
        });
        body.appendChild(valves);
        body.appendChild(el('p', 'pz-note', 'Click a wheel to raise pressure (0–10, wraps around).'));
        body.appendChild(submitBtn('Open the valves', function () { return state.vals.slice(); }));
        break;
      }
    }
    renderSeq();
    var close = el('button', 'pz-close', '✕');
    close.title = 'Close (Esc)';
    close.onclick = opts.onClose;
    container.appendChild(close);
  }

  root.GC_PUZZLES = { mount: mount };
})(window);

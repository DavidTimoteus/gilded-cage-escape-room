/* THE GILDED CAGE — illustrated SVG room scenes.
   One generator, 24 themes: shared clockwork-hotel architecture (panelled
   walls, arched vista window, chained door, lamps, rug) + dense theme props. */
(function (root) {
  'use strict';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function props(theme, p) {
    var A = p[2], B = p[3], G = p[5], s = '';
    function stars(n, x0, y0, w, h, seed) {
      var out = '', v = seed;
      for (var i = 0; i < n; i++) {
        v = (v * 9301 + 49297) % 233280;
        var x = x0 + (v / 233280) * w; v = (v * 9301 + 49297) % 233280;
        var y = y0 + (v / 233280) * h, r = 1 + (i % 3) * 0.7;
        out += '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + r + '" fill="' + G + '" opacity="' + (0.35 + (i % 5) * 0.13) + '"/>';
      }
      return out;
    }
    function books(x, y, n, hgt) {
      var cols = [A, B, '#8a4b3a', '#3a6b8a', '#6b8a3a', '#8a3a6b', '#c9a227'], out = '', cx = x;
      for (var i = 0; i < n; i++) {
        var w = 9 + (i * 7) % 8, h = hgt - (i * 11) % 22;
        out += '<rect x="' + cx + '" y="' + (y + hgt - h) + '" width="' + w + '" height="' + h + '" rx="2" fill="' + cols[i % cols.length] + '" opacity="0.92"/><rect x="' + cx + '" y="' + (y + hgt - h + 6) + '" width="' + w + '" height="3" fill="#000" opacity="0.25"/>';
        cx += w + 2;
      }
      return out;
    }
    function plant(x, y, sc, col) {
      var out = '<path d="M' + (x - 16 * sc) + ' ' + y + ' h' + (32 * sc) + ' l' + (-6 * sc) + ' ' + (30 * sc) + ' h' + (-20 * sc) + ' z" fill="#7a4632"/>';
      for (var i = -2; i <= 2; i++) {
        out += '<path d="M' + x + ' ' + y + ' Q ' + (x + i * 22 * sc) + ' ' + (y - 52 * sc) + ' ' + (x + i * 30 * sc) + ' ' + (y - (78 - Math.abs(i) * 14) * sc) + '" stroke="' + col + '" stroke-width="' + (5 * sc) + '" fill="none" stroke-linecap="round"/>' +
          '<ellipse cx="' + (x + i * 30 * sc) + '" cy="' + (y - (82 - Math.abs(i) * 14) * sc) + '" rx="' + (11 * sc) + '" ry="' + (6 * sc) + '" fill="' + col + '" transform="rotate(' + (i * 24) + ' ' + (x + i * 30 * sc) + ' ' + (y - (82 - Math.abs(i) * 14) * sc) + ')"/>';
      }
      return out;
    }
    function flask(x, y, sc, col) {
      return '<path d="M' + (x - 5 * sc) + ' ' + (y - 44 * sc) + ' h' + (10 * sc) + ' v' + (16 * sc) + ' l' + (16 * sc) + ' ' + (28 * sc) + ' a' + (4 * sc) + ' ' + (4 * sc) + ' 0 0 1 ' + (-4 * sc) + ' ' + (6 * sc) + ' h' + (-34 * sc) + ' a' + (4 * sc) + ' ' + (4 * sc) + ' 0 0 1 ' + (-4 * sc) + ' ' + (-6 * sc) + ' l' + (16 * sc) + ' ' + (-28 * sc) + ' z" fill="#ffffff" opacity="0.16" stroke="' + G + '" stroke-width="1.6"/>' +
        '<path d="M' + (x - 15 * sc) + ' ' + (y - 12 * sc) + ' h' + (30 * sc) + ' l' + (6 * sc) + ' ' + (12 * sc) + ' a' + (4 * sc) + ' ' + (4 * sc) + ' 0 0 1 ' + (-4 * sc) + ' ' + (6 * sc) + ' h' + (-34 * sc) + ' a' + (4 * sc) + ' ' + (4 * sc) + ' 0 0 1 ' + (-4 * sc) + ' ' + (-6 * sc) + ' z" fill="' + col + '" opacity="0.85"/>' +
        '<circle cx="' + (x - 6 * sc) + '" cy="' + (y - 16 * sc) + '" r="' + (3 * sc) + '" fill="#fff" opacity="0.7"/><circle cx="' + (x + 5 * sc) + '" cy="' + (y - 22 * sc) + '" r="' + (2.2 * sc) + '" fill="#fff" opacity="0.6"/>';
    }
    function gear(cx, cy, r, col, teeth) {
      var out = '';
      for (var i = 0; i < teeth; i++) {
        var a = (i / teeth) * Math.PI * 2;
        out += '<rect x="' + (cx - r * 0.14) + '" y="' + (cy - r * 1.18) + '" width="' + (r * 0.28) + '" height="' + (r * 0.36) + '" rx="2" fill="' + col + '" transform="rotate(' + (a * 180 / Math.PI) + ' ' + cx + ' ' + cy + ')"/>';
      }
      out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + col + '"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.62) + '" fill="#000" opacity="0.28"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.24) + '" fill="' + G + '"/>';
      return out;
    }
    function fish(x, y, sc, col, flip) {
      var d = flip ? -1 : 1;
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + (d * sc) + ' ' + sc + ')"><path d="M-26 0 Q0 -16 30 0 Q0 16 -26 0 Z" fill="' + col + '"/><path d="M-24 0 L-40 -13 L-40 13 Z" fill="' + col + '" opacity="0.8"/><circle cx="18" cy="-3" r="3.4" fill="#0a1420"/><path d="M2 -11 Q8 0 2 11" stroke="#000" stroke-width="2.4" fill="none" opacity="0.3"/></g>';
    }
    function barrel(x, y, sc) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><path d="M-30 -52 Q-40 0 -30 52 L30 52 Q40 0 30 -52 Z" fill="#6b4429"/><path d="M-34 -30 H34 M-37 0 H37 M-34 30 H34" stroke="#3a2415" stroke-width="6" fill="none"/><path d="M-12 -52 V52 M12 -52 V52" stroke="#000" stroke-width="2" opacity="0.25"/></g>';
    }
    function bottle(x, y, sc, col) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><path d="M-4 -52 h8 v16 q12 8 12 24 v30 a6 6 0 0 1 -6 6 h-20 a6 6 0 0 1 -6 -6 v-30 q0 -16 12 -24 z" fill="' + col + '" opacity="0.9"/><rect x="-11" y="-6" width="22" height="18" rx="2" fill="#f3e5c3"/><rect x="-4" y="-58" width="8" height="7" fill="#c9a227"/></g>';
    }
    function mask(x, y, sc, col) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><path d="M0 -44 Q34 -40 32 -4 Q30 34 0 48 Q-30 34 -32 -4 Q-34 -40 0 -44 Z" fill="' + col + '"/><ellipse cx="-13" cy="-8" rx="8" ry="5" fill="#14101f"/><ellipse cx="13" cy="-8" rx="8" ry="5" fill="#14101f"/><path d="M-12 24 Q0 32 12 24" stroke="#14101f" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M-30 -30 Q0 -48 30 -30" stroke="' + G + '" stroke-width="4" fill="none"/></g>';
    }
    function lantern(x, y, sc, col) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><line x1="0" y1="-70" x2="0" y2="-34" stroke="#000" stroke-width="2.4" opacity="0.5"/><ellipse cx="0" cy="0" rx="30" ry="36" fill="' + col + '" opacity="0.92"/><path d="M-30 0 H30 M-24 -22 Q0 -12 24 -22 M-24 22 Q0 12 24 22" stroke="#000" stroke-width="2" fill="none" opacity="0.22"/><rect x="-10" y="-42" width="20" height="8" rx="2" fill="#3a2a18"/><rect x="-10" y="34" width="20" height="8" rx="2" fill="#3a2a18"/><circle cx="0" cy="0" r="11" fill="' + G + '" opacity="0.95"/></g>';
    }

    switch (theme) {
      case 'observatory':
        s += stars(120, 60, 40, 800, 340, 12345);
        /* dome ribs + constellation route + hanging orrery */
        s += '<path d="M110 452 Q130 90 480 44 Q830 90 850 452" fill="none" stroke="' + A + '" stroke-width="5" opacity="0.5"/>';
        s += '<path d="M250 452 Q300 130 480 96 Q660 130 710 452" fill="none" stroke="' + A + '" stroke-width="3.4" opacity="0.35"/>';
        s += '<polyline points="170,150 250,110 330,150 420,104 505,146" fill="none" stroke="' + B + '" stroke-width="2.6" opacity="0.85"/>';
        [[170, 150], [250, 110], [330, 150], [420, 104], [505, 146]].forEach(function (pt) {
          s += '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="6" fill="' + G + '"/><circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="13" fill="' + G + '" opacity="0.22"/>';
        });
        s += '<line x1="600" y1="34" x2="600" y2="118" stroke="' + A + '" stroke-width="4"/>';
        s += '<circle cx="600" cy="140" r="24" fill="' + A + '"/><ellipse cx="600" cy="140" rx="62" ry="17" fill="none" stroke="' + B + '" stroke-width="3.4"/>';
        s += '<circle cx="545" cy="128" r="10" fill="' + B + '"/><circle cx="656" cy="154" r="8" fill="#ff9db0"/>';
        /* chart desk foreground */
        s += '<rect x="330" y="500" width="230" height="14" rx="5" fill="#4a3220"/><path d="M352 514 L340 578 M538 514 L550 578" stroke="#4a3220" stroke-width="11"/>';
        s += '<rect x="356" y="462" width="128" height="40" rx="4" fill="#e9d9ae" transform="rotate(-3 420 482)"/>';
        s += '<circle cx="398" cy="480" r="14" fill="none" stroke="#8a6a34" stroke-width="3"/><path d="M420 470 L462 492 M428 492 L456 468" stroke="#8a6a34" stroke-width="2.6"/>';
        s += flask(522, 500, 0.72, B);
        s += '<circle cx="800" cy="105" r="34" fill="' + G + '"/><circle cx="786" cy="96" r="30" fill="' + p[0] + '" opacity="0.88"/>';
        s += '<g transform="rotate(-24 300 380)"><rect x="205" y="356" width="220" height="42" rx="20" fill="#8a5a2b"/><rect x="205" y="356" width="220" height="42" rx="20" fill="none" stroke="' + A + '" stroke-width="4"/><rect x="392" y="348" width="46" height="58" rx="10" fill="' + A + '"/><circle cx="438" cy="377" r="20" fill="' + B + '" opacity="0.85"/></g>';
        s += '<path d="M300 400 L250 540 M300 400 L356 540 M300 400 L302 540" stroke="#5a3d1e" stroke-width="11" stroke-linecap="round"/>';
        s += '<circle cx="600" cy="330" r="52" fill="none" stroke="' + A + '" stroke-width="4"/><circle cx="600" cy="330" r="52" fill="' + B + '" opacity="0.14"/><ellipse cx="600" cy="330" rx="52" ry="17" fill="none" stroke="' + B + '" stroke-width="3"/><ellipse cx="600" cy="330" rx="17" ry="52" fill="none" stroke="' + B + '" stroke-width="3"/><path d="M600 382 L566 500 M600 382 L636 500" stroke="#5a3d1e" stroke-width="9" stroke-linecap="round"/>';
        s += books(96, 452, 9, 74) + '<rect x="88" y="526" width="150" height="9" fill="#4a3220"/>';
        break;
      case 'glasshouse':
        s += '<path d="M60 470 V190 Q480 30 900 190 V470" fill="none" stroke="' + B + '" stroke-width="5" opacity="0.55"/>';
        for (var gi = 0; gi < 7; gi++) s += '<path d="M' + (140 + gi * 115) + ' 470 V' + (150 - Math.sin(gi / 6 * Math.PI) * 55) + '" stroke="' + B + '" stroke-width="3" opacity="0.4"/>';
        s += plant(150, 470, 1.5, '#3ecf8e') + plant(300, 500, 1.1, '#2e9e6b') + plant(640, 480, 1.35, '#57d977') + plant(790, 505, 1.0, '#3ecf8e');
        s += '<circle cx="480" cy="150" r="40" fill="' + G + '" opacity="0.9"/>' + stars(26, 120, 60, 720, 200, 777);
        for (var fi = 0; fi < 9; fi++) s += '<circle cx="' + (180 + fi * 78) + '" cy="' + (420 + (fi % 3) * 34) + '" r="9" fill="' + (fi % 2 ? B : A) + '"/><circle cx="' + (180 + fi * 78) + '" cy="' + (420 + (fi % 3) * 34) + '" r="3.6" fill="#fff3c4"/>';
        break;
      case 'submarine':
        for (var pi = 0; pi < 3; pi++) {
          var px = 190 + pi * 270;
          s += '<circle cx="' + px + '" cy="215" r="82" fill="#0a2f45" stroke="' + A + '" stroke-width="13"/>';
          s += fish(px - 18, 200, 0.95, B, pi % 2) + fish(px + 26, 248, 0.6, '#ffb7d5', !(pi % 2));
          s += '<circle cx="' + (px - 44) + '" cy="252" r="5" fill="#c8f4ff" opacity="0.8"/><circle cx="' + (px - 34) + '" cy="226" r="3.4" fill="#c8f4ff" opacity="0.7"/>';
        }
        s += '<path d="M0 96 H960 M0 128 H960" stroke="#7a5a34" stroke-width="17"/><path d="M0 96 H960" stroke="' + A + '" stroke-width="4" stroke-dasharray="26 30"/>';
        s += '<circle cx="480" cy="430" r="46" fill="none" stroke="' + A + '" stroke-width="10"/>';
        for (var vi = 0; vi < 6; vi++) { var va = vi * Math.PI / 3; s += '<line x1="480" y1="430" x2="' + (480 + Math.cos(va) * 46) + '" y2="' + (430 + Math.sin(va) * 46) + '" stroke="' + A + '" stroke-width="8"/>'; }
        s += '<circle cx="480" cy="430" r="13" fill="' + A + '"/>';
        s += '<rect x="110" y="392" width="190" height="92" rx="12" fill="#0e4258" stroke="' + B + '" stroke-width="3"/>';
        for (var gi2 = 0; gi2 < 3; gi2++) s += '<circle cx="' + (152 + gi2 * 62) + '" cy="430" r="24" fill="#eaf6f2"/><path d="M' + (152 + gi2 * 62) + ' 430 L' + (152 + gi2 * 62 + 15) + ' ' + (430 - 13 - gi2 * 3) + '" stroke="#c0392b" stroke-width="3.4"/>';
        /* rivets, vertical pipes, periscope, bunk + crates */
        for (var rv = 0; rv < 12; rv++) s += '<circle cx="' + (86 + rv * 66) + '" cy="368" r="5" fill="' + A + '" opacity="0.8"/><circle cx="' + (86 + rv * 66) + '" cy="152" r="5" fill="' + A + '" opacity="0.55"/>';
        s += '<path d="M668 128 V470 M700 128 V470" stroke="#7a5a34" stroke-width="15"/><path d="M668 128 V470" stroke="' + A + '" stroke-width="4" stroke-dasharray="22 30"/>';
        s += '<path d="M596 470 V250 h52" stroke="#9ab8bc" stroke-width="19" fill="none"/><rect x="636" y="232" width="34" height="30" rx="7" fill="' + A + '"/><circle cx="653" cy="247" r="9" fill="' + B + '"/>';
        s += '<rect x="330" y="500" width="220" height="20" rx="9" fill="#14506b"/><rect x="330" y="468" width="86" height="34" rx="12" fill="#e8e2d4"/><path d="M416 500 q70 -20 134 0 v20 H416 Z" fill="' + A + '" opacity="0.85"/>';
        s += '<rect x="96" y="512" width="72" height="56" rx="6" fill="#5a4632"/><path d="M96 512 L168 568 M168 512 L96 568" stroke="#3a2c1c" stroke-width="6"/>';
        for (var bb2 = 0; bb2 < 10; bb2++) s += '<circle cx="' + (150 + bb2 * 58) + '" cy="' + (330 - (bb2 % 3) * 26) + '" r="' + (3 + bb2 % 4) + '" fill="#c8f4ff" opacity="0.55"/>';
        break;
      case 'alchemist':
        s += '<rect x="80" y="300" width="560" height="14" fill="#4a3220"/>' + flask(150, 300, 1.15, B) + flask(240, 300, 0.9, A) + flask(330, 300, 1.3, '#ff8fa3') + flask(440, 300, 0.95, '#ffd166') + flask(540, 300, 1.1, B);
        s += '<circle cx="770" cy="210" r="86" fill="none" stroke="' + A + '" stroke-width="3.4"/><path d="M770 124 L844 252 H696 Z" fill="none" stroke="' + B + '" stroke-width="3"/><circle cx="770" cy="210" r="34" fill="none" stroke="' + G + '" stroke-width="3"/>' + stars(34, 650, 90, 240, 240, 4242);
        s += '<path d="M250 520 a90 58 0 0 0 180 0 z" fill="#2c2c34"/><ellipse cx="340" cy="520" rx="90" ry="17" fill="' + B + '"/><path d="M310 500 Q330 448 318 420 M356 502 Q376 452 362 424" stroke="#fff" stroke-width="6" fill="none" opacity="0.35" stroke-linecap="round"/>';
        s += books(680, 440, 8, 84) + '<rect x="672" y="524" width="140" height="9" fill="#4a3220"/>';
        break;
      case 'train':
        for (var wi = 0; wi < 3; wi++) {
          var wx = 150 + wi * 300;
          s += '<rect x="' + (wx - 105) + '" y="120" width="210" height="215" rx="92" fill="#10243e" stroke="' + A + '" stroke-width="9"/>';
          s += stars(20, wx - 86, 140, 172, 120, 900 + wi * 37);
          s += '<path d="M' + (wx - 105) + ' 292 Q' + (wx - 30) + ' 246 ' + wx + ' 284 T' + (wx + 105) + ' 276 V335 H' + (wx - 105) + ' Z" fill="#1d3a2a"/>';
          s += '<circle cx="' + (wx + 52) + '" cy="176" r="21" fill="' + G + '"/>';
        }
        s += '<rect x="70" y="420" width="330" height="96" rx="20" fill="#6e2233"/><rect x="70" y="392" width="330" height="52" rx="20" fill="#84283d"/>';
        for (var bi = 0; bi < 5; bi++) s += '<circle cx="' + (118 + bi * 62) + '" cy="420" r="6" fill="' + A + '"/>';
        s += '<rect x="560" y="420" width="330" height="96" rx="20" fill="#6e2233"/><rect x="560" y="392" width="330" height="52" rx="20" fill="#84283d"/>';
        s += '<rect x="432" y="452" width="96" height="10" fill="#4a3220"/><path d="M452 462 L442 536 M508 462 L518 536" stroke="#4a3220" stroke-width="8"/>' + bottle(480, 452, 0.8, '#2e6b4f');
        break;
      case 'lighthouse':
        s += stars(80, 40, 30, 880, 260, 31337);
        s += '<path d="M640 470 L716 150 H784 L860 470 Z" fill="#e8e2d4"/><path d="M668 356 L832 356 L820 290 H680 Z M692 232 L808 232 L796 168 H704 Z" fill="#c0392b"/>';
        s += '<rect x="706" y="104" width="88" height="52" rx="8" fill="#2c2c34"/><circle cx="750" cy="130" r="21" fill="' + G + '"/><path d="M706 130 L180 60 L180 210 Z" fill="' + G + '" opacity="0.20"/><path d="M794 130 L940 84 L940 186 Z" fill="' + G + '" opacity="0.14"/>';
        s += '<path d="M0 486 Q120 452 240 486 T480 486 T720 486 T960 486 V600 H0 Z" fill="#0d3a5e"/><path d="M0 516 Q120 488 240 516 T480 516 T720 516 T960 516" stroke="' + B + '" stroke-width="5" fill="none" opacity="0.65"/>';
        s += '<path d="M120 470 l26 -66 14 40 20 -26 16 52 z" fill="#22344a"/>';
        s += '<circle cx="250" cy="400" r="44" fill="none" stroke="' + A + '" stroke-width="11"/><circle cx="250" cy="400" r="44" fill="none" stroke="#e8e2d4" stroke-width="11" stroke-dasharray="34 35"/>';
        break;
      case 'vault':
        s += '<circle cx="430" cy="300" r="196" fill="#3d382a" stroke="' + A + '" stroke-width="12"/><circle cx="430" cy="300" r="158" fill="#2c281e" stroke="#6b5f3a" stroke-width="6"/>';
        for (var li = 0; li < 12; li++) { var la = li * Math.PI / 6; s += '<circle cx="' + (430 + Math.cos(la) * 176) + '" cy="' + (300 + Math.sin(la) * 176) + '" r="11" fill="' + A + '"/>'; }
        s += '<circle cx="430" cy="300" r="62" fill="none" stroke="' + A + '" stroke-width="13"/>';
        for (var si = 0; si < 5; si++) { var sa = si * Math.PI * 2 / 5; s += '<line x1="430" y1="300" x2="' + (430 + Math.cos(sa) * 62) + '" y2="' + (300 + Math.sin(sa) * 62) + '" stroke="' + A + '" stroke-width="10"/>'; }
        s += '<circle cx="430" cy="300" r="17" fill="' + G + '"/>';
        for (var gb = 0; gb < 4; gb++) for (var gj = 0; gj < 4 - gb; gj++) {
          s += '<path d="M' + (96 + gj * 66 + gb * 33) + ' ' + (528 - gb * 34) + ' l12 -26 h44 l12 26 z" fill="' + (gb % 2 ? '#e8b34b' : '#f2c94c') + '" stroke="#9a7a1e" stroke-width="2"/>';
        }
        s += '<rect x="700" y="180" width="190" height="300" rx="8" fill="#241f16" stroke="#6b5f3a" stroke-width="4"/>';
        for (var dr = 0; dr < 5; dr++) s += '<rect x="716" y="' + (198 + dr * 56) + '" width="158" height="42" rx="5" fill="#332c1e" stroke="#6b5f3a" stroke-width="2"/><circle cx="795" cy="' + (219 + dr * 56) + '" r="7" fill="' + A + '"/>';
        break;
      case 'theatre':
        s += '<path d="M0 0 H250 Q190 240 226 470 L0 520 Z" fill="#7a1226"/><path d="M960 0 H710 Q770 240 734 470 L960 520 Z" fill="#7a1226"/>';
        s += '<path d="M0 0 H960 V64 Q720 118 480 74 Q240 118 0 64 Z" fill="#8f1830"/><path d="M0 64 Q240 118 480 74 Q720 118 960 64" stroke="' + A + '" stroke-width="6" fill="none"/>';
        for (var ci = 0; ci < 6; ci++) s += '<path d="M' + (36 + ci * 34) + ' 0 Q' + (66 + ci * 30) + ' 260 ' + (52 + ci * 32) + ' 500" stroke="#5c0d1e" stroke-width="13" fill="none" opacity="0.8"/><path d="M' + (924 - ci * 34) + ' 0 Q' + (894 - ci * 30) + ' 260 ' + (908 - ci * 32) + ' 500" stroke="#5c0d1e" stroke-width="13" fill="none" opacity="0.8"/>';
        s += mask(410, 280, 1.25, '#f3e5c3') + mask(555, 292, 1.05, A);
        s += '<ellipse cx="480" cy="528" rx="280" ry="40" fill="' + G + '" opacity="0.16"/>';
        for (var fl = 0; fl < 7; fl++) s += '<circle cx="' + (270 + fl * 70) + '" cy="540" r="10" fill="' + G + '"/><circle cx="' + (270 + fl * 70) + '" cy="540" r="19" fill="' + G + '" opacity="0.22"/>';
        break;
      case 'clocktower':
        s += gear(210, 210, 92, '#8a6a34', 12) + gear(392, 140, 58, A, 10) + gear(700, 190, 78, '#6b5326', 12) + gear(822, 330, 46, A, 9);
        s += '<circle cx="520" cy="300" r="128" fill="#f3e9d2" stroke="' + A + '" stroke-width="13"/>';
        for (var ti = 0; ti < 12; ti++) { var ta = ti * Math.PI / 6; s += '<line x1="' + (520 + Math.cos(ta) * 104) + '" y1="' + (300 + Math.sin(ta) * 104) + '" x2="' + (520 + Math.cos(ta) * 118) + '" y2="' + (300 + Math.sin(ta) * 118) + '" stroke="#3a3226" stroke-width="5"/>'; }
        s += '<line x1="520" y1="300" x2="520" y2="216" stroke="#2c2418" stroke-width="10" stroke-linecap="round"/><line x1="520" y1="300" x2="592" y2="336" stroke="#2c2418" stroke-width="8" stroke-linecap="round"/><circle cx="520" cy="300" r="13" fill="' + A + '"/>';
        s += '<line x1="520" y1="428" x2="520" y2="512" stroke="' + A + '" stroke-width="6"/><circle cx="520" cy="532" r="27" fill="' + A + '"/>';
        s += '<path d="M120 540 V430 M120 430 q44 26 0 54 M196 540 V430 M196 430 q-44 26 0 54" stroke="#5a4632" stroke-width="9" fill="none"/>';
        break;
      case 'grotto':
        function crystal(x, y, h, w, col, lean) {
          return '<path d="M' + (x - w) + ' ' + y + ' L' + (x + lean - w * 0.45) + ' ' + (y - h * 0.72) + ' L' + (x + lean) + ' ' + (y - h) + ' L' + (x + lean + w * 0.45) + ' ' + (y - h * 0.72) + ' L' + (x + w) + ' ' + y + ' Z" fill="' + col + '" opacity="0.88"/><path d="M' + (x + lean) + ' ' + (y - h) + ' V' + y + '" stroke="#fff" stroke-width="2.4" opacity="0.55"/>';
        }
        s += crystal(170, 540, 330, 52, B, -26) + crystal(268, 540, 240, 40, A, 16) + crystal(700, 540, 300, 48, A, 24) + crystal(800, 540, 210, 36, B, -14) + crystal(480, 545, 170, 34, '#c792ff', 6);
        s += crystal(360, 90, 120, 26, A, 10) + crystal(610, 80, 140, 30, B, -8);
        s += stars(70, 60, 40, 840, 380, 2468);
        s += '<ellipse cx="480" cy="548" rx="330" ry="30" fill="' + B + '" opacity="0.20"/>';
        break;
      case 'library':
        for (var sh = 0; sh < 3; sh++) {
          s += '<rect x="70" y="' + (128 + sh * 128) + '" width="520" height="12" fill="#4a3220"/>' + books(82, 52 + sh * 128, 24, 76);
        }
        s += '<path d="M700 540 V210 a90 90 0 0 1 180 0 V540 Z" fill="#0a3442" stroke="' + A + '" stroke-width="8"/>' + fish(772, 300, 1.0, B, 0) + fish(820, 392, 0.7, '#ffb7d5', 1) + fish(742, 452, 0.55, A, 0);
        s += '<path d="M150 540 L330 300 M330 300 h44" stroke="#6b4a2e" stroke-width="10" fill="none"/>';
        for (var ru = 0; ru < 6; ru++) s += '<line x1="' + (176 + ru * 26) + '" y1="' + (502 - ru * 35) + '" x2="' + (216 + ru * 26) + '" y2="' + (502 - ru * 35) + '" stroke="#6b4a2e" stroke-width="7"/>';
        break;
      case 'aviary':
        s += '<path d="M60 500 V210 Q480 40 900 210 V500" fill="none" stroke="' + A + '" stroke-width="5" opacity="0.6"/>';
        for (var ai = 0; ai < 11; ai++) s += '<path d="M' + (110 + ai * 74) + ' 500 V' + (196 - Math.sin(ai / 10 * Math.PI) * 66) + '" stroke="' + A + '" stroke-width="2.6" opacity="0.42"/>';
        function bird(x, y, sc, col) {
          return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><ellipse cx="0" cy="0" rx="30" ry="21" fill="' + col + '"/><circle cx="27" cy="-15" r="14" fill="' + col + '"/><path d="M40 -15 l17 5 -17 7 z" fill="#f2a93b"/><circle cx="31" cy="-18" r="3" fill="#14101f"/><path d="M-26 4 L-58 22 L-30 24 Z" fill="' + col + '" opacity="0.75"/><path d="M-8 -8 Q14 -22 24 2 Q4 12 -8 -8" fill="#000" opacity="0.18"/></g>';
        }
        s += '<path d="M90 330 Q480 280 870 336" stroke="#5a4632" stroke-width="8" fill="none"/>';
        s += bird(240, 302, 1.05, '#e6455a') + bird(430, 292, 0.9, '#2bb3c0') + bird(620, 300, 1.1, '#f2a93b') + bird(770, 318, 0.8, '#9b6de0');
        s += plant(140, 510, 1.25, '#3ecf8e') + plant(820, 510, 1.25, '#2e9e6b');
        s += '<circle cx="480" cy="140" r="34" fill="' + G + '" opacity="0.85"/>';
        break;
      case 'patisserie':
        s += '<rect x="90" y="330" width="560" height="16" fill="#6b4a2e"/><rect x="90" y="470" width="560" height="16" fill="#6b4a2e"/>';
        function cake(x, y, sc, col) {
          return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><rect x="-46" y="-34" width="92" height="34" rx="7" fill="' + col + '"/><rect x="-34" y="-60" width="68" height="28" rx="7" fill="#fff0e0"/><path d="M-46 -34 q12 14 23 0 q12 14 23 0 q12 14 23 0 q12 14 23 0" stroke="#fff" stroke-width="7" fill="none"/><circle cx="0" cy="-70" r="9" fill="#c0392b"/><path d="M0 -78 q8 -12 16 -13" stroke="#2e6b4f" stroke-width="3.4" fill="none"/></g>';
        }
        s += cake(190, 330, 1.05, B) + cake(370, 330, 0.9, '#8a5a3a') + cake(540, 330, 1.1, A) + cake(260, 470, 0.95, '#a8d8a8') + cake(450, 470, 1.0, B);
        s += '<circle cx="790" cy="250" r="92" fill="#fff0e0" opacity="0.14" stroke="' + A + '" stroke-width="5"/>' + cake(790, 330, 1.35, B);
        for (var pi2 = 0; pi2 < 8; pi2++) s += '<circle cx="' + (130 + pi2 * 96) + '" cy="' + (120 + (pi2 % 2) * 34) + '" r="13" fill="' + (pi2 % 2 ? A : B) + '"/><path d="M' + (130 + pi2 * 96) + ' ' + (133 + (pi2 % 2) * 34) + ' v26" stroke="' + G + '" stroke-width="2.4"/>';
        break;
      case 'signal':
        s += '<rect x="90" y="240" width="500" height="270" rx="20" fill="#20342a" stroke="' + A + '" stroke-width="5"/>';
        s += '<circle cx="250" cy="360" r="86" fill="#101c16" stroke="' + B + '" stroke-width="6"/><circle cx="250" cy="360" r="30" fill="' + A + '"/><path d="M250 360 L306 306" stroke="' + G + '" stroke-width="6"/>';
        for (var di = 0; di < 10; di++) { var da = di * Math.PI / 5; s += '<circle cx="' + (250 + Math.cos(da) * 68) + '" cy="' + (360 + Math.sin(da) * 68) + '" r="5" fill="' + G + '"/>'; }
        s += '<rect x="390" y="292" width="160" height="64" rx="9" fill="#0d1a12" stroke="' + A + '" stroke-width="3"/><path d="M402 324 h18 l8 -16 12 32 10 -22 h86" stroke="' + A + '" stroke-width="4" fill="none"/>';
        for (var kn = 0; kn < 3; kn++) s += '<circle cx="' + (418 + kn * 58) + '" cy="432" r="21" fill="#31473a" stroke="' + B + '" stroke-width="4"/><line x1="' + (418 + kn * 58) + '" y1="432" x2="' + (418 + kn * 58 + 13) + '" y2="418" stroke="' + G + '" stroke-width="4"/>';
        s += '<path d="M700 510 L790 150 M790 150 L880 510 M728 408 H852 M752 300 H828" stroke="#8a9a8f" stroke-width="8" fill="none"/>';
        for (var wv = 0; wv < 3; wv++) s += '<path d="M' + (748 - wv * 34) + ' ' + (118 - wv * 8) + ' a' + (52 + wv * 34) + ' ' + (52 + wv * 34) + ' 0 0 1 ' + (84 + wv * 68) + ' 0" stroke="' + A + '" stroke-width="5" fill="none" opacity="' + (0.9 - wv * 0.25) + '"/>';
        s += '<circle cx="790" cy="142" r="9" fill="#ff6b6b"/>';
        break;
      case 'toyshop':
        s += '<rect x="80" y="300" width="560" height="14" fill="#5a3d1e"/><rect x="80" y="452" width="560" height="14" fill="#5a3d1e"/>';
        function teddy(x, y, sc, col) {
          return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><circle cx="-24" cy="-52" r="15" fill="' + col + '"/><circle cx="24" cy="-52" r="15" fill="' + col + '"/><circle cx="0" cy="-36" r="27" fill="' + col + '"/><ellipse cx="0" cy="16" rx="31" ry="36" fill="' + col + '"/><ellipse cx="0" cy="20" rx="18" ry="23" fill="#f3e5c3"/><circle cx="-10" cy="-42" r="4" fill="#241608"/><circle cx="10" cy="-42" r="4" fill="#241608"/><ellipse cx="0" cy="-28" rx="9" ry="6.4" fill="#f3e5c3"/></g>';
        }
        s += teddy(180, 238, 1.05, '#a8713f') + teddy(560, 392, 0.95, '#c98a5a');
        s += '<rect x="300" y="224" width="66" height="66" rx="8" fill="#e6455a"/><text x="333" y="272" font-size="44" text-anchor="middle" fill="#fff" font-family="Georgia,serif">A</text>';
        s += '<rect x="380" y="224" width="66" height="66" rx="8" fill="#2bb3c0"/><text x="413" y="272" font-size="44" text-anchor="middle" fill="#fff" font-family="Georgia,serif">B</text>';
        s += '<circle cx="300" cy="404" r="40" fill="#e6455a"/><path d="M262 386 Q300 410 338 386 M262 424 Q300 448 338 424" stroke="#fff" stroke-width="7" fill="none"/>';
        s += '<path d="M720 470 l60 -120 60 120 z" fill="#3ecf8e"/><circle cx="780" cy="330" r="17" fill="#f2c94c"/><path d="M690 470 h180" stroke="#5a3d1e" stroke-width="9"/>';
        s += gear(790, 190, 44, A, 9) + gear(690, 150, 30, B, 8);
        break;
      case 'cellar':
        for (var rw = 0; rw < 2; rw++) {
          s += '<rect x="70" y="' + (250 + rw * 150) + '" width="540" height="14" fill="#4a2c1a"/>';
          for (var bt = 0; bt < 7; bt++) s += bottle(120 + bt * 76, 250 + rw * 150, 0.95, ['#2e4a2e', '#4a1a2e', '#2e3a5e'][bt % 3]);
        }
        s += barrel(730, 452, 1.25) + barrel(848, 470, 1.0) + barrel(792, 330, 0.9);
        s += '<path d="M120 120 a60 44 0 0 1 120 0 M360 110 a60 44 0 0 1 120 0 M600 120 a60 44 0 0 1 120 0" stroke="' + B + '" stroke-width="5" fill="none" opacity="0.7"/>';
        s += '<ellipse cx="430" cy="545" rx="300" ry="26" fill="' + A + '" opacity="0.14"/>';
        break;
      case 'masks':
        s += mask(200, 240, 1.5, '#f3e5c3') + mask(420, 190, 1.2, A) + mask(620, 250, 1.45, B) + mask(810, 180, 1.05, '#e6455a') + mask(310, 430, 1.1, '#2bb3c0') + mask(540, 450, 1.3, '#f3e5c3') + mask(770, 440, 1.15, A);
        s += stars(46, 60, 40, 840, 460, 1357);
        for (var sw = 0; sw < 4; sw++) s += '<path d="M' + (60 + sw * 240) + ' 96 Q' + (180 + sw * 240) + ' 150 ' + (300 + sw * 240) + ' 96" stroke="' + B + '" stroke-width="4" fill="none" opacity="0.8"/>';
        break;
      case 'baths':
        for (var co = 0; co < 4; co++) {
          var cx2 = 140 + co * 230;
          s += '<rect x="' + (cx2 - 30) + '" y="120" width="60" height="330" fill="#d8e6e8" opacity="0.92"/><rect x="' + (cx2 - 40) + '" y="100" width="80" height="24" rx="5" fill="#eef6f7"/><rect x="' + (cx2 - 40) + '" y="448" width="80" height="24" rx="5" fill="#eef6f7"/>';
          s += '<path d="M' + (cx2 - 14) + ' 130 V440 M' + (cx2 + 14) + ' 130 V440" stroke="#9ab8bc" stroke-width="5"/>';
        }
        s += '<path d="M60 520 Q480 462 900 520 V600 H60 Z" fill="#0d5e73"/><path d="M60 540 Q240 508 420 540 T780 540" stroke="' + B + '" stroke-width="5" fill="none" opacity="0.8"/>';
        for (var stm = 0; stm < 7; stm++) s += '<path d="M' + (170 + stm * 105) + ' 500 q-16 -44 4 -76 q18 -30 2 -62" stroke="#fff" stroke-width="9" fill="none" opacity="0.30" stroke-linecap="round"/>';
        s += '<circle cx="480" cy="210" r="56" fill="none" stroke="' + B + '" stroke-width="6"/><path d="M448 210 q16 -22 32 0 q16 22 32 0" stroke="' + B + '" stroke-width="5" fill="none"/>';
        break;
      case 'maps':
        s += '<rect x="90" y="110" width="500" height="330" rx="10" fill="#e9d9ae"/><path d="M120 380 Q220 260 300 320 T520 210" stroke="#8a6a34" stroke-width="4" stroke-dasharray="12 10" fill="none"/>';
        s += '<circle cx="180" cy="210" r="52" fill="#a8c8a8"/><circle cx="430" cy="350" r="64" fill="#a8c8a8"/><path d="M150 190 q30 -26 62 0 M400 330 q32 -28 64 0" stroke="#5a7a5a" stroke-width="6" fill="none"/>';
        s += '<path d="M500 170 l26 26 M526 170 l-26 26" stroke="#c0392b" stroke-width="8" stroke-linecap="round"/>';
        s += '<circle cx="730" cy="300" r="112" fill="#7ab3d9"/><path d="M660 240 q50 -34 96 -6 q-20 40 -70 34 q-40 -6 -26 -28 M690 360 q44 -20 84 8 q-26 34 -66 24 q-34 -10 -18 -32" fill="#7ab87a"/><ellipse cx="730" cy="300" rx="112" ry="36" fill="none" stroke="#4a7a9e" stroke-width="3"/><ellipse cx="730" cy="300" rx="36" ry="112" fill="none" stroke="#4a7a9e" stroke-width="3"/>';
        s += '<path d="M730 412 L680 530 M730 412 L786 530" stroke="#5a3d1e" stroke-width="11" stroke-linecap="round"/>';
        s += '<circle cx="220" cy="500" r="40" fill="#f3e5c3" stroke="' + A + '" stroke-width="6"/><path d="M220 468 L232 500 L220 532 L208 500 Z" fill="#c0392b"/><path d="M188 500 H252" stroke="#8a6a34" stroke-width="4"/>';
        break;
      case 'aquarium':
        s += '<path d="M40 560 V240 Q480 30 920 240 V560" fill="#0a2f5e" opacity="0.75"/>';
        s += '<path d="M40 560 V240 Q480 30 920 240 V560" fill="none" stroke="' + B + '" stroke-width="6" opacity="0.7"/>';
        for (var aq = 0; aq < 6; aq++) s += '<path d="M' + (150 + aq * 132) + ' 560 V' + (210 - Math.sin(aq / 5 * Math.PI) * 62) + '" stroke="' + B + '" stroke-width="3.4" opacity="0.5"/>';
        s += fish(260, 230, 1.5, '#8aa8c8', 0) + fish(640, 180, 1.15, '#ffb454', 1) + fish(480, 320, 0.9, B, 0) + fish(760, 330, 0.8, '#ff9db0', 1) + fish(180, 380, 0.7, A, 0);
        s += '<path d="M120 560 q10 -90 -14 -140 M150 560 q-6 -70 16 -116 M810 560 q12 -84 -12 -132" stroke="#3ecf8e" stroke-width="11" fill="none" stroke-linecap="round"/>';
        s += '<path d="M330 560 q6 -52 -22 -76 M356 560 q16 -44 40 -58 M600 560 q-4 -48 -30 -70" stroke="#ff8fa3" stroke-width="13" fill="none" stroke-linecap="round"/>';
        for (var bb = 0; bb < 14; bb++) s += '<circle cx="' + (140 + bb * 56) + '" cy="' + (470 - (bb % 4) * 62) + '" r="' + (3 + bb % 4) + '" fill="#c8f4ff" opacity="0.75"/>';
        break;
      case 'candy':
        function lolly(x, y, sc, col) {
          return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')"><line x1="0" y1="30" x2="0" y2="130" stroke="#fff" stroke-width="9"/><circle cx="0" cy="0" r="44" fill="' + col + '"/><path d="M0 0 m-34 0 a34 34 0 0 1 34 -34 a26 26 0 0 1 26 26 a18 18 0 0 1 -18 18 a11 11 0 0 1 -11 -11" stroke="#fff" stroke-width="8" fill="none"/></g>';
        }
        s += lolly(190, 260, 1.25, '#e6455a') + lolly(430, 210, 1.0, '#2bb3c0') + lolly(660, 270, 1.35, '#9b6de0') + lolly(830, 200, 0.85, '#f2a93b');
        for (var cn = 0; cn < 6; cn++) {
          var cnx = 130 + cn * 140;
          s += '<path d="M' + cnx + ' 540 v-120 a26 26 0 0 1 52 0" stroke="' + (cn % 2 ? '#fff' : '#e6455a') + '" stroke-width="21" fill="none"/><path d="M' + cnx + ' 540 v-120 a26 26 0 0 1 52 0" stroke="' + (cn % 2 ? '#e6455a' : '#fff') + '" stroke-width="21" stroke-dasharray="20 24" fill="none"/>';
        }
        s += stars(36, 60, 40, 840, 300, 8642);
        break;
      case 'teahouse':
        s += '<rect x="90" y="110" width="360" height="380" fill="#e9e2cc"/><path d="M90 110 H450 M90 236 H450 M90 362 H450 M210 110 V490 M330 110 V490" stroke="#5a4632" stroke-width="8"/>';
        s += '<circle cx="270" cy="300" r="58" fill="' + B + '" opacity="0.75"/><path d="M170 430 Q270 372 380 428" stroke="#3a5a2e" stroke-width="10" fill="none"/>';
        s += lantern(580, 230, 1.15, '#ffb7a8') + lantern(770, 190, 0.95, '#ffe29a');
        s += '<ellipse cx="640" cy="512" rx="210" ry="26" fill="#4a3220"/><rect x="500" y="470" width="280" height="20" rx="8" fill="#6b4a2e"/>';
        s += '<path d="M600 470 a44 34 0 0 1 88 0 z" fill="#2c2c34"/><path d="M688 448 q36 -8 40 14" stroke="#2c2c34" stroke-width="9" fill="none"/><path d="M626 428 q-8 -26 4 -42 M656 428 q-8 -26 4 -42" stroke="#fff" stroke-width="6" fill="none" opacity="0.5" stroke-linecap="round"/>';
        s += '<path d="M820 540 q-6 -120 26 -190 M846 420 q44 -34 74 -30 M838 470 q-46 -20 -70 -8" stroke="#2e4a22" stroke-width="10" fill="none" stroke-linecap="round"/>';
        break;
      case 'circus':
        s += '<path d="M480 40 L60 540 H900 Z" fill="#7a2233" opacity="0.55"/>';
        for (var cs = 0; cs < 7; cs++) s += '<path d="M480 40 L' + (60 + cs * 140) + ' 540" stroke="' + (cs % 2 ? G : '#c0392b') + '" stroke-width="26" opacity="0.5"/>';
        s += '<path d="M480 40 v-30 M480 10 l64 14 -64 16" stroke="' + B + '" stroke-width="6" fill="' + B + '"/>';
        s += '<circle cx="480" cy="300" r="72" fill="none" stroke="' + G + '" stroke-width="9"/><circle cx="300" cy="210" r="40" fill="none" stroke="' + B + '" stroke-width="7"/><circle cx="670" cy="210" r="40" fill="none" stroke="' + B + '" stroke-width="7"/>';
        s += '<path d="M300 170 V60 M670 170 V60 M480 228 V92" stroke="#d8cfc0" stroke-width="4"/>';
        s += '<ellipse cx="480" cy="536" rx="330" ry="36" fill="' + B + '" opacity="0.85"/><ellipse cx="480" cy="536" rx="240" ry="25" fill="#e9d9ae"/>';
        for (var bl = 0; bl < 11; bl++) s += '<circle cx="' + (90 + bl * 78) + '" cy="' + (120 + Math.sin(bl / 10 * Math.PI) * 46) + '" r="9" fill="' + [B, G, '#5fe3d0'][bl % 3] + '"/>';
        break;
      case 'suite':
        s += '<path d="M480 30 v70" stroke="' + A + '" stroke-width="6"/>';
        s += '<ellipse cx="480" cy="150" rx="150" ry="34" fill="none" stroke="' + A + '" stroke-width="7"/><ellipse cx="480" cy="196" rx="96" ry="24" fill="none" stroke="' + A + '" stroke-width="6"/>';
        for (var ch = 0; ch < 9; ch++) { var chx = 340 + ch * 35, chy = 150 + Math.sin(ch / 8 * Math.PI) * 26; s += '<line x1="' + chx + '" y1="' + chy + '" x2="' + chx + '" y2="' + (chy - 26) + '" stroke="' + A + '" stroke-width="4"/><circle cx="' + chx + '" cy="' + (chy - 34) + '" r="8" fill="' + G + '"/><circle cx="' + chx + '" cy="' + (chy - 34) + '" r="16" fill="' + G + '" opacity="0.25"/>'; }
        s += '<path d="M330 470 q0 -120 60 -150 q90 -44 180 0 q60 30 60 150 z" fill="#6e2233"/><path d="M330 470 q150 -44 300 0 v44 H330 z" fill="#84283d"/>';
        for (var tu = 0; tu < 5; tu++) s += '<circle cx="' + (396 + tu * 42) + '" cy="' + (392 - Math.sin(tu / 4 * Math.PI) * 30) + '" r="6" fill="' + A + '"/>';
        s += '<path d="M480 250 l-16 -44 30 22 18 -40 16 40 30 -22 -14 44 z" fill="' + A + '" stroke="#9a7a1e" stroke-width="3"/>';
        s += plant(150, 500, 1.2, '#8a9a4a') + plant(815, 500, 1.2, '#8a9a4a');
        s += stars(40, 60, 40, 840, 360, 1111);
        break;
      default:
        s += stars(50, 60, 40, 840, 340, 999);
    }
    return s;
  }

  function render(room, opened) {
    var p = room.pal, uid = room.theme;
    var s = '';
    s += '<svg viewBox="0 0 960 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(room.name) + '">';
    s += '<defs>' +
      '<linearGradient id="wall-' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p[0] + '"/><stop offset="1" stop-color="' + p[1] + '"/></linearGradient>' +
      '<linearGradient id="floor-' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p[4] + '"/><stop offset="1" stop-color="#0a0810"/></linearGradient>' +
      '<radialGradient id="glow-' + uid + '" cx="0.5" cy="0.38" r="0.75"><stop offset="0" stop-color="' + p[5] + '" stop-opacity="0.20"/><stop offset="0.65" stop-color="' + p[5] + '" stop-opacity="0.04"/><stop offset="1" stop-color="#000" stop-opacity="0.42"/></radialGradient>' +
      '<radialGradient id="vig-' + uid + '" cx="0.5" cy="0.42" r="0.78"><stop offset="0.52" stop-color="#000" stop-opacity="0"/><stop offset="0.82" stop-color="#000" stop-opacity="0.34"/><stop offset="1" stop-color="#000" stop-opacity="0.66"/></radialGradient>' +
      '<linearGradient id="cone-' + uid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p[5] + '" stop-opacity="0.20"/><stop offset="1" stop-color="' + p[5] + '" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="brass-' + uid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2d98c"/><stop offset="0.55" stop-color="' + p[2] + '"/><stop offset="1" stop-color="#8a6a24"/></linearGradient>' +
      '<pattern id="damask-' + uid + '" width="56" height="56" patternUnits="userSpaceOnUse"><path d="M28 6 L50 28 L28 50 L6 28 Z" fill="none" stroke="#ffffff" stroke-opacity="0.055" stroke-width="2"/><circle cx="28" cy="28" r="3" fill="#ffffff" fill-opacity="0.05"/><circle cx="0" cy="0" r="2.4" fill="#000000" fill-opacity="0.18"/><circle cx="56" cy="56" r="2.4" fill="#000000" fill-opacity="0.18"/></pattern>' +
      '</defs>';
    s += '<rect width="960" height="600" fill="url(#wall-' + uid + ')"/>';
    s += '<rect x="0" y="30" width="960" height="426" fill="url(#damask-' + uid + ')"/>';
    /* cornice + grand arched vista window behind the props */
    s += '<rect x="0" y="0" width="960" height="30" fill="#000" opacity="0.32"/>';
    s += '<rect x="0" y="30" width="960" height="5" fill="' + p[2] + '" opacity="0.55"/>';
    s += '<path d="M238 452 V196 Q238 62 408 62 Q578 62 578 196 V452 Z" fill="#ffffff" opacity="0.055"/>';
    s += '<path d="M238 452 V196 Q238 62 408 62 Q578 62 578 196 V452" fill="none" stroke="' + p[2] + '" stroke-opacity="0.5" stroke-width="6"/>';
    s += '<path d="M408 62 V452 M238 250 H578 M282 130 Q408 196 534 130" stroke="' + p[2] + '" stroke-opacity="0.28" stroke-width="4" fill="none"/>';
    /* wall panelling + wainscot */
    for (var i = 0; i < 6; i++) {
      s += '<rect x="' + (28 + i * 156) + '" y="54" width="128" height="392" rx="10" fill="none" stroke="#ffffff" stroke-opacity="0.07" stroke-width="3"/>';
    }
    s += '<rect x="0" y="398" width="960" height="58" fill="#000" opacity="0.20"/>';
    s += '<rect x="0" y="398" width="960" height="4" fill="' + p[2] + '" opacity="0.4"/>';
    s += '<rect x="0" y="446" width="960" height="10" fill="#000" opacity="0.35"/>';
    /* framed mini-painting, left wall (behind theme props) */
    s += '<g opacity="0.9"><rect x="82" y="322" width="70" height="88" rx="6" fill="#171126" stroke="' + p[2] + '" stroke-width="5"/>' +
      '<circle cx="117" cy="354" r="16" fill="' + p[3] + '" opacity="0.85"/><path d="M90 402 Q112 372 128 392 Q140 376 146 402 Z" fill="' + p[2] + '" opacity="0.7"/></g>';
    /* floor + rug */
    s += '<path d="M0 456 H960 V600 H0 Z" fill="url(#floor-' + uid + ')"/>';
    for (var f = 0; f < 9; f++) s += '<path d="M' + (f * 120 - 60) + ' 600 L' + (380 + f * 26) + ' 456" stroke="#000" stroke-opacity="0.3" stroke-width="3"/>';
    s += '<path d="M210 600 L330 486 H640 L770 600 Z" fill="' + p[2] + '" opacity="0.20"/>';
    s += '<path d="M252 600 L356 502 H618 L724 600 Z" fill="none" stroke="' + p[2] + '" stroke-opacity="0.55" stroke-width="4"/>';
    /* floor plank seams + sheen pooling toward the door */
    [484, 514, 548, 584].forEach(function (fy) {
      s += '<path d="M0 ' + fy + ' H960" stroke="#000" stroke-opacity="0.28" stroke-width="3"/>';
    });
    s += '<path d="M560 600 L700 470 H880 L960 600 Z" fill="' + p[5] + '" opacity="0.07"/>';
    /* contact shadows grounding the main props */
    [[185, 550, 155], [478, 558, 195], [655, 550, 118]].forEach(function (sh) {
      s += '<ellipse cx="' + sh[0] + '" cy="' + sh[1] + '" rx="' + sh[2] + '" ry="17" fill="#000" opacity="0.52"/>';
      s += '<ellipse cx="' + sh[0] + '" cy="' + (sh[1] - 4) + '" rx="' + (sh[2] * 0.62) + '" ry="10" fill="#000" opacity="0.46"/>';
    });
    /* theme props */
    s += props(room.theme, p);
    /* dramatic sconce light cones over the props */
    [112, 618].forEach(function (x) {
      s += '<path d="M' + (x - 14) + ' 166 L' + (x + 14) + ' 166 L' + (x + 104) + ' 478 L' + (x - 104) + ' 478 Z" fill="url(#cone-' + uid + ')"/>';
    });
    /* foreground furniture silhouettes for depth */
    s += '<ellipse cx="180" cy="582" rx="112" ry="12" fill="#000" opacity="0.45"/>';
    s += '<g opacity="0.92"><rect x="96" y="508" width="168" height="13" rx="5" fill="#2c1e12"/>' +
      '<path d="M116 521 L104 578 M244 521 L256 578" stroke="#2c1e12" stroke-width="11" stroke-linecap="round"/></g>';

    /* deterministic per-theme clue dressing: glyph trio + worn key + dial notch */
    var h = 0;
    for (var hi = 0; hi < uid.length; hi++) h = (h * 31 + uid.charCodeAt(hi)) % 9973;
    var GLYPH = ['★', '☾', '◆', '▲', '●', '■', '✦', '✚'];
    var trio = [GLYPH[h % 8], GLYPH[(h >> 3) % 8], GLYPH[(h >> 6) % 8]];
    var worn = String((h % 9) + 1), notch = h % 360;
    /* room-specific engraved code: every room's plate reads differently */
    var code = String(10 + (h % 89));
    var nOpen = opened ? opened.filter(Boolean).length : 0;

    /* hidden clue, readable in-frame: engraved brass plate + pinned note,
       red string tying note -> plate -> keypad (the chain, told visually) */
    s += '<rect x="544" y="186" width="152" height="86" rx="9" fill="#000" opacity="0.45"/>';
    s += '<g><rect x="536" y="178" width="152" height="86" rx="9" fill="url(#brass-' + uid + ')" stroke="#5a4310" stroke-width="3"/>';
    s += '<rect x="545" y="187" width="134" height="68" rx="6" fill="none" stroke="#5a4310" stroke-opacity="0.55" stroke-width="2"/>';
    [[548, 190], [676, 190], [548, 252], [676, 252]].forEach(function (sc) {
      s += '<circle cx="' + sc[0] + '" cy="' + sc[1] + '" r="4.4" fill="#5a4310"/><path d="M' + (sc[0] - 3) + ' ' + sc[1] + ' h6" stroke="#f2d98c" stroke-width="1.6"/>';
    });
    s += '<text x="612" y="222" font-size="37" font-weight="bold" letter-spacing="5" text-anchor="middle" fill="#3a2a08" font-family="Georgia,serif">' + code + '</text>';
    s += '<text x="612" y="250" font-size="21" letter-spacing="9" text-anchor="middle" fill="#3a2a08" font-family="Georgia,serif">' + trio.join('') + '</text>';
    s += '<path d="M560 232 l26 -7 M640 206 l24 6" stroke="#fff8dc" stroke-opacity="0.65" stroke-width="2.2" stroke-linecap="round"/></g>';
    s += '<g transform="rotate(-7 612 302)"><rect x="566" y="272" width="104" height="76" rx="3" fill="#000" opacity="0.4"/>' +
      '<rect x="560" y="266" width="104" height="76" rx="3" fill="#f3e5c3"/>' +
      '<text x="574" y="292" font-size="19" font-weight="bold" letter-spacing="3" fill="#5a4632" font-family="Georgia,serif">' + code + ' ' + trio[1] + '</text>' +
      '<text x="574" y="316" font-size="16" letter-spacing="2" fill="#8a6a3a" font-family="Georgia,serif">' + trio.join(' ') + ' →</text>' +
      '<circle cx="640" cy="322" r="13" fill="none" stroke="#c0392b" stroke-width="3.2"/>' +
      '<text x="640" y="329" font-size="17" font-weight="bold" text-anchor="middle" fill="#c0392b" font-family="Georgia,serif">' + trio[0] + '</text></g>';
    s += '<circle cx="612" cy="270" r="6" fill="#c0392b"/><circle cx="610" cy="268" r="2" fill="#ffb3a8"/>';
    s += '<path d="M612 270 L676 190 L740 232" fill="none" stroke="#c0392b" stroke-width="2.6" opacity="0.9"/>';
    s += '<circle cx="676" cy="190" r="4.6" fill="#c0392b"/><circle cx="740" cy="232" r="4.6" fill="#c0392b"/>';

    /* EXIT door as the lock panel, inside the slice-crop safe area:
       3 locks + readable numeric keypad + glyph dial, all in one frame */
    s += '<ellipse cx="798" cy="492" rx="118" ry="14" fill="#000" opacity="0.55"/>';
    /* door set into the wall: stone architrave, hinges, threshold step */
    s += '<path d="M688 496 V150 Q688 84 796 84 Q904 84 904 150 V496" fill="none" stroke="#000" stroke-opacity="0.5" stroke-width="26"/>';
    s += '<path d="M688 496 V150 Q688 84 796 84 Q904 84 904 150 V496" fill="none" stroke="' + p[2] + '" stroke-opacity="0.35" stroke-width="4"/>';
    s += '<rect x="678" y="490" width="236" height="14" rx="4" fill="#17110c"/><rect x="678" y="490" width="236" height="4" fill="' + p[2] + '" opacity="0.5"/>';
    s += '<g><rect x="712" y="112" width="192" height="384" rx="56" fill="#000" opacity="0.45"/>';
    s += '<rect x="700" y="100" width="192" height="384" rx="56" fill="#241a12" stroke="' + p[2] + '" stroke-width="6"/>';
    /* wood planks + hinges + handle: a door, not a dashboard card */
    [748, 796, 844].forEach(function (px) {
      s += '<path d="M' + px + ' 108 V478" stroke="#000" stroke-opacity="0.35" stroke-width="3"/>';
    });
    [170, 300, 430].forEach(function (hy) {
      s += '<rect x="694" y="' + hy + '" width="26" height="16" rx="3" fill="' + p[2] + '"/><circle cx="707" cy="' + (hy + 8) + '" r="4" fill="#241a08"/>';
    });
    s += '<circle cx="872" cy="300" r="13" fill="none" stroke="' + p[2] + '" stroke-width="5"/><circle cx="872" cy="282" r="6" fill="' + p[2] + '"/>';
    if (nOpen === 3) {
      /* all locks open: warm light spills from the cracked-open door */
      s += '<path d="M700 130 L646 170 V470 L700 484 Z" fill="' + p[5] + '" opacity="0.55"/>';
      s += '<path d="M700 130 L700 484" stroke="#fff3c4" stroke-width="7" opacity="0.9"/>';
    }
    s += '<rect x="714" y="114" width="164" height="356" rx="46" fill="none" stroke="#ffffff" stroke-opacity="0.14" stroke-width="3"/>';
    s += '<circle cx="796" cy="132" r="7" fill="' + (nOpen === 3 ? '#3ecf8e' : '#ff5a4e') + '"/><circle cx="796" cy="132" r="14" fill="' + (nOpen === 3 ? '#3ecf8e' : '#ff5a4e') + '" opacity="0.25"/>';
    s += '<text x="796" y="166" font-size="20" font-weight="bold" letter-spacing="7" text-anchor="middle" fill="' + p[2] + '" font-family="Georgia,serif">EXIT</text>';
    for (var lk = 0; lk < 3; lk++) {
      var lx = 748 + lk * 48, open = opened && opened[lk];
      s += '<circle cx="' + lx + '" cy="196" r="20" fill="' + (open ? '#2e7d4f' : '#17110c') + '" stroke="' + p[2] + '" stroke-width="3.6"/>';
      s += open
        ? '<path d="M' + (lx - 9) + ' 196 l7 7 l13 -15" stroke="#b8ffd0" stroke-width="5" fill="none" stroke-linecap="round"/>'
        : '<rect x="' + (lx - 9) + '" y="195" width="18" height="14" rx="3" fill="' + p[2] + '"/><path d="M' + (lx - 6) + ' 195 v-5 a6 6 0 0 1 12 0 v5" stroke="' + p[2] + '" stroke-width="4" fill="none"/><circle cx="' + lx + '" cy="202" r="2.8" fill="#17110c"/>';
      if (lk < 2) s += '<path d="M' + (lx + 20) + ' 196 h8" stroke="' + p[2] + '" stroke-width="4" stroke-dasharray="4 3" opacity="0.85"/>';
    }
    /* numeric keypad: screen dots track opened locks, one key worn bright */
    s += '<rect x="726" y="228" width="140" height="140" rx="12" fill="#14100c" stroke="' + p[2] + '" stroke-opacity="0.75" stroke-width="3"/>';
    s += '<rect x="738" y="237" width="116" height="24" rx="5" fill="#0d2018" stroke="#2e7d4f" stroke-opacity="0.6" stroke-width="1.6"/>';
    for (var dt = 0; dt < 4; dt++) {
      s += '<circle cx="' + (766 + dt * 20) + '" cy="249" r="5" fill="' + (dt < nOpen ? '#3ecf8e' : '#2e5a44') + '"/>';
    }
    var KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
    for (var ki = 0; ki < 12; ki++) {
      var kx = 738 + (ki % 3) * 42, ky = 268 + Math.floor(ki / 3) * 25, hot = KEYS[ki] === worn;
      s += '<rect x="' + kx + '" y="' + ky + '" width="36" height="21" rx="5" fill="' + (hot ? p[2] : '#2c241a') + '" stroke="#000" stroke-opacity="0.5"/>';
      s += '<text x="' + (kx + 18) + '" y="' + (ky + 16) + '" font-size="15" font-weight="bold" text-anchor="middle" fill="' + (hot ? '#241a08' : '#f3e5c3') + '" font-family="Georgia,serif">' + KEYS[ki] + '</text>';
    }
    /* glyph dial under the keypad, notch set per theme */
    s += '<circle cx="796" cy="424" r="46" fill="#17110c" stroke="' + p[2] + '" stroke-opacity="0.55" stroke-width="2.4"/>';
    for (var gi = 0; gi < 8; gi++) {
      var ga = gi * Math.PI / 4 - Math.PI / 2;
      s += '<text x="' + (796 + Math.cos(ga) * 37).toFixed(1) + '" y="' + (428 + Math.sin(ga) * 37).toFixed(1) + '" font-size="12" text-anchor="middle" fill="' + (GLYPH[gi] === trio[0] ? p[5] : p[2]) + '" font-family="Georgia,serif">' + GLYPH[gi] + '</text>';
    }
    s += '<circle cx="796" cy="424" r="27" fill="#2c241a" stroke="' + p[2] + '" stroke-width="3.4"/>';
    s += '<g transform="rotate(' + notch + ' 796 424)"><path d="M796 402 l6 13 h-12 z" fill="' + p[5] + '"/><rect x="793" y="414" width="6" height="20" rx="3" fill="' + p[2] + '"/></g>';
    s += '<circle cx="796" cy="424" r="7" fill="' + p[2] + '"/>';
    s += '<path d="M796 377 l-6 -8 h12 z" fill="#ff5a4e"/>';
    s += '</g>';
    /* sconce lamps (right one lights the clue plate) */
    [112, 618].forEach(function (x) {
      s += '<circle cx="' + x + '" cy="150" r="46" fill="' + p[5] + '" opacity="0.20"/><path d="M' + (x - 20) + ' 168 L' + (x - 11) + ' 128 H' + (x + 11) + ' L' + (x + 20) + ' 168 Z" fill="' + p[5] + '"/><rect x="' + (x - 3) + '" y="168" width="6" height="10" fill="#3a2c1a"/>';
    });
    /* foreground corner silhouettes + unease vignette */
    s += '<path d="M0 600 V470 Q60 540 150 600 Z" fill="#000" opacity="0.42"/>';
    s += '<path d="M960 600 V440 Q900 530 820 600 Z" fill="#000" opacity="0.42"/>';
    s += '<rect width="960" height="600" fill="url(#glow-' + uid + ')"/>';
    s += '<rect width="960" height="600" fill="url(#vig-' + uid + ')"/>';
    s += '</svg>';
    return s;
  }

  root.GC_SCENE = { render: render };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.GC_SCENE;
})(typeof window !== 'undefined' ? window : globalThis);

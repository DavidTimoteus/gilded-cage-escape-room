/* Node self-test: node js/selftest.js  (also runs in-browser via console) */
(function () {
  'use strict';
  var engine = typeof require !== 'undefined' ? require('./engine.js')
    : (typeof window !== 'undefined' ? window.GC_ENGINE : null);
  function run() {
    var seeds = [undefined, 'daily-2026-12-21', 'remix-42', 'remix-777'];
    var allOk = true;
    seeds.forEach(function (seed) {
      var r = engine.selfTest(seed);
      console.log('[self-test] seed=' + (seed || 'gilded-cage-v1') +
        ' rooms=' + r.rooms + ' locks=' + r.locks + ' clues=' + r.clues +
        ' kinds=' + Object.keys(r.kinds).length +
        ' per-kind=' + Object.values(r.kinds).join('/') +
        ' failures=' + r.failures.length + ' => ' + (r.ok ? 'PASS' : 'FAIL'));
      r.failures.forEach(function (f) { console.log('  FAIL: ' + f); });
      if (!r.ok) allOk = false;
    });
    /* wrong answers must be rejected */
    var gen = engine.generateRoom(0);
    var wrong = engine.checkLock(gen.locks[0], [9, 9, 9, 9]) &&
      JSON.stringify(gen.locks[0].solution) !== '[9,9,9,9]';
    console.log('[self-test] wrong-answer rejection: ' + (wrong ? 'FAIL' : 'PASS'));
    if (wrong) allOk = false;
    console.log('[self-test] OVERALL ' + (allOk ? 'PASS — all 24 rooms solver-proven' : 'FAIL'));
    return allOk;
  }
  if (typeof module !== 'undefined' && module.exports && require.main === module) {
    process.exit(run() ? 0 : 1);
  }
  if (typeof window !== 'undefined') window.GC_SELFTEST = run;
})();

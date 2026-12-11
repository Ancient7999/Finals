/* Simple pendulum guided tasks (../guided-tasks.js), following the lab manual method */
(function () {
  var D = window.GuidedHook, G = window.GuidedTasks;
  if (!D || !G) return;
  var st = D.st, sw = D.sw, num = G.num, val = G.val, near = G.near;
  function rowFor(L) { return D.rows.find(function (r) { return +r.L === L && String(r.T10).trim() !== ''; }); }
  function release() { D.grabBob(); st.drag = null; st.th = -8 * Math.PI / 180; D.releaseBob(); }
  async function time10() { st.speed = 12; await G.until(function () { return sw.frozen && sw.count === 10; }, 15000); st.speed = 1; }
  function rec() { document.getElementById('sw-record').click(); }
  function len(L) {
    return {
      title: 'Repeat with L = ' + L + ' cm', el: '#rig',
      text: 'Set the length to ' + L + ' cm, pull the bob aside to a small angle, release it, let it count 10 oscillations and press Record.',
      tip: 'Use the ' + L + ' cm preset or the knob. Keep the angle under 10°; with Auto-count 10 on, the release starts the timer.',
      done: function () { return !!rowFor(L); },
      solve: async function () { if (!sw.auto) D.setAuto(true); D.setL(L, true); release(); await time10(); rec(); }
    };
  }
  G.register({
    view: 'practical', replace: '#tut-start', reset: function () { D.clearAll(); D.setL(50, true); },
    tasks: [
      { title: 'Turn on Auto-count 10', el: '#sw-auto',
        text: 'Switch on Auto-count 10 so the stopwatch starts at release and stops after 10 oscillations.',
        tip: 'The toggle sits next to the stopwatch. You can also time by hand with Start and Stop.',
        done: function () { return !!sw.auto; },
        solve: function () { D.setAuto(true); } },
      { title: 'Set L = 20 cm', el: '#rig',
        text: 'Set the pendulum length to 20 cm, from the point of suspension to the centre of the bob.',
        tip: 'Drag the brass L marker, turn the knob or click the 20 cm preset.',
        done: function () { return st.L === 20; },
        solve: function () { D.setL(20, true); } },
      { title: 'Pull aside and release', el: '#rig',
        text: 'Drag the bob a small angle to one side (under 10°) and let go.',
        tip: 'The green arc marks the small-angle zone. Larger angles make the period run long.',
        done: function () { return st.swinging && Math.abs(st.th) < 11 * Math.PI / 180 && (sw.running || sw.frozen); },
        solve: function () { if (!sw.auto) D.setAuto(true); release(); } },
      { title: 'Time 10 oscillations', el: '#sw-panel',
        text: 'Let the pendulum swing until the counter reaches 10 and the stopwatch freezes.',
        tip: 'Do not touch the bob while it counts: that stops the timer.',
        done: function () { return sw.frozen && sw.count === 10; },
        solve: async function () { if (!st.swinging) release(); await time10(); } },
      { title: 'Record T₁₀ for 20 cm', el: '#sw-record',
        text: 'Press Record to put L and T₁₀ in the table. The table works out T = T₁₀ ÷ 10 and T².',
        tip: 'Record only works with exactly 10 oscillations on the counter.',
        done: function () { return !!rowFor(20); },
        solve: rec },
      len(40), len(60), len(80),
      { title: 'Pick two points for the slope', el: '#p-graph',
        text: 'On the graph of T² against L, click two points far apart (or switch to the line and drag its handles).',
        tip: 'Points far apart give the most reliable slope.',
        done: function () { return !!D.currentPair(); },
        solve: function () { var r = D.rows, i = r.indexOf(rowFor(20)), j = r.indexOf(rowFor(80)); if (i < 0 || j < 0) throw new Error('record the readings first'); D.pick(i, j); } },
      { title: 'Slope', el: '#cr-s',
        text: 'Work out S = ΔT² ÷ ΔL from your two points, in s²/cm.',
        tip: 'T² is on the y-axis, so S = (Y₂ − Y₁) / (X₂ − X₁).',
        done: function () { var R = D.refSlope(); return !!R && near(val('#in-s'), R.S, .04); },
        solve: function () { G.type('#in-s', num(D.refSlope().S, 5)); } },
      { title: 'Acceleration due to gravity', el: '#cr-g',
        text: 'Work out g = 4π² ÷ S in cm/s².',
        tip: '4π² = 4 × π × π ≈ 39.478.',
        done: function () { return near(val('#in-g'), 39.478 / val('#in-s'), .025); },
        solve: function () { G.type('#in-g', num(39.478 / val('#in-s'), 2)); } },
      { title: 'Check the calculation', el: '#btn-check',
        text: 'Press Check to compare your answers with the graph.',
        tip: 'The message under Check explains anything that needs another look.',
        done: function () { return /\bok\b/.test(document.getElementById('check-msg').className); },
        solve: function () { D.check(); } }
    ]
  });
})();

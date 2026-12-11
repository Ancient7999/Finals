/* Hooke's law guided tasks (../guided-tasks.js), following the lab manual method */
(function () {
  var D = window.GuidedHook, G = window.GuidedTasks;
  if (!D || !G) return;
  var st = D.st, num = G.num, val = G.val, near = G.near;
  function rowFor(m) { return D.rows.find(function (r) { return +r.m === m && String(r.r).trim() !== ''; }); }
  async function settleRecord() { st.speed = 8; await G.until(function () { return st.settled; }, 8000); st.speed = 1; D.record(); }
  function load(k) {
    var m = 20 * k;
    return {
      title: 'Load ' + m + ' g and record', el: '#rig',
      text: 'Drag slotted mass ' + k + ' from the rack onto the hanger (' + m + ' g in total), wait for the pointer to settle, then press Record.',
      tip: 'Read only when the pointer is still, at eye level. The extension is the reading minus the zero-load reading.',
      done: function () { return !!rowFor(m); },
      solve: async function () {
        if (st.load > m) throw new Error('take masses off until the load is ' + m + ' g');
        while (st.load < m) { var M = D.masses.find(function (x) { return x.loc === 'rack'; }); if (!M) break; await D.moveMassToHanger(M); }
        await settleRecord();
      }
    };
  }
  G.register({
    view: 'practical', replace: '#tut-start', reset: D.clearAll,
    tasks: [
      { title: 'Zero-load reading', el: '#btn-record',
        text: 'With only the hanger on the spring, wait for the pointer to settle and press Record. This is the starting position of the spring.',
        tip: 'Every extension is measured from this reading: ΔL = reading − initial reading.',
        done: function () { return isFinite(D.zeroReading()); },
        solve: async function () { if (st.load) throw new Error('remove the masses first'); await settleRecord(); } },
      load(1), load(2), load(3), load(4),
      { title: 'Pick two points for the slope', el: '#p-graph',
        text: 'On the graph of ΔL against m, click two points far apart (or switch to the line and drag its handles).',
        tip: 'Points far apart give the most reliable slope. The working appears under the graph.',
        done: function () { return !!D.currentPair(); },
        solve: function () { var r = D.rows, i = r.indexOf(rowFor(20)), j = r.indexOf(rowFor(80)); if (i < 0 || j < 0) throw new Error('record the readings first'); D.pick(i, j); } },
      { title: 'Slope', el: '#cr-s',
        text: 'Work out S = (y₂ − y₁) / (x₂ − x₁), with ΔL up and m across, in cm/g.',
        tip: 'Use the two points you chose: the difference in ΔL over the difference in mass.',
        done: function () { var R = D.refSlope(); return !!R && near(val('#in-s'), R.S, .04); },
        solve: function () { G.type('#in-s', num(D.refSlope().S, 5)); } },
      { title: 'g in cm/s²', el: '#cr-g',
        text: 'Convert g to cm/s², since ΔL is in cm and m in g.',
        tip: '1 m = 100 cm, so 9.8 m/s² × 100.',
        done: function () { return near(val('#in-g'), 980, .005); },
        solve: function () { G.type('#in-g', 980); } },
      { title: 'Spring constant', el: '#cr-k',
        text: 'Work out K = g × 1/S in dyne/cm.',
        tip: 'Multiplying by 1/S is the same as dividing g by S.',
        done: function () { return near(val('#in-k'), 980 / val('#in-s'), .02); },
        solve: function () { G.type('#in-k', Math.round(980 / val('#in-s'))); } },
      { title: 'Check the calculation', el: '#btn-check',
        text: 'Press Check to compare your answers with the graph.',
        tip: 'The message under Check explains anything that needs another look.',
        done: function () { return /\bok\b/.test(document.getElementById('check-msg').className); },
        solve: function () { D.check(); } }
    ]
  });
})();

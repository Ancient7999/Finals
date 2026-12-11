/* Viscosity (Stokes' method) guided tasks (../guided-tasks.js), following the lab manual method */
(function () {
  var D = window.GuidedHook, G = window.GuidedTasks;
  if (!D || !G) return;
  var st = D.st, num = G.num, val = G.val, near = G.near;
  function rowOf(k) { return st.rows.some(function (r) { return r.name === String(k); }); }
  function S() { return st.S; }
  function eta(s) { return (2 / 9) * D.rhoDiff * D.g / s; }
  function drop(k) {
    return {
      title: 'Drop sphere ' + k, el: '#tube-svg',
      text: 'Drag sphere ' + k + ' from its dish and release it at the surface. The stopwatch times it from X to Y and the reading goes into the table.',
      tip: 'Wait for each sphere to reach the bottom before releasing the next one. Lift spheres out with the magnet if you want to repeat a run.',
      done: function () { return rowOf(k); },
      solve: function () {
        var xy = D.getXY(); if (!xy) throw new Error('mark X and Y first');
        if (st.run) throw new Error('wait for the falling sphere');
        var sp = D.spheres[k - 1], t = Math.round(xy.D / D.vModel(sp.r) * 100) / 100;
        sp.x = (D.TX0 + D.TX1) / 2 + (k - 2) * 25; D.land(sp);
        D.record({ xy: xy, r: sp.r, ball: k }, t);
      }
    };
  }
  G.register({
    view: 'practical', mount: '#view-practical .lede', mountAfter: true,
    reset: function () { document.getElementById('btn-reset').click(); },
    tasks: [
      { title: 'Mark X and Y', el: '#tube-svg',
        text: 'Draw two horizontal marks on the cylinder: X well below the surface, so the sphere has reached terminal velocity, and Y lower down.',
        tip: 'Use the marker on the tube. The distance D between X and Y is read from the ruler beside it.',
        done: function () { return !!D.getXY(); },
        solve: function () { st.marks = [{ id: 'gtx', cm: 40, len: 1, seed: 3, ink: 1 }, { id: 'gty', cm: 10, len: 1, seed: 7, ink: 1 }]; D.renderMarks(); } },
      drop(1), drop(2), drop(3),
      { title: 'Read the slope', el: '#prac-graph',
        text: 'On the graph of v against r², click two points far apart to read the slope S.',
        tip: 'v is on the y-axis, so S = Δv ÷ Δr², in cm⁻¹ s⁻¹. The slope box fills in from your two points.',
        done: function () { return S() != null && near(val('#in-s'), S(), .03); },
        solve: function () {
          if (st.rows.length < 2) throw new Error('record at least two spheres');
          if (st.slopeMode !== 'pick') { var b = document.querySelector('#slope-mode [data-mode="pick"]'); if (b) b.click(); }
          st.pick = [0, st.rows.length - 1]; D.renderGraph();
          if (S() != null) G.type('#in-s', num(S(), 2));
        } },
      { title: 'g in cm/s²', el: '#in-g',
        text: 'Type g in CGS units, to match the radius in cm and the density in g/cm³.',
        tip: '9.8 m/s² × 100 cm/m.',
        done: function () { return near(val('#in-g'), 980, .01); },
        solve: function () { G.type('#in-g', 980); } },
      { title: 'Viscosity', el: '#in-eta',
        text: 'Work out η = (2/9) (ρs − ρL) g × 1/S in poise.',
        tip: 'ρs − ρL = 7.86 − 1.26 = 6.6 g/cm³. Divide by the slope, do not multiply.',
        done: function () { var s = val('#in-s'); return s > 0 && near(val('#in-eta'), eta(s), .03); },
        solve: function () { G.type('#in-eta', num(eta(val('#in-s')), 3)); } },
      { title: 'Check the calculation', el: '#btn-check',
        text: 'Press Check to compare your answer with the graph.',
        tip: 'The message explains anything that needs another look.',
        done: function () { return /\bok\b/.test(document.getElementById('check-msg').className); },
        solve: function () { document.getElementById('btn-check').click(); } }
    ]
  });
})();

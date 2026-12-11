/* Convex lens guided tasks (../guided-tasks.js), following the lab manual method */
(function () {
  var L = window.SOL, G = window.GuidedTasks;
  if (!L || !G || !L.LAB) return;
  var A = L.LAB, B = L.BENCH, DS = L.DIST, LENS = L.LENS, st = A.st, num = G.num, val = G.val;
  var IN = A.IN;
  function n() { return st.order.length; }
  function used(u) { return Object.keys(st.rows).some(function (g) { return st.rows[g].some(function (r) { return Math.abs(r.u - u) < .5; }); }); }
  function reading(k) {
    var where = k <= 3 ? 'beyond 2F (diminished image)' : k === 4 ? 'at 2F (same-size image)' : 'between F and 2F (magnified image)';
    return {
      title: 'Reading ' + k + ' of 7', el: '#lens-frame',
      text: 'Place the lamp house ' + where + ', slide the screen until the image is sharp, then Read the scale and Record.',
      tip: 'Move the screen through the sharpest point and back to the middle of the sharp range. u = lens − lamp, v = screen − lens.',
      done: function () { return n() >= k; },
      solve: function () {
        var g = k <= 3 ? 'gt' : k === 4 ? 'eq' : 'lt';
        var r = LENS.EX.filter(function (e) { return LENS.group(e.u, e.v) === g && !used(e.u); })[0] || LENS.EX.filter(function (e) { return !used(e.u); })[0];
        if (!r) throw new Error('no free reading left');
        B.move('lamp', +(55 - r.u).toFixed(1)); B.move('screen', +(55 + r.v).toFixed(1)); A.readScale(); A.record();
      }
    };
  }
  var tasks = [
    { title: 'Rough focal length', el: '#dist-frame',
      text: 'Slide the white card behind the lens until the distant window is sharp on it.',
      tip: 'Rays from a far object arrive almost parallel, so they meet about one focal length behind the lens.',
      done: function () { return !!DS.st.sharp; },
      solve: function () { DS.move(LENS.EX_ROUGH || 15.2); } },
    { title: 'Read F and 2F', el: '#dist-mark',
      text: 'Press Read F to record the rough focal length F and 2F from the rule.',
      tip: 'F and 2F show where to put the lamp: beyond 2F for diminished images, between F and 2F for magnified ones.',
      done: function () { return st.rough != null; },
      solve: function () { A.markF(); } }
  ];
  for (var k = 1; k <= 7; k++) tasks.push(reading(k));
  tasks.push(
    { title: 'Draw the best-fit line', el: '#lens-graph-panel',
      text: 'On the graph of 1/v against 1/u, drag the two handles so the line runs through the middle of the points.',
      tip: 'About as many points above the line as below. Its dashed extension must cut both axes.',
      done: function () { var r = A.lineOf(); return !!r && r.ok && A.rmsOf(r) <= .002; },
      solve: function () { var f = A.fitNow(); A.setH(0, .02, f.a + f.b * .02); A.setH(1, .05, f.a + f.b * .05); } },
    { title: 'Theoretical focal length', el: '#in-fth',
      text: 'Type the labelled focal length of the lens in cm.',
      tip: 'The label on the lens holder gives f.',
      done: function () { return Math.abs(Math.abs(val(IN.fth)) - LENS.label) < .02; },
      solve: function () { G.type(IN.fth, LENS.label); } },
    { title: 'Mean F from the table', el: '#in-fex',
      text: 'Type the average of the F column of the table.',
      tip: 'Add the F values and divide by the number of readings.',
      done: function () { return Math.abs(val(IN.fex) - A.meanF()) <= .015; },
      solve: function () { G.type(IN.fex, num(A.meanF(), 2)); } },
    { title: 'Intercepts a and b', el: '#in-a',
      text: 'Read where the line cuts the 1/u axis (a) and the 1/v axis (b), in cm⁻¹.',
      tip: 'The readouts under the graph show both intercepts.',
      done: function () { var r = A.lineOf(); return !!r && r.ok && Math.abs(val(IN.a) - r.a) <= .0002 && Math.abs(val(IN.b) - r.b) <= .0002; },
      solve: function () { var r = A.lineOf(); G.type(IN.a, num(r.a, 4)); G.type(IN.b, num(r.b, 4)); } },
    { title: 'Focal length from the graph', el: '#in-mi',
      text: 'Work out the mean intercept, (a + b) ÷ 2, then F from the graph = 1 ÷ mean intercept.',
      tip: 'Both intercepts estimate 1/F, so take their mean and then its reciprocal.',
      done: function () { var mi = (val(IN.a) + val(IN.b)) / 2; return Math.abs(val(IN.mi) - mi) <= .00006 && G.near(val(IN.fg), 1 / val(IN.mi), .002); },
      solve: function () { var mi = (val(IN.a) + val(IN.b)) / 2; G.type(IN.mi, num(mi, 5)); G.type(IN.fg, num(1 / val(IN.mi), 2)); } },
    { title: 'Power of the lens', el: '#in-fm',
      text: 'Change the mean F to metres, then work out the power P = 1 ÷ f in dioptres.',
      tip: 'f (m) = f (cm) ÷ 100. A converging lens has a positive power.',
      done: function () { return Math.abs(val(IN.fm) - val(IN.fex) / 100) <= .00051 && G.near(val(IN.P), 1 / val(IN.fm), .004); },
      solve: function () { G.type(IN.fm, num(val(IN.fex) / 100, 4)); G.type(IN.P, num(1 / val(IN.fm), 2)); } },
    { title: 'Percentage errors', el: '#in-e1',
      text: 'Work out the % error of the table value and of the graph value against the labelled f.',
      tip: '% error = |F − f| ÷ f × 100.',
      done: function () { var t = val(IN.fth); return Math.abs(val(IN.e1) - Math.abs(val(IN.fex) - t) / t * 100) <= .06 && Math.abs(val(IN.e2) - Math.abs(val(IN.fg) - t) / t * 100) <= .06; },
      solve: function () { var t = val(IN.fth); G.type(IN.e1, num(Math.abs(val(IN.fex) - t) / t * 100, 2)); G.type(IN.e2, num(Math.abs(val(IN.fg) - t) / t * 100, 2)); } },
    { title: 'Check the calculation', el: '#lens-check',
      text: 'Press Check to compare your answers with the table, the graph and the label.',
      tip: 'Fields marked in red need another look: the message explains why.',
      done: function () { return /\bok\b/.test(document.getElementById('lens-chk').className); },
      solve: function () { A.check(); } });
  G.register({ view: 'lens-practical', replace: '#lens-tut', reset: A.reset, tasks: tasks });
})();

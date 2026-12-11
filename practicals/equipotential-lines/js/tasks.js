/* Equipotential lines guided tasks (../guided-tasks.js), following the lab manual method */
(function () {
  var D = window.GuidedHook, G = window.GuidedTasks;
  if (!D || !G) return;
  function pts(r) { return D.rows[r] ? D.rowPts(r).length : 0; }
  function fill(r) {
    var v = D.rowV(r); if (v == null) throw new Error('set the target voltage first');
    D.setActive(r);
    D.SPREAD_Y.forEach(function (y) {
      if (pts(r) >= 4) return;
      var x = Math.round(D.locateX(v, y) * 10) / 10;
      if (D.rowPts(r).some(function (q) { return Math.abs(q[1] - y) < .3; })) return;
      D.record([x, y]);
    });
  }
  function pressed(id) { return document.getElementById(id).getAttribute('aria-pressed') === 'true'; }
  function line(r) {
    return {
      title: 'Equipotential line ' + (r + 1), el: '#tray',
      text: 'Select row ' + (r + 1) + ' and find four points where the voltmeter reads its target voltage, spread from the bottom to the top of the board. Click to record each one.',
      tip: 'Slide the probe across and watch the reading: too low means move toward the + plate, too high toward the − plate.',
      done: function () { return pts(r) >= 4; },
      solve: function () { fill(r); }
    };
  }
  var T = D.DEFAULT_TARGETS;
  G.register({
    view: 'practical', replace: '#tut-start', mount: null, reset: D.reset,
    tasks: [
      { title: 'Choose a target voltage', el: '#pr-table',
        text: 'The supply holds the − plate at 0 V and the + plate at its full voltage. Type a first target voltage (1.7 to 2.2 V) in row 1 of the table.',
        tip: 'The centre of the board sits at about 1.95 V, so 1.8 V gives a line a little toward the − plate.',
        done: function () { return D.rowV(0) != null; },
        solve: function () { D.setV(0, T[0]); } },
      { title: 'Find the first point', el: '#tray',
        text: 'Move the probe over the tray until the voltmeter reads the target, then click to record the point in the table.',
        tip: 'A point counts when the reading is within 0.02 V of the target.',
        done: function () { return pts(0) >= 1; },
        solve: function () { var v = D.rowV(0); D.setActive(0); D.record([Math.round(D.locateX(v, -4.5) * 10) / 10, -4.5]); } },
      { title: 'Complete line 1', el: '#tray',
        text: 'Record three more points at the same voltage, spread along the board, so row 1 has four points.',
        tip: 'Keep the points well apart in y, for example near −4.5, −1.5, 1.5 and 4.5 cm.',
        done: function () { return pts(0) >= 4; },
        solve: function () { fill(0); } },
      { title: 'Three more target voltages', el: '#pr-table',
        text: 'Type three other target voltages (1.7 to 2.2 V) in rows 2, 3 and 4.',
        tip: 'Spread them out, for example 1.9, 2 and 2.1 V, so the lines cover the board.',
        done: function () { var s = {}; for (var r = 1; r <= 3; r++) { var v = D.rowV(r); if (v == null) return false; s[v] = 1; } return Object.keys(s).length === 3; },
        solve: function () { D.setV(1, T[1]); D.setV(2, T[2]); D.setV(3, T[3]); D.setActive(1); } },
      line(1), line(2), line(3),
      { title: 'Compare with the true lines', el: '#pr-true-eq',
        text: 'Turn on the true equipotentials and compare them with the lines through your points.',
        tip: 'Each curve joins points at the same potential: your four points should sit on it.',
        done: function () { return pressed('pr-true-eq'); },
        solve: function () { document.getElementById('pr-true-eq').click(); } },
      { title: 'Field lines', el: '#pr-true-fl',
        text: 'Turn on the field lines and see how they cross every equipotential at right angles.',
        tip: 'Field lines run from the + plate to the − plate, always perpendicular to the equipotentials.',
        done: function () { return pressed('pr-true-fl'); },
        solve: function () { document.getElementById('pr-true-fl').click(); } }
    ]
  });
})();

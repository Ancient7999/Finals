/* Micrometer guided tasks (../guided-tasks.js), following the lab manual method */
(function () {
  var D = window.GuidedHook, G = window.GuidedTasks;
  if (!D || !G) return;
  var st = D.st, num = G.num, val = G.val, near = G.near;
  function closeRatchet() { D.setLock(false); st.v = D.contact(); D.apply(); D.click(); D.click(); }
  function recordNow() { var tr = D.trueReading(st.x); G.type('#in-psr', num(tr.psr, 1)); G.type('#in-hsr', tr.hsr); D.record(); }
  function ball() { return st.tableBall || st.jaw || st.pan; }
  function trial(k) {
    return {
      title: 'Trial ' + k + ': new position', el: '#rig-frame',
      text: 'Release the lock, open the thimble slightly, press Turn the ball, close again with the ratchet, lock and record trial ' + k + '.',
      tip: 'Each trial needs a new position of the same ball. After Turn the ball, close with the ratchet until it clicks, lock, then type PSR and HSR and press Record.',
      done: function () { return D.rows.length >= k; },
      solve: async function () {
        if (!st.jaw) throw new Error('no ball in the jaws');
        D.setLock(false); st.v = st.jaw.dt + .5; D.apply(); D.turnBall(false);
        await G.sleep(50); closeRatchet(); D.setLock(true); recordNow();
      }
    };
  }
  G.register({
    view: 'practical', replace: '#tut-start', reset: D.resetAll,
    tasks: [
      { title: 'Check the zero error', el: '#rig-frame',
        text: 'With nothing between the anvil and the spindle, turn the thimble to close the jaws, then finish with the ratchet until it clicks.',
        tip: 'Drag the thimble (or scroll over it) until the spindle nears the anvil, then hold Ratchet. With the sleeve at 0 and thimble 0 on the datum line, the zero error is nil.',
        done: function () { return st.zero === 'nil' && !st.jaw; },
        solve: function () { if (st.jaw) throw new Error('take the ball out first'); closeRatchet(); } },
      { title: 'Open the jaws', el: '#rig-frame',
        text: 'Turn the thimble back until the gap is a little wider than the ball (about 13 mm for ball 1).',
        tip: 'Drag the thimble the other way or scroll over it. Shift with the arrow keys turns a whole turn at a time.',
        done: function () { return st.x >= 13 || !!st.jaw; },
        solve: function () { D.setLock(false); st.v = 13.4; D.apply(); } },
      { title: 'Place a ball', el: '#rig-frame',
        text: 'Drag ball 1 from its dish into the gap between the anvil and the spindle.',
        tip: 'Drop the ball between the jaws. If the gap is too narrow it goes back to its dish: open the thimble a little more.',
        done: function () { return !!st.jaw; },
        solve: function () { var b = D.BALLS[0]; if (st.pan === b) { st.pan = null; } D.setLock(false); if (st.x < b.d0 + .2) { st.v = 13.4; D.apply(); } D.newOrientation(b); D.putInJaws(b); } },
      { title: 'Close with the ratchet', el: '#c-ratchet',
        text: 'Bring the spindle onto the ball with the thimble, then finish with the ratchet until it clicks two or three times.',
        tip: 'Never force the thimble: the ratchet slips with a click at the right light pressure. Hold the Ratchet button until it clicks.',
        done: function () { return !!st.jaw && st.v <= st.jaw.dt + 1e-6 && st.sq <= .004 && st.clicks >= 2; },
        solve: function () { if (!st.jaw) throw new Error('no ball in the jaws'); closeRatchet(); } },
      { title: 'Lock the spindle', el: '#c-lock',
        text: 'Turn on the lock so the spindle cannot move while you read the scales.',
        tip: 'Press Lock in the Controls panel, or click the lock lever on the frame.',
        done: function () { return st.locked && !!st.jaw && st.v <= st.jaw.dt + 1e-6; },
        solve: function () { D.setLock(true); } },
      { title: 'Read and record trial 1', el: '#rec-row',
        text: 'Read the PSR (last mark uncovered on the sleeve, plus 0.5 if a half-mark shows) and the HSR (thimble division on the datum line), then press Record.',
        tip: function () { return 'd = PSR + (HSR × L.C), with L.C = 0.01 mm. Use the Magnifier: PSR goes up in steps of 0.5 mm, HSR is a whole number of divisions from 0 to 49.'; },
        done: function () { return D.rows.length >= 1; },
        solve: recordNow },
      trial(2), trial(3), trial(4), trial(5),
      { title: 'Weigh the ball', el: '#rig-frame',
        text: 'Release the lock, open the jaws a little and drag the same ball onto the pan of the tared balance. Wait for the display to settle.',
        tip: 'The empty balance reads 0.00 g. If it does not, take the ball off and tare the empty pan first.',
        done: function () { var b = st.tableBall; return !!b && b.weighed && st.pan === b; },
        solve: function () {
          var b = st.tableBall; if (!b) throw new Error('record the trials first');
          D.setLock(false);
          if (st.jaw === b) { st.v = b.dt + .6; D.apply(); st.jaw = null; D.apply(); }
          if (st.pan && st.pan !== b) throw new Error('the pan holds another ball');
          if (st.tare) throw new Error('tare the empty pan first');
          D.putOnPan(b);
        } },
      { title: 'Diameter in centimetres', el: '#cr-dcm',
        text: 'Change the mean diameter from millimetres to centimetres and type it in.',
        tip: function () { return 'd (cm) = d (mm) ÷ 10. Mean d = ' + (D.rows.length ? num(D.meanD(), 3) : '…') + ' mm.'; },
        done: function () { return D.rows.length === 5 && near(val('#in-dcm'), D.meanD() / 10, .002); },
        solve: function () { G.type('#in-dcm', num(D.meanD() / 10, 4)); } },
      { title: 'Radius', el: '#cr-r',
        text: 'Halve the diameter in cm to get the radius r.',
        tip: 'r = d ÷ 2, keeping centimetres so the volume comes out in cm³.',
        done: function () { return near(val('#in-r'), val('#in-dcm') / 2, .003); },
        solve: function () { G.type('#in-r', num(val('#in-dcm') / 2, 4)); } },
      { title: 'Volume', el: '#cr-v',
        text: 'Work out the volume of the sphere, V = (4/3) π r³, and type it in cm³.',
        tip: 'Cube the radius first, then multiply by 4.1888 (that is 4/3 × π).',
        done: function () { return near(val('#in-v'), D.vol(val('#in-r')), .01); },
        solve: function () { G.type('#in-v', num(D.vol(val('#in-r')), 3)); } },
      { title: 'Mass', el: '#cr-m',
        text: 'Type the mass m in grams from the balance display.',
        tip: function () { var b = ball(); return 'Read the settled balance display' + (b && b.weighed ? ': it shows ' + num(b.m, 2) + ' g.' : '.'); },
        done: function () { var b = st.tableBall; return !!b && Math.abs(val('#in-m') - b.m) < .006; },
        solve: function () { G.type('#in-m', num(st.tableBall.m, 2)); } },
      { title: 'Density', el: '#cr-rho',
        text: 'Divide the mass by the volume, ρ = m ÷ V, in g/cm³.',
        tip: 'Mass on top: ρ = m ÷ V. V ÷ m would give volume per gram instead.',
        done: function () { return near(val('#in-rho'), val('#in-m') / val('#in-v'), .012); },
        solve: function () { G.type('#in-rho', num(val('#in-m') / val('#in-v'), 2)); } },
      { title: 'Check the calculation', el: '#btn-check',
        text: 'Press Check to compare your answers with the readings.',
        tip: 'Any field marked in red needs another look: the message under Check says why.',
        done: function () { return /\bok\b/.test(document.getElementById('check-msg').className); },
        solve: function () { D.check(); } }
    ]
  });
})();

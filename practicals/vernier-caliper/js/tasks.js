/* Vernier caliper guided tasks (../guided-tasks.js), following the lab manual method */
(function () {
  var D = window.GuidedHook, G = window.GuidedTasks;
  if (!D || !G) return;
  var st = D.st, num = G.num, val = G.val, near = G.near;
  function recordNow() { var tr = D.trueReading(st.x); G.type('#in-msr', num(tr.msr, 1)); G.type('#in-vsr', tr.vsr); D.record(); }
  function touching() { return !!st.jaw && st.jaw.loc === 'jaws' && st.x <= D.contact() + 1e-6 && !st.sq; }
  var WORD = { b: 'breadth', h: 'height' };
  function dim(d) {
    return {
      title: 'Measure the ' + WORD[d], el: '#dim-seg',
      text: 'Loosen the lock, open the jaw a little, choose ' + WORD[d][0].toUpperCase() + WORD[d].slice(1) + ' to turn the block, close the jaw gently, lock and record the ' + WORD[d] + '.',
      tip: 'The block can only turn while the jaw is open. Close with the thumb wheel for light contact, then read MSR and VSR in the magnifier.',
      done: function () { return !!D.rows[d]; },
      solve: async function () {
        if (!st.jaw) throw new Error('no block in the jaws');
        D.setLock(false); D.moveTo(st.v + .3); await D.setDim(d); await G.sleep(50);
        D.moveTo(D.dimOf(st.jaw, d)); D.setLock(true); recordNow();
      }
    };
  }
  G.register({
    view: 'practical', replace: '#tut-start', reset: D.resetAll,
    tasks: [
      { title: 'Check the zero error', el: '#rig-frame',
        text: 'With nothing between the jaws, slide the sliding jaw all the way onto the fixed jaw.',
        tip: 'Drag the sliding jaw left (or scroll over it). When the vernier zero lines up with the main scale zero, the zero error is nil.',
        done: function () { return st.zero === 'nil' && !st.jaw; },
        solve: function () { if (st.jaw) throw new Error('take the block out first'); D.setLock(false); if (st.x < .01) D.moveTo(.5); D.moveTo(0); } },
      { title: 'Open the jaws', el: '#rig-frame',
        text: 'Slide the jaw open, wider than the length of block 1 (about 6.5 cm).',
        tip: 'Drag the sliding jaw to the right, or use the nudge buttons.',
        done: function () { return st.x >= 6.4 || !!st.jaw; },
        solve: function () { D.setLock(false); D.moveTo(6.9); } },
      { title: 'Place block 1', el: '#rig-frame',
        text: 'With Length chosen, drag block 1 from its spot into the outside jaws.',
        tip: 'If the jaws are too narrow, or far too wide, the block will not stay: open the jaw a little wider than the block.',
        done: function () { return !!st.jaw && st.jaw.loc === 'jaws'; },
        solve: async function () { var b = D.BLOCKS[0]; await D.setDim('l'); if (st.pan === b) st.pan = null; D.setLock(false); if (st.x < b.l) D.moveTo(b.l + .4); D.putInJaws(b); } },
      { title: 'Close the jaw gently', el: '#rig-frame',
        text: 'Slide the jaw close to the block, then finish with the thumb wheel until it just touches, without squeezing.',
        tip: 'The message under the rig turns green when the jaw touches the block. Pressing harder tilts the jaw and gives a short reading.',
        done: touching,
        solve: function () { if (!st.jaw) throw new Error('no block in the jaws'); D.setLock(false); D.moveTo(D.contact()); } },
      { title: 'Lock the jaw', el: '#c-lock',
        text: 'Tighten the locking screw so the jaw stays still while you read.',
        tip: 'Press Lock in the Controls panel, or click the locking screw on the caliper.',
        done: function () { return st.locked && touching(); },
        solve: function () { D.setLock(true); } },
      { title: 'Record the length', el: '#rec-row',
        text: 'Read the MSR (main scale mark just before the vernier zero) and the VSR (vernier mark that lines up), then press Record.',
        tip: 'Total reading = MSR + (VSR × L.C), with L.C = 0.01 cm.',
        done: function () { return !!D.rows.l; },
        solve: recordNow },
      dim('b'), dim('h'),
      { title: 'Weigh the block', el: '#rig-frame',
        text: 'Loosen the lock, open the jaw and drag the block onto the pan of the tared balance. Wait for the display to settle.',
        tip: 'The empty balance must read 0.00 g. Tare it with the pan empty if it does not.',
        done: function () { var b = D.tableBlock; return !!b && b.weighed && st.pan === b; },
        solve: function () {
          var b = D.tableBlock; if (!b) throw new Error('record the dimensions first');
          if (st.tare) throw new Error('tare the empty pan first');
          D.setLock(false);
          if (st.jaw === b) { D.moveTo(st.v + .5); st.jaw = null; D.apply(); }
          D.putOnPan(b);
        } },
      { title: 'Volume', el: '#cr-v',
        text: 'Multiply the three totals, V = l × b × h, in cm³.',
        tip: function () { var r = D.rows; return r.l && r.b && r.h ? 'V = ' + num(r.l.tot, 2) + ' × ' + num(r.b.tot, 2) + ' × ' + num(r.h.tot, 2) + '.' : 'Use the three totals from the table.'; },
        done: function () { var r = D.rows; return !!(r.l && r.b && r.h) && near(val('#in-v'), r.l.tot * r.b.tot * r.h.tot, .004); },
        solve: function () { var r = D.rows; G.type('#in-v', num(r.l.tot * r.b.tot * r.h.tot, 2)); } },
      { title: 'Mass', el: '#cr-m',
        text: 'Type the mass m in grams from the balance display.',
        tip: 'Read the settled display of the balance.',
        done: function () { var b = D.tableBlock; return !!b && Math.abs(val('#in-m') - b.m) < .006; },
        solve: function () { G.type('#in-m', num(D.tableBlock.m, 2)); } },
      { title: 'Density', el: '#cr-rho',
        text: 'Divide the mass by the volume, ρ = m ÷ V, in g/cm³.',
        tip: 'Mass on top: ρ = m ÷ V.',
        done: function () { return near(val('#in-rho'), val('#in-m') / val('#in-v'), .01); },
        solve: function () { G.type('#in-rho', num(val('#in-m') / val('#in-v'), 2)); } },
      { title: 'Check the calculation', el: '#btn-check',
        text: 'Press Check to compare your answers with the readings.',
        tip: 'Any field marked in red needs another look: the message under Check says why.',
        done: function () { return /\bok\b/.test(document.getElementById('check-msg').className); },
        solve: function () { D.check(); } }
    ]
  });
})();

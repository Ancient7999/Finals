/* Capillary rise and Ohm's law guided tasks (../guided-tasks.js), following the lab manual method */
(function () {
  var L = window.SOL, G = window.GuidedTasks;
  if (!L || !G) return;
  var num = G.num, val = G.val, near = G.near;
  /* ---------- surface tension: capillary rise ---------- */
  var S = L.STB;
  if (S) (function () {
    var st = S.st;
    function rho() { return L.ST.LIQ[st.liq].rho; }
    function recordNow() { G.type('#st-read', num(st.hDip, 2)); S.record(); }
    function again(k) {
      return {
        title: 'Reading ' + k + ' from a fresh dip', el: '#st-rig-frame',
        text: 'Lift the capillary out, dip it again, let the column settle and record h' + k + '.',
        tip: 'Every reading needs a new dip: the column forms afresh and may settle a little differently.',
        done: function () { return st.reads.length >= k; },
        solve: async function () { if (st.dipped) await S.lift(); await S.dip(); recordNow(); }
      };
    }
    G.register({
      view: 'st-practical', replace: '#st-tut', reset: S.reset,
      tasks: [
        { title: 'Clean the capillary', el: '#st-rig-frame',
          text: 'Rinse the capillary with the liquid you are testing, so the bore is clean and wetted.',
          tip: 'Press Rinse. A clean, wet bore gives a contact angle of 0°.',
          done: function () { return st.rinsed && !st.busy; },
          solve: function () { return S.rinse(); } },
        { title: 'Dip the capillary', el: '#st-rig-frame',
          text: 'Dip the capillary into the liquid and wait for the column to stop rising.',
          tip: 'Drag the tube down into the beaker, or press Dip.',
          done: function () { return st.dipped && st.settled; },
          solve: function () { return S.dip(); } },
        { title: 'Read and record h1', el: '#st-read',
          text: 'Read the height h at the bottom of the meniscus in the magnifier, type it in cm and press Record.',
          tip: 'The scale zero is level with the liquid in the beaker. Read the bottom of the curve, not the edge on the glass.',
          done: function () { return st.reads.length >= 1; },
          solve: recordNow },
        again(2), again(3),
        { title: 'Average height', el: '#st-in-h',
          text: 'Type the average of the three readings, h = (h1 + h2 + h3) ÷ 3, in cm.',
          tip: 'Add the three heights and divide by 3.',
          done: function () { return near(val(S.IN.h), S.avg(), .004); },
          solve: function () { G.type(S.IN.h, num(S.avg(), 2)); } },
        { title: 'Radius of the bore', el: '#st-in-r',
          text: 'Type the radius r of the capillary bore in cm.',
          tip: 'The label gives the radius. If you know the diameter, r = d ÷ 2.',
          done: function () { return near(val(S.IN.r), st.r, .001); },
          solve: function () { G.type(S.IN.r, st.r); } },
        { title: 'ρ, g and θ', el: '#st-in-rho',
          text: 'Fill in the density of the liquid in g/cm³, g = 980 cm/s² and the contact angle θ for a clean wetted bore.',
          tip: 'The density is shown in the Set-up panel. Water on clean glass has θ = 0°, so cos θ = 1.',
          done: function () { return near(val(S.IN.rho), rho(), .005) && near(val(S.IN.g), 980, .005) && isFinite(val(S.IN.th)) && Math.abs(val(S.IN.th)) < .5; },
          solve: function () { G.type(S.IN.rho, rho()); G.type(S.IN.g, 980); G.type(S.IN.th, 0); } },
        { title: 'Surface tension', el: '#st-in-gam',
          text: 'Work out γ = h r ρ g ÷ (2 cos θ) in dyne/cm.',
          tip: 'Multiply h, r, ρ and g, then divide by 2 cos 0° = 2.',
          done: function () { return near(val(S.IN.gam), S.avg() * st.r * rho() * 980 / 2, .01); },
          solve: function () { G.type(S.IN.gam, num(S.avg() * st.r * rho() * 980 / 2, 1)); } },
        { title: 'Check the calculation', el: '#st-check',
          text: 'Press Check to compare your answers with the bench and the table.',
          tip: 'Fields marked in red need another look: the message explains why.',
          done: function () { return /\bok\b/.test(document.getElementById('st-chk').className); },
          solve: function () { S.check(); } }
      ]
    });
  })();
/* ---------- Ohm's law ---------- */
  var O = L.OHMB;
  if (O) (function () {
    var st = O.st;
    function nodeOf() {
      var par = {};
      function f(k) { if (par[k] == null) par[k] = k; return par[k] === k ? k : (par[k] = f(par[k])); }
      st.wires.forEach(function (w) { par[f(w.a)] = f(w.b); });
      return function (a, b) { return f(a) === f(b); };
    }
    function loopOk() { var s = nodeOf(); return s('P+', 'A+') && ((s('A-', 'R1') && s('R2', 'P-')) || (s('A-', 'R2') && s('R1', 'P-'))); }
    function voltOk() { var s = nodeOf(); var r1 = s('A-', 'R1') ? 'R1' : 'R2', r2 = r1 === 'R1' ? 'R2' : 'R1'; return s('V+', r1) && s('V-', r2); }
    function add(a, b) { var s = nodeOf(); if (!s(a, b)) O.addWire(a, b); }
    function rowAt(v) { return st.rows.some(function (r) { return r.s === v; }); }
    function step(v) {
      return {
        title: 'Supply ' + v + ' V: record', el: '#ohm-rig-frame',
        text: 'Raise the supply to ' + v + ' V with ▲, let the needles settle and press Record.',
        tip: 'Each row needs a new supply setting. Read V from the voltmeter and I from the ammeter (mA ÷ 1000 = A).',
        done: function () { return rowAt(v); },
        solve: async function () { if (!st.on) O.setOn(true); O.setV(v); await G.sleep(80); O.record(); }
      };
    }
    G.register({
      view: 'ohm-practical', replace: '#ohm-tut', reset: O.reset,
      tasks: [
        { title: 'Wire the series loop', el: '#ohm-rig-frame',
          text: 'Connect supply + to ammeter +, ammeter − to one end of the resistor, and the other end of the resistor back to supply −.',
          tip: 'Drag from one terminal to another to add a wire. The ammeter must be in series, in the loop with the resistor.',
          done: loopOk,
          solve: function () { add('P+', 'A+'); add('A-', 'R1'); add('R2', 'P-'); } },
        { title: 'Connect the voltmeter', el: '#ohm-rig-frame',
          text: 'Connect the voltmeter across the resistor: + to the end nearer the supply +, − to the other end.',
          tip: 'The voltmeter goes in parallel with the resistor, never in series.',
          done: function () { return loopOk() && voltOk(); },
          solve: function () { var s = nodeOf(); var r1 = s('A-', 'R1') ? 'R1' : 'R2'; add('V+', r1); add('V-', r1 === 'R1' ? 'R2' : 'R1'); } },
        { title: 'Switch on at 2 V', el: '#ohm-rig-frame',
          text: 'Set the supply to 2 V and switch it ON. The message under the bench confirms a correct circuit.',
          tip: 'If a warning appears, switch off and fix the wire it names.',
          done: function () { return st.on && st.ok; },
          solve: function () { O.setV(2); O.setOn(true); } },
        { title: 'Supply 2 V: record', el: '#ohm-record',
          text: 'Read the voltmeter and the ammeter, then press Record to add the 2 V row.',
          tip: 'Record copies both meter readings into the table and works out R = V/I.',
          done: function () { return rowAt(2); },
          solve: function () { if (!st.on) O.setOn(true); O.setV(2); O.record(); } },
        step(4), step(6), step(8), step(10),
        { title: 'Lay the best-fit line', el: '#ohm-graph-panel',
          text: 'Switch the supply off, then drag the two handles onto the best straight line through the points, far apart.',
          tip: 'The points lie on a line through the origin. Handles near 2 V and 10 V give the most reliable slope.',
          done: function () { return st.rows.length >= 3 && near(O.slope(), O.fitSlope(), .04) && Math.abs(O.H.B.x - O.H.A.x) >= 4; },
          solve: function () { O.setOn(false); var m = O.fitSlope(); O.H.A = { x: 2, y: +(2 * m).toFixed(4) }; O.H.B = { x: 10, y: +(10 * m).toFixed(4) }; O.drawGraph(); } },
        { title: 'Slope', el: '#ohm-in-S',
          text: 'Work out S = (y₂ − y₁) ÷ (x₂ − x₁) from the two handles, in A/V.',
          tip: 'I is on the y-axis, so S = ΔI ÷ ΔV, about 0.01 A/V.',
          done: function () { return near(val(O.IN.S), O.slope(), .01); },
          solve: function () { G.type(O.IN.S, num(O.slope(), 5)); } },
        { title: 'Graphical resistance', el: '#ohm-in-RG',
          text: 'Work out the resistance from the graph, R = 1 ÷ S, in Ω.',
          tip: 'The slope is I over V, so its reciprocal is V over I.',
          done: function () { return near(val(O.IN.RG), 1 / val(O.IN.S), .01); },
          solve: function () { G.type(O.IN.RG, num(1 / val(O.IN.S), 1)); } },
        { title: 'Experimental resistance', el: '#ohm-in-RE',
          text: 'Type the mean of the R = V/I column of the table.',
          tip: 'Add the R values and divide by the number of rows.',
          done: function () { return near(val(O.IN.RE), O.meanR(), .005); },
          solve: function () { G.type(O.IN.RE, num(O.meanR(), 1)); } },
        { title: 'Theoretical value and % error', el: '#ohm-in-RT',
          text: 'Type the labelled value of the resistor, then the percentage error of the graph value.',
          tip: 'The colour bands brown, black, brown give 100 Ω. % error = |R(graph) − R(label)| ÷ R(label) × 100.',
          done: function () { var t = val(O.IN.RT), g = val(O.IN.RG); return near(t, 100, .001) && Math.abs(val(O.IN.pe) - Math.abs(g - t) / t * 100) < .15; },
          solve: function () { G.type(O.IN.RT, 100); G.type(O.IN.pe, num(Math.abs(val(O.IN.RG) - 100), 1)); } },
        { title: 'Check the calculation', el: '#ohm-check',
          text: 'Press Check to compare your answers with the graph and the table.',
          tip: 'Fields marked in red need another look: the message explains why.',
          done: function () { return /\bok\b/.test(document.getElementById('ohm-chk').className); },
          solve: function () { O.check(); } }
      ]
    });
  })();
})();

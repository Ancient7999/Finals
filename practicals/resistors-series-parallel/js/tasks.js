/* Series and parallel resistors guided tasks (../guided-tasks.js), following the lab manual method */
(function () {
  var L = window.SOL, G = window.GuidedTasks;
  if (!L || !G) return;
  var num = G.num, val = G.val, near = G.near;
  function lab(P, B) {
    if (!B) return;
    var SER = P === 'ser', st = B.st, sub = SER ? 's' : 'p';
    function same() {
      var par = {};
      function f(k) { if (par[k] == null) par[k] = k; return par[k] === k ? k : (par[k] = f(par[k])); }
      st.wires.forEach(function (w) { par[f(w.a)] = f(w.b); });
      return function (a, b) { return f(a) === f(b); };
    }
    var LOOP = SER ? [['P+', 'A+'], ['A-', 'R1a'], ['R1b', 'R2a'], ['R2b', 'P-']] : [['P+', 'A+'], ['A-', 'R1a'], ['R1a', 'R2a'], ['R1b', 'R2b'], ['R2b', 'P-']];
    var VOLT = SER ? [['V+', 'R1a'], ['V-', 'R2b']] : [['V+', 'R2a'], ['V-', 'R1b']];
    function has(list) { var s = same(); return list.every(function (p) { return s(p[0], p[1]); }); }
    function add(list) { list.forEach(function (p) { if (!same()(p[0], p[1])) B.addWire(p[0], p[1]); }); }
    function rowAt(v) { return st.rows.some(function (r) { return r.s === v; }); }
    var inv = 1 / 100 + 1 / 220, RT = SER ? 320 : 1 / inv;
    function rec(v) {
      return {
        title: 'Supply ' + v + ' V: record', el: '#' + P + '-record',
        text: (v === 2 ? 'With the supply at 2 V, read' : 'Raise the supply to ' + v + ' V with ▲, then read') + ' the voltmeter and the ammeter and press Record.',
        tip: 'Each row needs a new supply setting. The ammeter reads mA: divide by 1000 for amperes.',
        done: function () { return rowAt(v); },
        solve: async function () { if (!st.on) B.setOn(true); B.setV(v); await G.sleep(80); B.record(); }
      };
    }
    var tasks = [
      { title: SER ? 'Wire R₁ and R₂ in series' : 'Wire R₁ and R₂ in parallel', el: '#' + P + '-rig-frame',
        text: SER ? 'Connect supply + to ammeter +, ammeter − to R₁, R₁ to R₂ end to end, and R₂ back to supply −.' : 'Connect supply + to ammeter +, ammeter − to R₁, join both left ends and both right ends of R₁ and R₂, and the right junction back to supply −.',
        tip: SER ? 'In series all the current passes through R₁ and then R₂: one single loop.' : 'In parallel R₁ and R₂ share both ends, side by side: the current divides at the junction.',
        done: function () { return has(LOOP) || (st.on && st.ok); },
        solve: function () { add(LOOP); } },
      { title: 'Connect the voltmeter', el: '#' + P + '-rig-frame',
        text: SER ? 'Connect the voltmeter across both resistors together: + to the free end of R₁, − to the free end of R₂.' : 'Connect the voltmeter across the parallel pair: + to the left junction, − to the right junction.',
        tip: 'The voltmeter always goes in parallel, never in the loop.',
        done: function () { return (has(LOOP) && has(VOLT)) || (st.on && st.ok); },
        solve: function () { add(LOOP); add(VOLT); } },
      { title: 'Switch on at 2 V', el: '#' + P + '-rig-frame',
        text: 'Set the supply to 2 V and switch it ON. The message under the bench confirms a correct circuit.',
        tip: 'A warning names the faulty wire: switch off and fix it.',
        done: function () { return st.on && st.ok; },
        solve: function () { B.setV(2); B.setOn(true); } },
      rec(2), rec(4), rec(6), rec(8), rec(10),
      { title: 'R₁ and R₂', el: '#' + P + '-in-R1',
        text: 'Switch the supply off and type the labelled values of R₁ and R₂ in Ω.',
        tip: 'R₁ is brown-black-brown (100 Ω), R₂ is red-red-brown (220 Ω).',
        done: function () { return near(val(B.IN.R1), 100, .001) && near(val(B.IN.R2), 220, .001); },
        solve: function () { B.setOn(false); G.type(B.IN.R1, 100); G.type(B.IN.R2, 220); } }
    ];
    if (!SER) tasks.push({ title: 'Sum of the reciprocals', el: '#par-in-inv',
      text: 'Work out 1/Rp = 1/R₁ + 1/R₂ in 1/Ω.',
      tip: 'Take each reciprocal first, then add: 1/100 + 1/220.',
      done: function () { return near(val(B.IN.inv), inv, .005); },
      solve: function () { G.type(B.IN.inv, num(inv, 6)); } });
    tasks.push(
      { title: 'Theoretical R' + sub, el: '#' + P + '-in-RT',
        text: SER ? 'Work out the theoretical resistance in series, Rs = R₁ + R₂.' : 'Invert the sum of the reciprocals to get the theoretical Rp.',
        tip: SER ? 'In series the resistances simply add.' : 'Rp = 1 ÷ (1/Rp). It is smaller than the smaller resistor.',
        done: function () { return near(val(B.IN.RT), RT, SER ? .002 : .005); },
        solve: function () { G.type(B.IN.RT, num(RT, 2)); } },
      { title: 'Experimental R' + sub, el: '#' + P + '-in-RE',
        text: 'Type the mean of the R = V/I column of the table.',
        tip: 'Add the R values and divide by the number of rows.',
        done: function () { return near(val(B.IN.RE), B.meanR(), .004); },
        solve: function () { G.type(B.IN.RE, num(B.meanR(), 2)); } },
      { title: 'Percentage error', el: '#' + P + '-in-pe',
        text: 'Work out % error = |experimental − theoretical| ÷ theoretical × 100.',
        tip: 'Use the two values you just typed.',
        done: function () { var e = val(B.IN.RE), t = val(B.IN.RT); return isFinite(e) && isFinite(t) && Math.abs(val(B.IN.pe) - Math.abs(e - t) / t * 100) <= .15; },
        solve: function () { var e = val(B.IN.RE), t = val(B.IN.RT); G.type(B.IN.pe, num(Math.abs(e - t) / t * 100, 2)); } },
      { title: 'Check the calculation', el: '#' + P + '-check',
        text: 'Press Check to compare your answers with the table and the labels.',
        tip: 'Fields marked in red need another look: the message explains why.',
        done: function () { return /\bok\b/.test(document.getElementById(P + '-chk').className); },
        solve: function () { B.check(); } });
    G.register({ view: P + '-practical', replace: '#' + P + '-tut', reset: B.reset, tasks: tasks });
  }
  lab('ser', L.SERB); lab('par', L.PARB);
})();

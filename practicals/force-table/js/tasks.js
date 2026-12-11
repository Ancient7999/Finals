/* Force table guided tasks (../guided-tasks.js), following the lab manual method */
(function () {
  var L = window.SOL, G = window.GuidedTasks;
  if (!L || !G || !L.FT || !L.LAB) return;
  var FT = L.FT, BD = L.BD, A = L.LAB, num = G.num, val = G.val;
  var IN = A.IN, g = FT.G;
  function rec() { return A.st.rec; }
  function abs(a, b, t) { return isFinite(a) && Math.abs(a - b) <= t; }
  function fg() { var l = BD.lrRead(); return l != null ? l * BD.scale() : null; }
  function load(i, grams) { var left = grams; FT.SLOTS.forEach(function (s) { while (left >= s && FT.slotTotal(i) + s <= FT.MAXSLOT) { FT.addMass(i, s); left -= s; } }); }
  function clear(i) { while (FT.st.stack[i].length) FT.liftTop(i); }
  function balance() {
    var s = FT.st, m1 = FT.massKg(0), m2 = FT.massKg(1), F1 = m1 * g, F2 = m2 * g;
    var d = ((s.a[1] - s.a[0]) % 360 + 360) % 360, sg = d <= 180 ? 1 : -1, th = d <= 180 ? d : 360 - d, t = th * Math.PI / 180;
    var FR = Math.sqrt(F1 * F1 + F2 * F2 + 2 * F1 * F2 * Math.cos(t)), al = Math.atan2(F2 * Math.sin(t), F1 + F2 * Math.cos(t)) * 180 / Math.PI;
    var ang = Math.round(((s.a[0] + sg * al + 180) % 360 + 360) % 360), grams = Math.round((FR / g - .05) * 100) * 10;
    FT.setAngle(2, ang); clear(2); load(2, grams);
    if (FT.balanced()) return;
    for (var da = -2; da <= 2; da++) for (var dm = -20; dm <= 20; dm += 10) {
      FT.setAngle(2, (ang + da + 360) % 360); clear(2); load(2, grams + dm);
      if (FT.balanced()) return;
    }
  }
  function draw() { var r = rec(), sc = BD.scale(); return { l1: BD.r1(r.F[0] / sc), l2: BD.r1(r.F[1] / sc), th: r.th }; }
  G.register({
    view: 'ft-practical', replace: '#ft-tut', reset: function () { A.reset(); },
    tasks: [
      { title: 'Level the table', el: '#ft-frame',
        text: 'Turn the levelling screws until the bubble of the spirit level sits in the inner circle.',
        tip: 'The bubble floats to the high side: lower the screw on that side, or raise the low one.',
        done: function () { return FT.level(); },
        solve: function () { var s = FT.st; for (var i = 0; i < 3; i++) s.h[i] = 0; FT.turnScrew(0, 0); } },
      { title: 'Load F₁ at 0°', el: '#ft-rows',
        text: 'Keep the F₁ pulley at 0° and add slotted masses to its hanger (for example 100 g and 50 g).',
        tip: 'The hanger itself is 50 g, so m₁ = 0.05 kg + the slotted masses.',
        done: function () { return FT.st.stack[0].length > 0; },
        solve: function () { FT.addMass(0, 100); FT.addMass(0, 50); } },
      { title: 'Set and load F₂', el: '#ft-rows',
        text: 'Move the F₂ pulley to a new angle (for example 60°) and add slotted masses to its hanger.',
        tip: 'Drag the pulley round the rim or use the ±10 and ±1 buttons. The angle between F₁ and F₂ is θ.',
        done: function () { return FT.st.stack[1].length > 0 && FT.st.a[1] !== 120; },
        solve: function () { FT.setAngle(1, 60); FT.addMass(1, 200); } },
      { title: 'Find the equilibrant', el: '#ft-frame',
        text: 'Move F₃ and change its mass until the ring sits centred round the pin without touching it: the lamp lights.',
        tip: 'F₃ goes roughly opposite the pull of F₁ and F₂ together. Small steps: 1° turns and 10 g or 20 g masses.',
        done: function () { return FT.level() && FT.balanced() && FT.st.stack[0].length > 0 && FT.st.stack[1].length > 0; },
        solve: balance },
      { title: 'Record the reading', el: '#ft-record',
        text: 'With the table level and the ring balanced, press Record the reading.',
        tip: 'The masses and angles go into the observation table.',
        done: function () { return !!rec(); },
        solve: function () { A.record(); } },
      { title: 'Draw F₁ to scale', el: '#ft-board-frame',
        text: 'On the drawing board, draw F₁ from the origin along the baseline, with its length set by the scale.',
        tip: function () { return 'Length = force ÷ scale' + (rec() ? ': ' + num(rec().F[0], 2) + ' ÷ ' + BD.scale() + ' cm.' : '.'); },
        done: function () { return !!rec() && abs(BD.bd.l1, draw().l1, .1); },
        solve: function () { BD.set({ l1: draw().l1 }); } },
      { title: 'Draw F₂ head to tail', el: '#ft-board-frame',
        text: 'From the tip of F₁, draw F₂ to scale at the angle θ to the baseline direction.',
        tip: 'Put the protractor on the tip of F₁, its zero along the baseline.',
        done: function () { var d = rec() && draw(); return !!d && abs(BD.bd.l2, d.l2, .1) && abs(BD.bd.th, d.th, 1); },
        solve: function () { var d = draw(); BD.set({ prot: true, th: d.th, l2: d.l2 }); } },
      { title: 'Close and measure the resultant', el: '#ft-board-frame',
        text: 'Draw the line from the origin to the tip of F₂, then lay the ruler along it and read its length.',
        tip: 'The resultant runs from 0 to the tip of F₂. F(graph) = length × scale.',
        done: function () { return fg() != null; },
        solve: function () { BD.closeR(); BD.set({ ruler: BD.rGeom().ang }); } },
      { title: 'F₁, F₂ and θ', el: '#in-F1',
        text: 'Work out F₁ = m₁g and F₂ = m₂g in newtons, and the angle θ between them.',
        tip: 'Masses in kg, including the 50 g hanger, times 9.8. θ is the difference of the two pulley positions.',
        done: function () { var r = rec(); return !!r && abs(val(IN.F1), r.F[0], .011) && abs(val(IN.F2), r.F[1], .011) && abs(val(IN.th), r.th, .5); },
        solve: function () { var r = rec(); G.type(IN.F1, num(r.F[0], 2)); G.type(IN.F2, num(r.F[1], 2)); G.type(IN.th, r.th); } },
      { title: 'Resultant by formula', el: '#in-FR',
        text: 'Work out F(R) = √(F₁² + F₂² + 2F₁F₂ cos θ) in newtons.',
        tip: 'Use cos θ in degree mode, then take the square root of the sum.',
        done: function () { var r = rec(), a = val(IN.F1), b = val(IN.F2), t = val(IN.th) * Math.PI / 180, f = Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(t)); return !!r && (abs(val(IN.FR), f, .015) || abs(val(IN.FR), r.FR, .015)); },
        solve: function () { var a = val(IN.F1), b = val(IN.F2), t = val(IN.th) * Math.PI / 180; G.type(IN.FR, num(Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(t)), 2)); } },
      { title: 'Experimental and graphical resultants', el: '#in-FE',
        text: 'Type F(E) = m₃g from the equilibrant and F(G) from the drawing (length × scale).',
        tip: 'The equilibrant is equal and opposite to the resultant, so its weight is the experimental resultant.',
        done: function () { var r = rec(), f = fg(); return !!r && f != null && abs(val(IN.FE), r.FE, .011) && abs(val(IN.FG), f, .011); },
        solve: function () { G.type(IN.FE, num(rec().FE, 2)); G.type(IN.FG, num(fg(), 2)); } },
      { title: 'Percentage differences', el: '#in-e1',
        text: 'Work out the % difference of F(E) and of F(G) from F(R).',
        tip: '% difference = |F − F(R)| ÷ F(R) × 100.',
        done: function () { var R = val(IN.FR); return abs(val(IN.e1), Math.abs(val(IN.FE) - R) / R * 100, .03) && abs(val(IN.e2), Math.abs(val(IN.FG) - R) / R * 100, .03); },
        solve: function () { var R = val(IN.FR); G.type(IN.e1, num(Math.abs(val(IN.FE) - R) / R * 100, 2)); G.type(IN.e2, num(Math.abs(val(IN.FG) - R) / R * 100, 2)); } },
      { title: 'Check the calculation', el: '#ft-check',
        text: 'Press Check to compare your answers with the readings and the drawing.',
        tip: 'Fields marked in red need another look: the message explains why.',
        done: function () { return /\bok\b/.test(document.getElementById('ft-chk').className); },
        solve: function () { document.getElementById('ft-check').click(); } }
    ]
  });
})();

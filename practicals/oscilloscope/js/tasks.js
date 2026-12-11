/* Oscilloscope (CRO) guided tasks (../guided-tasks.js), following the lab manual method */
(function () {
  var D = window.GuidedHook, G = window.GuidedTasks;
  if (!D || !G) return;
  var S = D.S, num = G.num, val = G.val, near = G.near;
  function field(k) { return '.calc-field[data-key="' + k + '"] input'; }
  function T() { return D.periodMs(); }
  function unit() { var u = document.getElementById('in-tunit'); return u ? u.value : 'ms'; }
  var pressed = false;
  var bc = document.getElementById('btn-check'); if (bc) bc.addEventListener('click', function () { pressed = true; });
  G.register({
    view: 'practical', mount: '#btn-reset-lab', mountAfter: true,
    reset: function () {
      Object.assign(S, D.LAB); S.vdiv = 2; S.tdiv = 0.1; S.wave = 'tri';
      document.querySelectorAll('#calc-panel input').forEach(function (i) { i.value = ''; });
      var u = document.getElementById('in-tunit'); if (u) u.value = 'ms';
      var fb = document.getElementById('fb-calc'); if (fb) { fb.className = 'calc-feedback'; fb.textContent = ''; }
      document.querySelectorAll('#calc-panel .calc-field').forEach(function (f) { f.classList.remove('ok', 'bad'); });
      D.onSettingsChanged();
    },
    tasks: [
      { title: 'Choose the waveform', el: '.wave-btn[data-wave="sine"]',
        text: 'On the signal generator, switch the waveform to sine.',
        tip: 'The waveform buttons sit on the generator panel, beside its amplitude and frequency knobs.',
        done: function () { return S.wave === 'sine'; },
        solve: function () { document.querySelector('.wave-btn[data-wave="sine"]').click(); } },
      { title: 'Adjust VOLTS/DIV', el: '#knobs-scope',
        text: 'The trace is too small to read. Turn VOLTS/DIV until the peak-to-peak height covers 4 to 8 divisions.',
        tip: 'A smaller V/div makes the trace taller. The screen is 8 divisions high.',
        done: function () { var y = D.readY(); return y >= 4 && y <= 8; },
        solve: function () {
          var s = D.vdivSteps.filter(function (v) { var y = S.vpp / v; return y >= 4 && y <= 8; });
          S.vdiv = s[s.length - 1]; D.onSettingsChanged();
        } },
      { title: 'Adjust TIME/DIV', el: '#knobs-scope',
        text: 'Only part of a cycle shows. Turn TIME/DIV until one full cycle covers 4 to 10 divisions.',
        tip: 'A larger time/div squeezes more of the wave onto the screen. The screen is 10 divisions wide.',
        done: function () { var x = D.readX(); return x >= 4 && x <= 10; },
        solve: function () {
          var s = D.tdivSteps.filter(function (t) { var x = T() / t; return x >= 4 && x <= 10; });
          S.tdiv = s[0]; D.onSettingsChanged();
        } },
      { title: 'Peak-to-peak voltage', el: field('vpp'),
        text: 'Count the vertical divisions Y from trough to peak and work out Vpp = Y × VOLTS/DIV.',
        tip: function () { return 'Y = ' + num(D.readY(), 2) + ' div and VOLTS/DIV = ' + num(S.vdiv, 3) + ' V.'; },
        done: function () { return near(val(field('vpp')), S.vpp, .02); },
        solve: function () { G.type(field('vpp'), num(S.vpp, 3)); } },
      { title: 'Amplitude', el: field('a'),
        text: 'Work out the amplitude A = Vpp ÷ 2.',
        tip: 'The amplitude is measured from the centre line to a peak, so it is half of Vpp.',
        done: function () { return near(val(field('a')), S.vpp / 2, .02); },
        solve: function () { G.type(field('a'), num(S.vpp / 2, 3)); } },
      { title: 'Period', el: field('tms'),
        text: 'Count the horizontal divisions X for one cycle and work out T = X × TIME/DIV.',
        tip: function () { return 'X = ' + num(D.readX(), 2) + ' div and TIME/DIV = ' + num(S.tdiv, 3) + ' ms. Keep the unit box on ms.'; },
        done: function () { return near(val(field('tms')), unit() === 's' ? T() / 1000 : T(), .02); },
        solve: function () { var u = document.getElementById('in-tunit'); if (u) u.value = 'ms'; G.type(field('tms'), num(T(), 4)); } },
      { title: 'Frequency', el: field('f'),
        text: 'Work out the frequency f = 1 ÷ T, with T in seconds.',
        tip: 'Convert T from ms to s first (divide by 1000), then take 1 ÷ T to get f in Hz.',
        done: function () { return near(val(field('f')), S.freq, .02); },
        solve: function () { G.type(field('f'), num(S.freq, 4)); } },
      { title: 'Check the answers', el: '#btn-check',
        text: 'Press Check to compare your answers with the signal on the screen.',
        tip: 'Each box turns green when it matches within 2%.',
        start: function () { pressed = false; },
        done: function () { var fb = document.getElementById('fb-calc'); return pressed && !!fb && /\bok\b/.test(fb.className); },
        solve: function () { document.getElementById('btn-check').click(); } }
    ]
  });
})();

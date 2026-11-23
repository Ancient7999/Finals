/* Figures, theory explorers, worked examples and MCQs for both combinations */
(function (L) {
  'use strict';
  const { el, txt, $, C, F_HEAD, F_BODY } = L;
  const T = (g, x, y, s, o) => txt(g, x, y, s, Object.assign({ 'font-family': F_BODY, 'font-size': 14, fill: C.ink2 }, o || {}));
  const W = (g, d, o) => el('path', Object.assign({ d, fill: 'none', stroke: C.ink, 'stroke-width': 2.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, o || {}), g);
  const SY = {
    cell(g, x, y) { W(g, `M${x - 5} ${y - 16} L${x - 5} ${y + 16}`); W(g, `M${x + 5} ${y - 8} L${x + 5} ${y + 8}`, { 'stroke-width': 4 }); T(g, x - 16, y - 18, '+', { 'font-size': 14, fill: C.bad, 'font-weight': 700 }); },
    meter(g, x, y, ch, col) { el('circle', { cx: x, cy: y, r: 16, fill: 'var(--card)', stroke: C.ink, 'stroke-width': 2.2 }, g); T(g, x, y + 6, ch, { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: col || C.ink, 'font-family': F_HEAD }); },
    res(g, x, y, lab, col) { const p = []; for (let k = 0; k <= 6; k++) p.push(`${x - 21 + k * 7} ${y + (k === 0 || k === 6 ? 0 : k % 2 ? -9 : 9)}`); W(g, 'M' + p.join(' L'), col ? { stroke: col } : null); if (lab) T(g, x, y - 16, lab, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, 'font-style': 'italic', fill: col || C.ink }); },
    dot(g, x, y) { el('circle', { cx: x, cy: y, r: 3.6, fill: C.ink }, g); }
  };
  /* schematic: supply along the bottom, ammeter on the left side, the pair along the top, voltmeter above it */
  function schem(g, ser, x, y, w, h, o) {
    o = o || {}; const xl = x, xr = x + w, yt = y + 60, yb = y + h, xm = (xl + xr) / 2;
    W(g, `M${xl} ${yb} L${xm - 5} ${yb} M${xm + 5} ${yb} L${xr} ${yb} L${xr} ${yt}`); SY.cell(g, xm, yb);
    W(g, `M${xl} ${yb} L${xl} ${(yt + yb) / 2 + 16} M${xl} ${(yt + yb) / 2 - 16} L${xl} ${yt}`); SY.meter(g, xl, (yt + yb) / 2, 'A', C.acc2);
    let ja, jb;
    if (ser) {
      const a = xl + w * .3, b = xl + w * .7;
      W(g, `M${xl} ${yt} L${a - 21} ${yt} M${a + 21} ${yt} L${b - 21} ${yt} M${b + 21} ${yt} L${xr} ${yt}`);
      SY.res(g, a, yt, 'R₁', o.c1); SY.res(g, b, yt, 'R₂', o.c2); ja = xl + w * .12; jb = xl + w * .88;
    } else {
      ja = xl + w * .2; jb = xl + w * .8; const y1 = yt - 26, y2 = yt + 26;
      W(g, `M${xl} ${yt} L${ja} ${yt} M${jb} ${yt} L${xr} ${yt} M${ja} ${y1} L${ja} ${y2} M${jb} ${y1} L${jb} ${y2}`);
      W(g, `M${ja} ${y1} L${xm - 21} ${y1} M${xm + 21} ${y1} L${jb} ${y1} M${ja} ${y2} L${xm - 21} ${y2} M${xm + 21} ${y2} L${jb} ${y2}`);
      SY.res(g, xm, y1, '', o.c1); SY.res(g, xm, y2, '', o.c2);
      T(g, xm + 30, y1 + 5, 'R₁', { 'font-size': 15, 'font-weight': 700, 'font-style': 'italic', fill: o.c1 || C.ink }); T(g, xm + 30, y2 + 5, 'R₂', { 'font-size': 15, 'font-weight': 700, 'font-style': 'italic', fill: o.c2 || C.ink });
    }
    const yv = y + 2, vt = ser ? yt : yt - 26;
    W(g, `M${ja} ${ser ? yt : yt} L${ja} ${yv} L${xm - 16} ${yv} M${xm + 16} ${yv} L${jb} ${yv} L${jb} ${ser ? yt : yt}`, { stroke: C.aqua2 }); SY.meter(g, xm, yv, 'V', C.aqua2);
    SY.dot(g, ja, yt); SY.dot(g, jb, yt); void vt;
    return { yt, yb, xm, ja, jb };
  }
  L.RSPFIG = { SY, schem, T, W };

  /* example values: R1 = 100 Ω and R2 = 220 Ω labelled, readings consistent with small scatter */
  const EX = {
    ser: [[2, 1.98, 0.00618], [4, 3.96, 0.01235], [6, 5.95, 0.01852], [8, 7.92, 0.02473], [10, 9.91, 0.03088]],
    par: [[2, 1.92, 0.02797], [4, 3.83, 0.05591], [6, 5.75, 0.08378], [8, 7.66, 0.11178], [10, 9.58, 0.13962]]
  };
  ['ser', 'par'].forEach(P => {
    const ser = P === 'ser', sub = ser ? 's' : 'p';
    /* aim figure: both circuits */
    (function aim() {
      const s = $(P + '-aim-fig'); if (!s) return; const g = el('g', null, s);
      schem(g, true, 60, 30, 300, 220, { c1: C.acc, c2: C.acc }); schem(g, false, 450, 30, 300, 220, { c1: C.aqua2, c2: C.aqua2 });
      T(g, 210, 290, 'Series: R_s = R₁ + R₂', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600, fill: C.acc2 });
      T(g, 600, 290, 'Parallel: 1/R_p = 1/R₁ + 1/R₂', { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600, fill: C.aqua2 });
    })();
    /* theory explorer: change R2 and the supply, watch the shares */
    (function explorer() {
      const s = $(P + '-th-svg'), r2 = $(P + '-th-r2'), vs = $(P + '-th-v'), out = $(P + '-th-out'); if (!s) return;
      function draw() {
        const R1 = 100, R2 = +r2.value, V = +vs.value; $(P + '-th-r2v').textContent = R2 + ' Ω'; $(P + '-th-vv').textContent = V + ' V';
        s.innerHTML = ''; const g = el('g', null, s);
        schem(g, ser, 50, 20, 300, 200, { c1: C.acc, c2: C.aqua2 });
        const Rq = ser ? R1 + R2 : 1 / (1 / R1 + 1 / R2), I = V / Rq;
        const bx = 420, bw = 300;
        if (ser) {
          const V1 = I * R1, V2 = I * R2;
          T(g, bx, 46, 'Voltage shares (same current)', { 'font-weight': 700, fill: C.ink });
          el('rect', { x: bx, y: 62, width: bw * V1 / V, height: 34, fill: C.acc, rx: 4 }, g); el('rect', { x: bx + bw * V1 / V, y: 62, width: bw * V2 / V, height: 34, fill: C.aqua2, rx: 4 }, g);
          T(g, bx, 120, `V₁ = ${V1.toFixed(2)} V`, { fill: C.acc2, 'font-weight': 700 }); T(g, bx + bw, 120, `V₂ = ${V2.toFixed(2)} V`, { fill: C.aqua2, 'font-weight': 700, 'text-anchor': 'end' });
          T(g, bx, 160, `I = ${(I * 1000).toFixed(1)} mA through both`, { fill: C.ink2 }); T(g, bx, 186, `R_s = ${Rq.toFixed(0)} Ω`, { fill: C.ink, 'font-weight': 700 });
          out.innerHTML = `I = V ÷ (R₁ + R₂) = ${V} ÷ ${Rq.toFixed(0)} = ${(I * 1000).toFixed(1)} mA. V₁ = I R₁ = ${V1.toFixed(2)} V and V₂ = I R₂ = ${V2.toFixed(2)} V; V₁ + V₂ = ${V} V. The larger resistor takes the larger share.`;
        } else {
          const I1 = V / R1, I2 = V / R2;
          T(g, bx, 46, 'Current shares (same voltage)', { 'font-weight': 700, fill: C.ink });
          el('rect', { x: bx, y: 62, width: bw * I1 / I, height: 34, fill: C.acc, rx: 4 }, g); el('rect', { x: bx + bw * I1 / I, y: 62, width: bw * I2 / I, height: 34, fill: C.aqua2, rx: 4 }, g);
          T(g, bx, 120, `I₁ = ${(I1 * 1000).toFixed(1)} mA`, { fill: C.acc2, 'font-weight': 700 }); T(g, bx + bw, 120, `I₂ = ${(I2 * 1000).toFixed(1)} mA`, { fill: C.aqua2, 'font-weight': 700, 'text-anchor': 'end' });
          T(g, bx, 160, `V = ${V} V across each branch`, { fill: C.ink2 }); T(g, bx, 186, `R_p = ${Rq.toFixed(1)} Ω (below ${Math.min(R1, R2)} Ω)`, { fill: C.ink, 'font-weight': 700 });
          out.innerHTML = `I₁ = V ÷ R₁ = ${(I1 * 1000).toFixed(1)} mA and I₂ = V ÷ R₂ = ${(I2 * 1000).toFixed(1)} mA, so I = ${(I * 1000).toFixed(1)} mA and R<sub>p</sub> = V ÷ I = ${Rq.toFixed(1)} Ω. The smaller resistor takes the larger current.`;
        }
      }
      r2.addEventListener('input', draw); vs.addEventListener('input', draw); draw();
    })();
    /* colour code */
    (function bands() {
      const s = $(P + '-th-bands'); if (!s) return; const g = el('g', null, s);
      const raw = L.raw, BC = { brown: raw('#6b3a1c'), black: raw('#151515'), red: raw('#b8261e'), gold: raw('#c9a24a') };
      [[100, ['brown', 'black', 'brown', 'gold'], '1  0  × 10¹  ± 5 %  →  100 Ω', 'res'], [220, ['red', 'red', 'brown', 'gold'], '2  2  × 10¹  ± 5 %  →  220 Ω', 'res2']].forEach(([v, b, cap, gr], i) => {
        const y = 40 + i * 92;
        el('line', { x1: 20, y1: y, x2: 300, y2: y, stroke: raw('#9aa0a6'), 'stroke-width': 3 }, g);
        el('rect', { x: 90, y: y - 20, width: 140, height: 40, rx: 16, fill: i ? raw('#a9c3d6') : raw('#dcc7a0'), stroke: i ? raw('#7b9bb3') : raw('#b89c6d') }, g);
        [[108, 10], [134, 10], [158, 10], [204, 9]].forEach(([x, w], k) => el('rect', { x, y: y - 20, width: w, height: 40, fill: BC[b[k]] }, g));
        T(g, 330, y + 5, cap, { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
      });
    })();
    /* supply internal resistance */
    (function internal() {
      const s = $(P + '-th-int'); if (!s) return; const g = el('g', null, s);
      el('rect', { x: 40, y: 40, width: 220, height: 170, rx: 8, fill: C.accPale || 'var(--acc-pale)', stroke: C.acc3, 'stroke-dasharray': '6 4' }, g);
      T(g, 150, 32, 'real supply', { 'text-anchor': 'middle', 'font-size': 13.5, fill: C.acc2, 'font-weight': 600 });
      W(g, 'M90 109 L90 70 L180 70 M90 141 L90 180 L300 180'); el('g', null, g);
      W(g, 'M74 109 L106 109'); W(g, 'M82 141 L98 141', { 'stroke-width': 4 }); T(g, 56, 130, 'E', { 'font-style': 'italic', 'font-weight': 700, 'font-size': 17, 'text-anchor': 'middle' });
      SY.res(g, 201, 70, ''); W(g, 'M222 70 L300 70'); T(g, 201, 56, 'r', { 'font-style': 'italic', 'font-weight': 700, 'font-size': 16, 'text-anchor': 'middle' });
      W(g, 'M300 70 L420 70 L420 104 M420 146 L420 180 L300 180');
      const p = []; for (let k = 0; k <= 6; k++) p.push(`${420 + (k === 0 || k === 6 ? 0 : k % 2 ? 9 : -9)} ${104 + k * 7}`); W(g, 'M' + p.join(' L'));
      T(g, 444, 130, 'R', { 'font-style': 'italic', 'font-weight': 700, 'font-size': 16 });
      [[300, 70], [300, 180]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 4.5, fill: 'var(--card)', stroke: C.ink, 'stroke-width': 2 }, g));
      W(g, 'M300 84 L300 166', { stroke: C.aqua2, 'stroke-dasharray': '4 4', 'stroke-width': 1.6 });
      T(g, 310, 130, 'V = E − I r', { 'font-size': 14.5, fill: C.aqua2, 'font-weight': 700 });
    })();
    /* equipment and symbols */
    (function symbols() {
      const raw = L.raw;
      const eq = [
        g => { el('rect', { x: 22, y: 8, width: 76, height: 44, rx: 5, fill: raw('#2b2830'), stroke: raw('#141218') }, g); el('rect', { x: 30, y: 15, width: 34, height: 14, rx: 2, fill: raw('#120e0b') }, g); T(g, 47, 26, '6.0', { 'font-size': 10, 'text-anchor': 'middle', fill: raw('#ffb066') }); el('circle', { cx: 80, cy: 22, r: 7, fill: raw('#55515c') }, g); el('circle', { cx: 40, cy: 42, r: 4, fill: raw('#c0392b') }, g); el('circle', { cx: 58, cy: 42, r: 4, fill: raw('#111111') }, g); },
        g => { el('rect', { x: 26, y: 4, width: 68, height: 52, rx: 6, fill: raw('#2e2b33') }, g); el('rect', { x: 31, y: 8, width: 58, height: 34, rx: 3, fill: raw('#f7f1e1') }, g); el('path', { d: 'M38 34 A 24 24 0 0 1 82 34', fill: 'none', stroke: raw('#333333') }, g); el('line', { x1: 60, y1: 38, x2: 73, y2: 18, stroke: raw('#111111'), 'stroke-width': 1.4 }, g); T(g, 60, 52, 'V', { 'font-size': 9, 'text-anchor': 'middle', 'font-weight': 700, fill: raw('#e9e5ee') }); },
        g => { el('rect', { x: 26, y: 4, width: 68, height: 52, rx: 6, fill: raw('#2e2b33') }, g); el('rect', { x: 31, y: 8, width: 58, height: 34, rx: 3, fill: raw('#f7f1e1') }, g); el('path', { d: 'M38 34 A 24 24 0 0 1 82 34', fill: 'none', stroke: raw('#333333') }, g); el('line', { x1: 60, y1: 38, x2: 50, y2: 17, stroke: raw('#111111'), 'stroke-width': 1.4 }, g); T(g, 60, 52, 'mA', { 'font-size': 9, 'text-anchor': 'middle', 'font-weight': 700, fill: raw('#e9e5ee') }); },
        g => { el('line', { x1: 10, y1: 30, x2: 110, y2: 30, stroke: raw('#9aa0a6'), 'stroke-width': 2 }, g); el('rect', { x: 36, y: 20, width: 48, height: 20, rx: 8, fill: raw('#dcc7a0'), stroke: raw('#b89c6d') }, g); [44, 52, 60].forEach((x, i) => el('rect', { x, y: 20, width: 4, height: 20, fill: [raw('#6b3a1c'), raw('#151515'), raw('#6b3a1c')][i] }, g)); el('rect', { x: 72, y: 20, width: 4, height: 20, fill: raw('#c9a24a') }, g); }
      ];
      const sy = [g => { W(g, 'M10 30 L55 30 M65 30 L110 30'); SY.cell(g, 60, 30); }, g => { W(g, 'M10 30 L44 30 M76 30 L110 30'); SY.meter(g, 60, 30, 'V', C.aqua2); }, g => { W(g, 'M10 30 L44 30 M76 30 L110 30'); SY.meter(g, 60, 30, 'A', C.acc2); }, g => { W(g, 'M10 30 L39 30 M81 30 L110 30'); SY.res(g, 60, 30, ''); }];
      eq.forEach((f, i) => { const s = $(`${P}-eq-${i}`); if (s) f(el('g', null, s)); }); sy.forEach((f, i) => { const s = $(`${P}-sy-${i}`); if (s) f(el('g', null, s)); });
    })();
    const rows = EX[P].map(([s, v, i]) => ({ s, v, i, R: v / i }));
    const RE = rows.reduce((a, r) => a + r.R, 0) / rows.length, RT = ser ? 320 : 1 / (1 / 100 + 1 / 220);
    /* method step figure */
    (function stepFig() {
      const s = $(P + '-step-svg'); if (!s) return;
      const caps = ser ? ['R₁ and R₂ end to end in one loop with the ammeter; the voltmeter joins the free ends of the pair.', `Switched on at 2 V: the ammeter gives the current through both resistors, ${(rows[0].i * 1000).toFixed(2)} mA, and the voltmeter the V across the pair, ${rows[0].v.toFixed(2)} V.`, 'Each new supply setting, 2 to 10 V, gives one more row of V and I.']
        : ['R₁ and R₂ side by side between two junctions; the ammeter before the junction carries the total current; the voltmeter is across the pair.', `Switched on at 2 V: the ammeter gives the total current, ${(rows[0].i * 1000).toFixed(1)} mA, and the voltmeter the V across both branches, ${rows[0].v.toFixed(2)} V.`, 'Each new supply setting, 2 to 10 V, gives one more row of V and I.'];
      function draw(i) {
        s.innerHTML = ''; const g = el('g', null, s); schem(g, ser, 110, 40, 300, 240, { c1: C.acc, c2: C.aqua2 });
        if (i >= 1) { T(g, 60, 200, `I = ${(rows[0].i * 1000).toFixed(ser ? 2 : 1)} mA`, { 'font-size': 15, fill: C.acc2, 'font-weight': 700, 'text-anchor': 'end' }); T(g, 300, 30, `V = ${rows[0].v.toFixed(2)} V`, { 'font-size': 15, fill: C.aqua2, 'font-weight': 700 }); }
        if (i === 2) T(g, 120, 340, 'supply: 2 → 4 → 6 → 8 → 10 V', { 'font-size': 15, fill: C.ink, 'font-weight': 600 });
      }
      L.methodSteps($(P + '-steps'), $(P + '-step-cap'), draw, caps);
    })();
    /* worked example */
    (function example() {
      const tb = document.querySelector(`#${P}-ex-table tbody`); if (!tb) return;
      tb.innerHTML = rows.map(r => `<tr><td>${r.s}</td><td>${r.v.toFixed(2)}</td><td>${r.i.toFixed(5)}</td><td class="calc-c">${r.R.toFixed(2)}</td></tr>`).join('');
      const REr = +RE.toFixed(ser ? 1 : 2), pe = Math.abs(REr - RT) / RT * 100;
      $(P + '-ex-calc').innerHTML = `
        <div class="calc-step"><span class="cs-n">1</span><span class="sub">Labelled values</span><span class="eq-line">R<sub>1</sub> = <b>100 Ω</b> (brown-black-brown-gold) &nbsp;·&nbsp; R<sub>2</sub> = <b>220 Ω</b> (red-red-brown-gold)</span></div>
        ${ser ? `<div class="calc-step"><span class="cs-n">2</span><span class="sub">Theoretical value, series</span><span class="eq-line">R<sub>s</sub> = R<sub>1</sub> + R<sub>2</sub> = 100 + 220 = <b>320 Ω</b></span></div>`
        : `<div class="calc-step"><span class="cs-n">2</span><span class="sub">Theoretical value, parallel</span><span class="eq-line">1/R<sub>p</sub> = 1/100 + 1/220 = 0.010000 + 0.004545 = 0.014545 /Ω &nbsp;→&nbsp; R<sub>p</sub> = 1 ÷ 0.014545 = <b>${RT.toFixed(2)} Ω</b></span></div>`}
        <div class="calc-step"><span class="cs-n">3</span><span class="sub">Experimental value: the mean of V/I</span><span class="eq-line">R<sub>${sub}</sub> = (${rows.map(r => r.R.toFixed(2)).join(' + ')}) ÷ 5 = <b>${REr.toFixed(ser ? 1 : 2)} Ω</b></span></div>
        <div class="calc-step result"><span class="cs-n">✓</span><span class="sub">Percentage error</span><span class="eq-line">|${REr.toFixed(ser ? 1 : 2)} − ${RT.toFixed(ser ? 0 : 2)}| ÷ ${RT.toFixed(ser ? 0 : 2)} × 100 = <b>${pe.toFixed(1)} %</b></span></div>`;
      $(P + '-ex-res').innerHTML = `<thead><tr><th>Result: ${ser ? 'series' : 'parallel'} combination</th><th>R<sub>${sub}</sub></th></tr></thead><tbody><tr><td>Theoretical value</td><td>${RT.toFixed(ser ? 0 : 2)} Ω</td></tr><tr><td>Experimental value</td><td>${REr.toFixed(ser ? 1 : 2)} Ω</td></tr><tr><td>Percentage error</td><td>${pe.toFixed(1)} %</td></tr></tbody>`;
    })();
    L.mcq($(P + '-mcq-list'), L.MCQ[P], $(P + '-mcq-score'), $(P + '-mcq-reset'));
  });
})(window.SOL);

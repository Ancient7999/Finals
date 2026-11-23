/* The series and parallel benches: one builder, two instances. Wiring is solved by nodal analysis, so faults get specific explanations. */
(function (L) {
  'use strict';
  const { el, txt, $, clamp, parseNum, near, C, F_HEAD, F_BODY, defs, NUM, setWork, tween, tut } = L;
  const R1L = 100, R2L = 220, R1A = 99.4, R2A = 221.3, R_INT = 2, R_A = 1, R_V = 1e6;
  const RS_T = R1L + R2L, RP_T = 1 / (1 / R1L + 1 / R2L);
  const r2 = v => Math.round(v * 100) / 100, r5 = v => Math.round(v * 1e5) / 1e5;
  const SHARED = L.RSP = L.RSP || { rows: {} };

  function build(P) {
  const SER = P === 'ser', G = P + 'g', NAME = SER ? 'series' : 'parallel';
  const svg = $(P + '-rig'); defs(svg, G);
  const T = (g, x, y, s, o) => txt(g, x, y, s, Object.assign({ 'font-family': F_BODY, 'font-size': 14, fill: C.ink2 }, o || {}));
  const COLX = k => 394 + 14 * k;
  const TERMS = {
    'P+': { x: 110, y: 470, nm: 'supply +' }, 'P-': { x: 210, y: 470, nm: 'supply −' },
    'A+': { x: 380, y: 222, nm: 'ammeter +' }, 'A-': { x: 510, y: 222, nm: 'ammeter −' },
    'V+': { x: 680, y: 222, nm: 'voltmeter +' }, 'V-': { x: 810, y: 222, nm: 'voltmeter −' },
    'R1a': { x: COLX(5), y: 440, nm: 'R₁ left end' }, 'R1b': { x: COLX(16), y: 440, nm: 'R₁ right end' },
    'R2a': { x: COLX(22), y: 440, nm: 'R₂ left end' }, 'R2b': { x: COLX(33), y: 440, nm: 'R₂ right end' }
  };
  const KEYS = Object.keys(TERMS);
  const st = { vset: 2, on: false, wires: [], rows: [], order: [], rng: Math.random, scatter: {}, ok: false, read: null, pending: null, share: false, last: null };
  const IMAX = SER ? 50 : 200;

  const V = n => `var(--${n})`, raw = L.raw;
  el('rect', { x: 0, y: 545, width: 1000, height: 55, fill: `url(#${G}-bench)` }, svg);
  el('rect', { x: 0, y: 545, width: 1000, height: 55, fill: `url(#${G}-grain)`, opacity: .5 }, svg);
  el('line', { x1: 0, y1: 545.5, x2: 1000, y2: 545.5, stroke: V('rg-glass-hi'), style: 'stroke-opacity:calc(.7 - var(--rg-cast) * .9)' }, svg);
  [[160, 130], [660, 290]].forEach(([cx, rx]) => el('ellipse', { cx, cy: 547, rx, ry: 6, fill: raw('#06100d'), filter: `url(#${G}-blur)`, style: 'opacity:calc(var(--rg-cast) * 1.1)' }, svg));
  const screw = (g, x, y, r) => { el('circle', { cx: x, cy: y, r: r || 3.4, fill: `url(#${G}-cap)`, stroke: V('rg-steel-4'), 'stroke-width': .6 }, g); el('line', { x1: x - (r || 3.4) * .65, y1: y + (r || 3.4) * .35, x2: x + (r || 3.4) * .65, y2: y - (r || 3.4) * .35, stroke: V('rg-steel-4'), 'stroke-width': .9 }, g); };

  /* power supply */
  const psu = el('g', null, svg);
  el('rect', { x: 40, y: 270, width: 240, height: 250, rx: 16, fill: `url(#${G}-case)`, stroke: V('rg-case-edge'), 'stroke-width': 1.2, filter: `url(#${G}-sh)` }, psu);
  el('rect', { x: 40, y: 270, width: 240, height: 250, rx: 16, fill: `url(#${G}-grain)`, opacity: .4 }, psu);
  el('rect', { x: 40.6, y: 270.6, width: 238.8, height: 248.8, rx: 15.4, fill: `url(#${G}-caseEdge)` }, psu);
  el('rect', { x: 50, y: 280, width: 220, height: 230, rx: 10, fill: `url(#${G}-bake)`, stroke: V('rg-bake-edge'), 'stroke-width': 1 }, psu);
  el('rect', { x: 50.5, y: 280.5, width: 219, height: 2, rx: 1, fill: raw('#ffffff'), opacity: .08 }, psu);
  [[58, 288], [262, 288], [58, 502], [262, 502]].forEach(([x, y]) => screw(psu, x, y, 2.8));
  T(psu, 66, 293, 'DC POWER SUPPLY', { 'font-size': 9.5, 'font-weight': 700, fill: raw('#c9d3d0'), 'letter-spacing': '.12em', 'font-family': F_HEAD });
  T(psu, 254, 293, '0–10 V', { 'font-size': 9.5, 'font-weight': 600, fill: raw('#8f9b98'), 'text-anchor': 'end', 'font-family': F_HEAD });
  /* seven-segment display behind a tinted window */
  el('rect', { x: 60, y: 300, width: 140, height: 58, rx: 6, fill: raw('#05090a'), stroke: raw('#000000'), 'stroke-width': 1 }, psu);
  el('rect', { x: 63, y: 303, width: 134, height: 52, rx: 4, fill: `url(#${G}-lcd)` }, psu);
  const SEG = { a: [[3, 0], [19, 0], [16, 3.6], [6, 3.6]], b: [[19.6, .6], [19.6, 17.4], [16, 15.4], [16, 4]], c: [[19.6, 20.6], [19.6, 37.4], [16, 34], [16, 22.6]], d: [[3, 38], [19, 38], [16, 34.4], [6, 34.4]], e: [[.4, 20.6], [4, 22.6], [4, 34], [.4, 37.4]], f: [[.4, .6], [4, 4], [4, 15.4], [.4, 17.4]], g: [[1.4, 19], [4.6, 17], [15.4, 17], [18.6, 19], [15.4, 21], [4.6, 21]] };
  const DIG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', ' ': '' };
  const lcdG = el('g', { transform: 'translate(0 0)' }, psu), digits = [];
  [76, 104, 140].forEach(x0 => {
    const g = el('g', { transform: `translate(${x0} 310) skewX(-7)` }, lcdG), segs = {};
    for (const k in SEG) segs[k] = el('polygon', { points: SEG[k].map(p => p.join(',')).join(' '), fill: V('rg-lcd-ghost') }, g);
    digits.push(segs);
  });
  const dp = el('circle', { cx: 132, cy: 346, r: 2.6, fill: V('rg-lcd-ghost') }, lcdG);
  T(psu, 178, 349, 'V', { 'font-size': 13, 'font-weight': 700, fill: V('rg-lcd-ghost'), 'font-family': F_HEAD });
  const lcdUnit = psu.lastChild;
  const led = el('circle', { cx: 188, cy: 311, r: 3.4, fill: `url(#${G}-ledOff)` }, psu);
  T(psu, 188, 324, 'OUT', { 'font-size': 6.5, 'font-weight': 700, fill: raw('#6f7b78'), 'text-anchor': 'middle', 'font-family': F_HEAD });
  function setLCD(on, v) {
    const s = v.toFixed(1).padStart(4, ' '), ch = [s[0], s[1], s[3]];
    digits.forEach((segs, i) => { const lit = on ? DIG[ch[i]] : ''; for (const k in segs) segs[k].setAttribute('fill', lit.includes(k) ? V('rg-lcd-on') : V('rg-lcd-ghost')); });
    dp.setAttribute('fill', on ? V('rg-lcd-on') : V('rg-lcd-ghost')); lcdUnit.setAttribute('fill', on ? V('rg-lcd-on') : V('rg-lcd-ghost'));
    lcdG.setAttribute('filter', on ? `url(#${G}-glow)` : 'none');
    led.setAttribute('fill', on ? `url(#${G}-ledOn)` : `url(#${G}-ledOff)`);
  }
  /* voltage knob with a printed dial; it turns with the setting */
  const KX = 238, KY = 326;
  for (let k = 0; k <= 10; k++) { const a = (-135 + 27 * k) * Math.PI / 180, r1 = 25, r2 = k % 5 ? 28 : 30; el('line', { x1: KX + Math.sin(a) * r1, y1: KY - Math.cos(a) * r1, x2: KX + Math.sin(a) * r2, y2: KY - Math.cos(a) * r2, stroke: raw('#aab5b2'), 'stroke-width': k % 5 ? .8 : 1.2 }, psu); }
  el('circle', { cx: KX, cy: KY + 2, r: 21, fill: raw('#000000'), opacity: .45, filter: `url(#${G}-blur)` }, psu);
  el('circle', { cx: KX, cy: KY, r: 20, fill: `url(#${G}-knob)` }, psu);
  el('circle', { cx: KX, cy: KY, r: 18.6, fill: 'none', stroke: raw('#0b0e0d'), 'stroke-width': 2.8, 'stroke-dasharray': '1.1 1.5', opacity: .9 }, psu);
  el('circle', { cx: KX, cy: KY, r: 14, fill: `url(#${G}-cap)`, opacity: .35 }, psu);
  const knobI = el('line', { x1: KX, y1: KY - 6, x2: KX, y2: KY - 16, stroke: raw('#f2f5f4'), 'stroke-width': 2.2, 'stroke-linecap': 'round' }, psu);
  /* toggle switch with a chrome bat handle */
  const sw = el('g', { class: 'live kfocus', tabindex: 0, role: 'switch', 'aria-label': 'Supply switch', 'aria-checked': 'false' }, psu);
  el('rect', { x: 200, y: 360, width: 58, height: 32, rx: 7, fill: raw('#151a19'), stroke: raw('#000000') }, sw);
  T(sw, 210, 380, 'O', { 'font-size': 9, 'font-weight': 700, fill: raw('#8f9b98'), 'text-anchor': 'middle', 'font-family': F_HEAD });
  T(sw, 248, 380, 'I', { 'font-size': 9, 'font-weight': 700, fill: raw('#8f9b98'), 'text-anchor': 'middle', 'font-family': F_HEAD });
  el('circle', { cx: 229, cy: 376, r: 8, fill: `url(#${G}-cap)`, stroke: raw('#2a302f'), 'stroke-width': .8 }, sw);
  const lever = el('g', { transform: 'rotate(-38 229 376)' }, sw);
  el('path', { d: 'M226.6 376 L225.4 357 Q229 353.5 232.6 357 L231.4 376 Z', fill: `url(#${G}-steel)`, stroke: raw('#59656a'), 'stroke-width': .5 }, lever);
  el('ellipse', { cx: 229, cy: 357.5, rx: 3.8, ry: 2.6, fill: `url(#${G}-cap)` }, lever);
  el('rect', { class: 'focus-ring', x: 195, y: 350, width: 68, height: 46, rx: 9, fill: 'none', stroke: C.acc, 'stroke-width': 2 }, sw);
  const swK = { set: on => lever.setAttribute('transform', `rotate(${on ? 38 : -38} 229 376)`) };
  /* step buttons */
  const mkBtn = (x, lab, dir) => {
    const b = el('g', { class: 'live sbtn kfocus', tabindex: 0, role: 'button', 'aria-label': dir > 0 ? 'Raise the supply voltage' : 'Lower the supply voltage' }, psu);
    el('rect', { x, y: 380, width: 46, height: 30, rx: 7, fill: raw('#0b0e0d') }, b);
    el('rect', { class: 'sbtn-face', x: x + 1.5, y: 380.5, width: 43, height: 26.5, rx: 6, fill: `url(#${G}-steelv)` }, b);
    T(b, x + 23, 399, lab, { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: raw('#2b3331') });
    el('rect', { class: 'focus-ring', x: x - 4, y: 375, width: 54, height: 40, rx: 9, fill: 'none', stroke: C.acc, 'stroke-width': 2 }, b);
    return b;
  };
  const bDn = mkBtn(66, '▼', -1), bUp = mkBtn(124, '▲', 1);
  T(psu, 118, 424, 'SET VOLTAGE', { 'text-anchor': 'middle', 'font-size': 7.5, 'font-weight': 700, fill: raw('#8f9b98'), 'letter-spacing': '.12em', 'font-family': F_HEAD });
  el('rect', { x: 64, y: 436, width: 192, height: 64, rx: 8, fill: raw('#0f1312'), opacity: .55 }, psu);
  T(psu, 160, 449, 'OUTPUT', { 'text-anchor': 'middle', 'font-size': 7.5, 'font-weight': 700, fill: raw('#8f9b98'), 'letter-spacing': '.14em', 'font-family': F_HEAD });
  el('circle', { cx: 160, cy: 472, r: 7, fill: raw('#2f8f4e'), stroke: raw('#0b0e0d') }, psu); el('circle', { cx: 160, cy: 472, r: 2.2, fill: raw('#0b0e0d') }, psu);

  /* moving-coil meters: bakelite case, cream face with mirror strip, knife-edge needle, glass, zero screw */
  function meter(x, y, unit, max, step, minor, lab) {
    const g = el('g', null, svg), cx = x + 125, cy = y + 150, R = 104;
    el('rect', { x, y, width: 250, height: 210, rx: 14, fill: `url(#${G}-bake)`, stroke: V('rg-bake-edge'), 'stroke-width': 1.2, filter: `url(#${G}-sh)` }, g);
    el('rect', { x: x + .6, y: y + .6, width: 248.8, height: 208.8, rx: 13.4, fill: `url(#${G}-caseEdge)` }, g);
    el('rect', { x: x + 10, y: y + 10, width: 230, height: 166, rx: 7, fill: raw('#0b0f0e') }, g);
    el('rect', { x: x + 13, y: y + 13, width: 224, height: 160, rx: 5, fill: `url(#${G}-face)` }, g);
    /* printed arcs, mirror band, graduations */
    const P = (a, r) => [cx + Math.sin(a * Math.PI / 180) * r, cy - Math.cos(a * Math.PI / 180) * r];
    const arc = (r) => { const [x1, y1] = P(-50, r), [x2, y2] = P(50, r); return `M${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`; };
    el('path', { d: arc(R - 23), fill: 'none', stroke: `url(#${G}-mirror)`, 'stroke-width': 7 }, g);
    el('path', { d: arc(R - 19.2), fill: 'none', stroke: V('rg-print'), 'stroke-width': .5, opacity: .6 }, g);
    el('path', { d: arc(R - 26.8), fill: 'none', stroke: V('rg-print'), 'stroke-width': .5, opacity: .6 }, g);
    el('path', { d: arc(R), fill: 'none', stroke: V('rg-print'), 'stroke-width': 1.1 }, g);
    for (let k = 0; k <= max / minor + 1e-9; k++) {
      const v = k * minor, a = -50 + 100 * v / max, major = Math.abs(v / step - Math.round(v / step)) < 1e-6, half = !major && k % 5 === 0;
      const [x1, y1] = P(a, R - (major ? 13 : half ? 9 : 5.5)), [x2, y2] = P(a, R);
      el('line', { x1, y1, x2, y2, stroke: V('rg-print'), 'stroke-width': major ? 1.3 : half ? .9 : .6 }, g);
      if (major) { const [tx, ty] = P(a, R + 11); T(g, tx, ty + 4, String(+v.toFixed(2)), { 'text-anchor': 'middle', 'font-size': 11.5, fill: V('rg-print'), 'font-weight': 700, 'font-family': F_HEAD }); }
    }
    T(g, cx, cy - 46, unit, { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 800, fill: V('rg-print'), 'font-family': F_HEAD });
    T(g, cx, cy - 31, 'DC', { 'text-anchor': 'middle', 'font-size': 8, 'font-weight': 700, fill: V('rg-print'), opacity: .7, 'letter-spacing': '.12em' });
    T(g, x + 26, y + 164, lab === 'A' ? 'AMMETER' : 'VOLTMETER', { 'font-size': 7.5, 'font-weight': 700, fill: V('rg-print'), opacity: .75, 'letter-spacing': '.14em', 'font-family': F_HEAD });
    T(g, x + 224, y + 164, '1.5', { 'font-size': 8, 'font-weight': 700, fill: V('rg-print'), opacity: .75, 'text-anchor': 'end' });
    el('path', { d: `M${x + 202} ${y + 158} h7 M${x + 205.5} ${y + 154.5} v7`, stroke: V('rg-print'), 'stroke-width': .7, opacity: .0 }, g);
    /* knife-edge needle with counterweight tail and pivot cap */
    const needle = el('g', { transform: `rotate(-50 ${cx} ${cy})` }, g);
    el('path', { d: `M${cx - 1.6} ${cy + 16} L${cx - 1.3} ${cy - 30} L${cx - .35} ${cy - R + 3} L${cx + .35} ${cy - R + 3} L${cx + 1.3} ${cy - 30} L${cx + 1.6} ${cy + 16} Z`, fill: raw('#111414') }, needle);
    el('path', { d: `M${cx - .25} ${cy - 30} L${cx - .1} ${cy - R + 3} L${cx + .1} ${cy - R + 3} L${cx + .25} ${cy - 30} Z`, fill: raw('#c0392b') }, needle);
    el('rect', { x: cx - 4.5, y: cy + 12, width: 9, height: 7, rx: 1.5, fill: raw('#2b3130') }, needle);
    el('circle', { cx, cy, r: 9, fill: raw('#1d2221') }, g);
    el('circle', { cx, cy, r: 6.5, fill: `url(#${G}-cap)` }, g);
    /* glass window with a soft glare */
    el('rect', { x: x + 13, y: y + 13, width: 224, height: 160, rx: 5, fill: `url(#${G}-glare)`, 'pointer-events': 'none' }, g);
    el('rect', { x: x + 13.5, y: y + 13.5, width: 223, height: 1.4, rx: .7, fill: raw('#ffffff'), opacity: .5 }, g);
    /* zero-adjust screw */
    el('circle', { cx, cy: y + 192, r: 7.5, fill: raw('#0d1110') }, g);
    el('circle', { cx, cy: y + 192, r: 6, fill: `url(#${G}-cap)` }, g);
    el('line', { x1: cx - 4, y1: y + 192, x2: cx + 4, y2: y + 192, stroke: raw('#3b4644'), 'stroke-width': 1.2, transform: `rotate(-20 ${cx} ${y + 192})` }, g);
    return { g, cx, cy, needle, max, cur: 0, target: 0, box: [x - 6, y - 6, 262, 222], dial: [x + 10, y + 10, 230, 166] };
  }
  const AM = SER ? meter(320, 30, 'mA', 50, 10, 1, 'A') : meter(320, 30, 'mA', 200, 40, 4, 'A'), VM = meter(620, 30, 'V', 10, 2, .2, 'V');

  /* breadboard with real holes; each resistor sits in row b, its two posts share its lead columns in row e */
  const bb = el('g', null, svg);
  el('rect', { x: 380, y: 330, width: 560, height: 205, rx: 9, fill: `url(#${G}-board)`, stroke: V('rg-board-edge'), filter: `url(#${G}-sh)` }, bb);
  el('rect', { x: 380, y: 330, width: 560, height: 205, rx: 9, fill: `url(#${G}-grain)`, opacity: .35 }, bb);
  el('rect', { x: 384, y: 448, width: 552, height: 10, rx: 2, fill: V('rg-board-2'), stroke: V('rg-board-edge'), 'stroke-width': .6 }, bb);
  el('line', { x1: 392, y1: 339.5, x2: 928, y2: 339.5, stroke: V('rg-rail-r'), 'stroke-width': 1.2 }, bb);
  el('line', { x1: 392, y1: 365.5, x2: 928, y2: 365.5, stroke: V('rg-rail-b'), 'stroke-width': 1.2 }, bb);
  T(bb, 386, 343, '+', { 'font-size': 9, 'font-weight': 800, fill: V('rg-rail-r') }); T(bb, 386, 369, '−', { 'font-size': 9, 'font-weight': 800, fill: V('rg-rail-b') });
  const hole = (x, y) => { el('rect', { x: x - 2.2, y: y - 2.2, width: 4.4, height: 4.4, rx: .7, fill: V('rg-hole') }, bb); el('rect', { x: x - 1.1, y: y - .2, width: 2.2, height: 1.2, fill: raw('#9a9384'), opacity: .55 }, bb); };
  for (let k = 0; k <= 38; k++) {
    const x = COLX(k); if (k % 6 !== 5) { hole(x, 347); hole(x, 358); }
    [384, 398, 412, 426, 440, 466, 480, 494, 508, 522].forEach(y => hole(x, y));
    if (k % 5 === 0) T(bb, x, 377, String(k + 1), { 'font-size': 6, fill: V('rg-print'), opacity: .55, 'text-anchor': 'middle' });
  }
  'abcde'.split('').forEach((c, i) => T(bb, 386, 386 + 14 * i, c, { 'font-size': 6, fill: V('rg-print'), opacity: .55, 'text-anchor': 'middle' }));
  'fghij'.split('').forEach((c, i) => T(bb, 386, 468 + 14 * i, c, { 'font-size': 6, fill: V('rg-print'), opacity: .55, 'text-anchor': 'middle' }));
  /* carbon-film resistors: body, end caps, four colour bands, tinned leads into row b */
  const BAND = { brown: raw('#6b3a1c'), black: raw('#151515'), red: raw('#b8261e'), gold: raw('#c9a24a') };
  function resistor(xa, xb, bands, grad, cx) {
    const RY = 398, w = 112, x0 = cx - w / 2, x1 = cx + w / 2;
    el('path', { d: `M${xa} ${RY} V${RY - 6} Q${xa} ${RY - 9} ${xa + 3} ${RY - 9} H${xb - 3} Q${xb} ${RY - 9} ${xb} ${RY - 6} V${RY}`, fill: 'none', stroke: `url(#${G}-steelv)`, 'stroke-width': 2.2, 'stroke-linecap': 'round' }, bb);
    el('ellipse', { cx, cy: RY - 3, rx: w / 2, ry: 4, fill: raw('#06100d'), opacity: .16, filter: `url(#${G}-blur)` }, bb);
    el('path', { d: `M${x0 + 8} ${RY - 21} Q${x0} ${RY - 21} ${x0} ${RY - 9} Q${x0} ${RY + 3} ${x0 + 8} ${RY + 3} Q${x0 + 14} ${RY + 3} ${x0 + 18} ${RY - 1} L${x1 - 18} ${RY - 1} Q${x1 - 14} ${RY + 3} ${x1 - 8} ${RY + 3} Q${x1} ${RY + 3} ${x1} ${RY - 9} Q${x1} ${RY - 21} ${x1 - 8} ${RY - 21} Q${x1 - 14} ${RY - 21} ${x1 - 18} ${RY - 17} L${x0 + 18} ${RY - 17} Q${x0 + 14} ${RY - 21} ${x0 + 8} ${RY - 21} Z`, fill: `url(#${G}-${grad})`, stroke: V(grad === 'res' ? 'rg-res-3' : 'rg-res2-3'), 'stroke-width': .8 }, bb);
    [[x0 + 13, 7, 24], [x0 + 34, 7, 16], [x0 + 50, 7, 16], [x1 - 22, 6, 24]].forEach(([x, bw, h], i) => el('rect', { x, y: RY - 9 - h / 2, width: bw, height: h, fill: BAND[bands[i]] }, bb));
    el('path', { d: `M${x0 + 4} ${RY - 15} Q${cx} ${RY - 19} ${x1 - 4} ${RY - 15}`, fill: 'none', stroke: raw('#ffffff'), 'stroke-width': 1.6, opacity: .45, 'stroke-linecap': 'round' }, bb);
    [xa, xb].forEach(x => el('line', { x1: x, y1: RY + 2, x2: x, y2: 424, stroke: V('rg-rail-b'), 'stroke-width': 1.1, 'stroke-dasharray': '1.5 2.5', opacity: .55 }, bb));
  }
  const RC1 = (TERMS.R1a.x + TERMS.R1b.x) / 2, RC2 = (TERMS.R2a.x + TERMS.R2b.x) / 2;
  resistor(TERMS.R1a.x, TERMS.R1b.x, ['brown', 'black', 'brown', 'gold'], 'res', RC1);
  resistor(TERMS.R2a.x, TERMS.R2b.x, ['red', 'red', 'brown', 'gold'], 'res2', RC2);
  const tag = (cx, s) => { const g = el('g', null, svg); el('rect', { x: cx - 62, y: 296, width: 124, height: 26, rx: 13, fill: V('rg-tag-bg'), stroke: V('rg-tag-line'), filter: `url(#${G}-sh2)` }, g); const t = T(g, cx, 313.5, s, { 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 700, fill: V('rg-tag-ink') }); el('line', { x1: cx, y1: 322, x2: cx, y2: 376, stroke: C.slate3, 'stroke-dasharray': '2 3' }, g); return t; };
  const r1Lab = tag(RC1, 'R₁ · labelled 100 Ω'), r2Lab = tag(RC2, 'R₂ · labelled 220 Ω');
  T(bb, 400, 530, 'BREADBOARD', { 'font-size': 8, 'font-weight': 700, fill: V('rg-print'), opacity: .45, 'letter-spacing': '.14em' });
  /* exploration overlay: the share of voltage (series) or current (parallel) at each resistor */
  const shareG = el('g', { 'pointer-events': 'none', opacity: 0 }, svg);
  const shareT = [RC1, RC2].map(cx => { const g = el('g', null, shareG); el('rect', { x: cx - 58, y: 327, width: 116, height: 26, rx: 8, fill: C.aqua2, opacity: .94 }, g); return T(g, cx, 345, '', { 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: raw('#ffffff') }); });

  /* cables, terminals and plugs */
  const wireG = el('g', null, svg), tmp = el('path', { d: '', fill: 'none', stroke: C.acc, 'stroke-width': 4, 'stroke-dasharray': '6 5', 'stroke-linecap': 'round', 'pointer-events': 'none' }, svg);
  const termG = el('g', null, svg), plugG = el('g', { 'pointer-events': 'none' }, svg);
  KEYS.forEach(k => {
    const t = TERMS[k], g = el('g', { class: 'term-pt live kfocus', 'data-t': k, tabindex: 0, role: 'button', 'aria-label': `Terminal: ${t.nm}` }, termG);
    const red = k[1] === '+', brass = k[0] === 'R';
    el('circle', { cx: t.x, cy: t.y, r: 16, fill: 'transparent' }, g);
    el('circle', { cx: t.x, cy: t.y + 1.5, r: 12, fill: raw('#000000'), opacity: .3, filter: `url(#${G}-blur)` }, g);
    el('polygon', { points: [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 3 * i + Math.PI / 6; return `${(t.x + Math.cos(a) * 12.5).toFixed(1)},${(t.y + Math.sin(a) * 12.5).toFixed(1)}`; }).join(' '), fill: `url(#${G}-steelv)`, stroke: V('rg-steel-4'), 'stroke-width': .6 }, g);
    el('circle', { cx: t.x, cy: t.y, r: 9.5, fill: brass ? `url(#${G}-brass)` : red ? `url(#${G}-pinR)` : `url(#${G}-pinK)` }, g);
    el('circle', { cx: t.x, cy: t.y, r: 3.6, fill: raw('#0b0d0d') }, g);
    el('circle', { cx: t.x - .8, cy: t.y - .8, r: 1.4, fill: `url(#${G}-cap)`, opacity: .8 }, g);
    t.ring = el('circle', { cx: t.x, cy: t.y, r: 17, fill: 'none', stroke: C.acc, 'stroke-width': 2.5, opacity: 0 }, g);
    el('circle', { class: 'focus-ring', cx: t.x, cy: t.y, r: 20, fill: 'none', stroke: C.acc, 'stroke-width': 2 }, g);
    const lab = k[1] === '+' ? '+' : k[1] === '-' ? '−' : '';
    if (lab) T(g, t.x, t.y + (t.y < 300 ? -16 : 31), lab, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: red ? raw('#d8443a') : V('rg-print'), style: (t.y < 300 || red) ? '' : 'fill:var(--rg-tag-ink)' });
    t.g = g;
  });

  function wirePath(a, b) {
    const A = TERMS[a], B = TERMS[b], d = Math.hypot(B.x - A.x, B.y - A.y), sag = 46 + d * .2;
    return `M${A.x} ${A.y + 20} C${A.x} ${A.y + 20 + sag} ${B.x} ${B.y + 20 + sag} ${B.x} ${B.y + 20}`;
  }
  const isRed = w => w.a[1] === '+' || w.b[1] === '+', isLink = w => w.a[0] === 'R' && w.b[0] === 'R';
  function plug(x, y, red) {
    const g = el('g', null, plugG);
    el('rect', { x: x - 5.5, y: y - 2, width: 11, height: 24, rx: 3, fill: red ? `url(#${G}-plugR)` : `url(#${G}-plugK)` }, g);
    for (let k = 0; k < 4; k++) el('rect', { x: x - 5.5, y: y + 8 + k * 3.4, width: 11, height: 1.2, fill: raw('#000000'), opacity: .25 }, g);
    el('circle', { cx: x, cy: y, r: 8.2, fill: red ? `url(#${G}-pinR)` : `url(#${G}-pinK)`, stroke: raw('#000000'), 'stroke-opacity': .35, 'stroke-width': .8 }, g);
    el('circle', { cx: x, cy: y, r: 3.2, fill: `url(#${G}-cap)` }, g);
  }
  function drawWires() {
    wireG.innerHTML = ''; plugG.innerHTML = '';
    st.wires.forEach((w, i) => {
      const g = el('g', { class: 'live wire', 'data-i': i }, wireG), d = wirePath(w.a, w.b), red = isRed(w), lk = !red && isLink(w);
      el('path', { d, fill: 'none', stroke: 'transparent', 'stroke-width': 16 }, g);
      el('path', { d, fill: 'none', stroke: raw('#000000'), 'stroke-width': 7, 'stroke-linecap': 'round', opacity: .14, transform: 'translate(2 4)' }, g);
      el('path', { d, fill: 'none', stroke: red ? raw('#7a1a14') : lk ? raw('#7a5a0c') : raw('#050606'), 'stroke-width': 6.4, 'stroke-linecap': 'round' }, g);
      el('path', { d, fill: 'none', stroke: red ? raw('#cf3a2e') : lk ? raw('#d6a62a') : raw('#2a302f'), 'stroke-width': 4.6, 'stroke-linecap': 'round' }, g);
      el('path', { d, fill: 'none', stroke: raw('#ffffff'), 'stroke-width': 1.3, 'stroke-linecap': 'round', opacity: red ? .38 : .22, transform: 'translate(-1 -1)' }, g);
      plug(TERMS[w.a].x, TERMS[w.a].y, red); plug(TERMS[w.b].x, TERMS[w.b].y, red);
      w.col = red ? 'red' : lk ? 'yellow' : 'black'; w.el = g;
    });
  }

  [r1Lab.parentNode, r2Lab.parentNode, shareG].forEach(n => svg.appendChild(n));

  /* ---------- circuit solver (nodal analysis) ---------- */
  function solve() {
    const par = {}; KEYS.forEach(k => { par[k] = k; });
    const find = k => (par[k] === k ? k : (par[k] = find(par[k])));
    st.wires.forEach(w => { par[find(w.a)] = find(w.b); });
    const node = {}; KEYS.forEach(k => { node[k] = find(k); });
    const gnd = node['P-'], others = [...new Set(KEYS.map(k => node[k]))].filter(n => n !== gnd), idx = {}; others.forEach((n, i) => { idx[n] = i; });
    const n = others.length, Gm = Array.from({ length: n }, () => new Array(n).fill(0)), I = new Array(n).fill(0), E = st.on ? st.vset : 0;
    const stamp = (a, b, g) => { const ia = idx[a], ib = idx[b]; if (ia != null) Gm[ia][ia] += g; if (ib != null) Gm[ib][ib] += g; if (ia != null && ib != null) { Gm[ia][ib] -= g; Gm[ib][ia] -= g; } };
    if (st.on) { stamp(node['P+'], node['P-'], 1 / R_INT); if (idx[node['P+']] != null) I[idx[node['P+']]] += E / R_INT; }
    stamp(node['A+'], node['A-'], 1 / R_A); stamp(node['V+'], node['V-'], 1 / R_V); stamp(node.R1a, node.R1b, 1 / R1A); stamp(node.R2a, node.R2b, 1 / R2A);
    for (let i = 0; i < n; i++) Gm[i][i] += 1e-9;
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(Gm[r][c]) > Math.abs(Gm[p][c])) p = r; [Gm[c], Gm[p]] = [Gm[p], Gm[c]]; [I[c], I[p]] = [I[p], I[c]]; for (let r = c + 1; r < n; r++) { const f = Gm[r][c] / Gm[c][c]; for (let k = c; k < n; k++) Gm[r][k] -= f * Gm[c][k]; I[r] -= f * I[c]; } }
    const x = new Array(n).fill(0); for (let r = n - 1; r >= 0; r--) { let s = I[r]; for (let k = r + 1; k < n; k++) s -= Gm[r][k] * x[k]; x[r] = s / Gm[r][r]; }
    const v = k => (node[k] === gnd ? 0 : x[idx[node[k]]]);
    const iSup = st.on ? (E - (v('P+') - v('P-'))) / R_INT : 0;
    return { node, v, E, iSup, iA: (v('A+') - v('A-')) / R_A, vV: v('V+') - v('V-'), i1: (v('R1a') - v('R1b')) / R1A, i2: (v('R2a') - v('R2b')) / R2A, v1: v('R1a') - v('R1b'), v2: v('R2a') - v('R2b') };
  }
  const same = (s, a, b) => s.node[a] === s.node[b];
  const pair = (s, a, b, c, d) => (same(s, a, c) && same(s, b, d)) || (same(s, a, d) && same(s, b, c));
  const fmA = i => (Math.abs(i) * 1000).toFixed(1);
  function classify() {
    const s = solve(), used = new Set(); st.wires.forEach(w => { used.add(w.a); used.add(w.b); });
    const free = KEYS.filter(k => !used.has(k)), freeT = free.length ? ` Not yet wired: ${free.map(k => TERMS[k].nm).join(', ')}.` : '';
    const plan = SER ? 'supply + → ammeter → R₁ → link → R₂ → supply −, with the voltmeter across both resistors' : 'supply + → ammeter → the two resistors side by side → supply −, with the voltmeter across them';
    if (!st.on) return { s, cls: '', ok: false, t: st.wires.length ? `Supply off. ${st.wires.length} wire${st.wires.length > 1 ? 's' : ''} connected.${freeT} Switch ON to test the circuit.` : `Supply off. The ${NAME} circuit: ${plan}.` };
    const aR1 = pair(s, 'A+', 'A-', 'R1a', 'R1b'), aR2 = pair(s, 'A+', 'A-', 'R2a', 'R2b');
    if (s.iSup > 0.5 || aR1 || aR2) {
      let t = 'Short circuit: a very large current flows. Switch off and check the wiring.';
      if (same(s, 'P+', 'P-')) t = 'Short circuit: a wire joins the + and − of the supply directly. Switch off and remove it.';
      else if (pair(s, 'A+', 'A-', 'P+', 'P-')) t = 'Short circuit: the ammeter is connected straight across the supply. Its resistance is tiny, so a huge current flows. The ammeter belongs in series.';
      else if (aR1 || aR2) t = `The ammeter is in parallel with ${aR1 && aR2 ? 'the resistors' : aR1 ? 'R₁' : 'R₂'}. Its tiny resistance short-circuits ${aR1 && aR2 ? 'them' : 'that resistor'}, so the current bypasses it and the ammeter carries far more than it should. The ammeter must be in series, in the loop before the resistors.`;
      return { s, cls: 'bad', ok: false, t };
    }
    const f1 = Math.abs(s.i1) > 1e-4, f2 = Math.abs(s.i2) > 1e-4;
    if (!f1 && !f2) {
      if (Math.abs(s.vV) > 0.5 * s.E) return { s, cls: 'bad', ok: false, t: 'The voltmeter is in series. Its very high resistance blocks the current, so the ammeter reads almost zero. The voltmeter goes across the resistors, not in the loop.' };
      return { s, cls: 'warn', ok: false, t: `Open loop: no current flows through the resistors, so the circuit is not complete.${freeT || ' The path supply + → ammeter → resistors → supply − has a gap.'}` };
    }
    if (Math.abs(s.iA) < 1e-4) return { s, cls: 'bad', ok: false, t: 'Current flows through the resistors but not through the ammeter: the ammeter is not in the current path. It goes in series, between supply + and the resistors.' };
    if (s.iA < 0) return { s, cls: 'bad', ok: false, t: 'The ammeter is connected the wrong way round: its needle is pushed below zero. Current must enter at its + (red) terminal, coming from the supply +.' };
    const parl = pair(s, 'R1a', 'R1b', 'R2a', 'R2b'), eqI = f1 && f2 && Math.abs(Math.abs(s.i1) - Math.abs(s.i2)) < 1e-3 * Math.abs(s.i1) && !parl, parl2 = parl || (f1 && f2 && !eqI && Math.abs(Math.abs(s.v1) - Math.abs(s.v2)) < 0.02 * Math.abs(s.v1));
    if (!(f1 && f2)) return { s, cls: 'warn', ok: false, t: `Only ${f1 ? 'R₁' : 'R₂'} carries current: ${f1 ? 'R₂' : 'R₁'} is not in the circuit${SER ? '. In series the current passes through R₁ and then R₂, so a link wire joins one end of R₁ to one end of R₂.' : '. In parallel each resistor has its own branch between the same two junctions, so both ends of R₁ are joined to the two ends of R₂.'}` };
    if (SER && parl2) return { s, cls: 'warn', ok: false, t: 'R₁ and R₂ are joined side by side, in parallel: they share both ends, so the current divides between them. In series they are joined end to end by one link, so the same current passes through both.' };
    if (!SER && eqI) return { s, cls: 'warn', ok: false, t: 'R₁ and R₂ are joined end to end, in series: the same current passes through both. In parallel they share both ends: link left end to left end and right end to right end.' };
    if (!SER && !parl2) return { s, cls: 'warn', ok: false, t: 'R₁ and R₂ are not cleanly side by side: in parallel both ends of R₁ join the two ends of R₂, forming two branches between the same two junctions.' };
    const tot = SER ? Math.abs(s.i1) : Math.abs(s.i1) + Math.abs(s.i2);
    if (Math.abs(s.iA - tot) > 2e-3 * tot) {
      if (!SER) { const which = Math.abs(s.iA - Math.abs(s.i1)) < 2e-3 * tot ? 1 : Math.abs(s.iA - Math.abs(s.i2)) < 2e-3 * tot ? 2 : 0; if (which) return { s, cls: 'info', ok: false, explore: true, t: `<span class="tag-exp">Exploring</span>The ammeter is in the R${which === 1 ? '₁' : '₂'} branch only, so it reads the branch current I${which === 1 ? '₁' : '₂'} = V ÷ R${which === 1 ? '₁' : '₂'} = ${fmA(which === 1 ? s.i1 : s.i2)} mA. The other branch carries ${fmA(which === 1 ? s.i2 : s.i1)} mA; together I = I₁ + I₂ = ${fmA(s.i1 + s.i2)} mA. For the table the ammeter goes before the junction, where it carries the total current.` }; }
      return { s, cls: 'warn', ok: false, t: 'The ammeter does not carry the whole circuit current. It goes in series between supply + and the resistors.' };
    }
    if (s.vV < -1e-3) return { s, cls: 'bad', ok: false, t: 'The voltmeter is connected the wrong way round. Its + (red) terminal goes to the side of the resistors nearer the supply +.' };
    const comb = SER ? Math.abs(s.v1) + Math.abs(s.v2) : Math.abs(s.v1), vv = Math.abs(s.vV);
    if (SER && Math.abs(vv - comb) > 2e-3 * comb) {
      const on1 = Math.abs(vv - Math.abs(s.v1)) < 2e-3 * comb, on2 = Math.abs(vv - Math.abs(s.v2)) < 2e-3 * comb;
      if (on1 || on2) { const k = on1 ? '₁' : '₂', mine = on1 ? s.v1 : s.v2, other = on1 ? s.v2 : s.v1; return { s, cls: 'info', ok: false, explore: true, t: `<span class="tag-exp">Exploring</span>The voltmeter is across R${k} only, so it reads V${k} = I × R${k} = ${Math.abs(mine).toFixed(2)} V: the share of the voltage across that resistor. R${on1 ? '₂' : '₁'} takes the other ${Math.abs(other).toFixed(2)} V, and V₁ + V₂ = ${comb.toFixed(2)} V. The larger resistor takes the larger share. For the table the voltmeter goes across the whole combination.` }; }
      if (vv > comb) return { s, cls: 'warn', ok: false, t: 'The voltmeter is across the supply, so it includes the small drop across the ammeter. For R<sub>s</sub> it goes across the two resistors only: from the free end of R₁ to the free end of R₂.' };
      return { s, cls: 'warn', ok: false, t: 'The voltmeter is not across the combination. It joins the free end of R₁ to the free end of R₂.' };
    }
    if (!SER && Math.abs(vv - comb) > 2e-3 * comb) {
      if (vv > comb) return { s, cls: 'warn', ok: false, t: 'The voltmeter is across the supply, so it includes the small drop across the ammeter. For R<sub>p</sub> it goes across the two junctions of the parallel pair.' };
      return { s, cls: 'warn', ok: false, t: 'The voltmeter is not across the parallel pair. It joins the two junctions where the branches meet.' };
    }
    return { s, cls: 'ok', ok: true, t: '' };
  }
  function scatter(vs) {
    if (!st.scatter[vs]) { const g = () => (st.rng() + st.rng() + st.rng() - 1.5) * 0.0024; st.scatter[vs] = { dv: g(), di: g() }; }
    return st.scatter[vs];
  }
  const msg = $(P + '-msg'), recMsg = $(P + '-recmsg');
  function say(t, cls) { msg.className = 'rig-msg' + (cls ? ' ' + cls : ''); msg.innerHTML = t; }
  function rsay(t, cls) { recMsg.className = 'rec-msg' + (cls ? ' ' + cls : ''); recMsg.innerHTML = t; }
  function evaluate() {
    const c = classify(); st.ok = c.ok; st.last = c;
    if (c.ok) {
      const sc = scatter(st.vset), Vr = r2(c.s.vV * (1 + sc.dv)), Ir = r5(c.s.iA * (1 + sc.di));
      st.read = { s: st.vset, v: Vr, i: Ir };
      AM.target = Ir * 1000; VM.target = Vr;
      say(`Circuit correct: R₁ and R₂ in ${NAME}, ammeter in series, voltmeter across the combination. The meters read <b>V = ${Vr.toFixed(2)} V</b> and <b>I = ${(Ir * 1000).toFixed(2)} mA = ${Ir.toFixed(5)} A</b>.`, 'ok');
    } else {
      st.read = null;
      AM.target = st.on ? c.s.iA * 1000 : 0; VM.target = st.on ? c.s.vV : 0;
      say(c.t, c.cls);
    }
    shares(c.s); updStatus();
    return c;
  }
  function shares(s) {
    const live = st.share && st.on && s && (Math.abs(s.i1) > 1e-4 || Math.abs(s.i2) > 1e-4);
    shareG.setAttribute('opacity', live ? 1 : 0);
    if (live) { if (SER) { shareT[0].textContent = `V₁ = ${Math.abs(s.v1).toFixed(2)} V`; shareT[1].textContent = `V₂ = ${Math.abs(s.v2).toFixed(2)} V`; } else { shareT[0].textContent = `I₁ = ${fmA(s.i1)} mA`; shareT[1].textContent = `I₂ = ${fmA(s.i2)} mA`; } }
    const out = $(P + '-share-out');
    out.innerHTML = live ? (SER ? `V₁ + V₂ = ${Math.abs(s.v1).toFixed(2)} + ${Math.abs(s.v2).toFixed(2)} = <b>${(Math.abs(s.v1) + Math.abs(s.v2)).toFixed(2)} V</b>, the voltage across the pair. V₁ : V₂ = R₁ : R₂ ≈ 1 : 2.2.` : `I₁ + I₂ = ${fmA(s.i1)} + ${fmA(s.i2)} = <b>${fmA(s.i1 + s.i2)} mA</b>, the total current. I₁ : I₂ = R₂ : R₁ ≈ 2.2 : 1: the smaller resistor takes the larger current.`) : (st.share ? 'Shown when the supply is on and current flows.' : '');
  }
  /* needles: a damped approach on the lesson clock */
  let lastT = L.tnow();
  (function needles() {
    const now = L.tnow(), dt = Math.min(80, Math.max(0, now - lastT)); lastT = now;
    [AM, VM].forEach(m => {
      const tgt = clamp(m.target, -m.max * .04, m.max * 1.06);
      m.cur += (tgt - m.cur) * (tut.on && tut.skip ? 1 : 1 - Math.exp(-dt / 110));
      m.needle.setAttribute('transform', `rotate(${(-50 + 100 * m.cur / m.max).toFixed(2)} ${m.cx} ${m.cy})`);
    });
    requestAnimationFrame(needles);
  })();
  function updStatus() {
    setLCD(st.on, st.vset); knobI.setAttribute('transform', `rotate(${-135 + 27 * st.vset} ${KX} ${KY})`);
    swK.set(st.on); sw.setAttribute('aria-checked', st.on ? 'true' : 'false');
    $(P + '-vset').textContent = st.vset + ' V'; $(P + '-on').textContent = st.on ? 'Switch OFF' : 'Switch ON'; $(P + '-on').setAttribute('aria-pressed', st.on ? 'true' : 'false');
    $(P + '-vdn').disabled = st.vset <= 2; $(P + '-vup').disabled = st.vset >= 10;
    $(P + '-share').setAttribute('aria-pressed', st.share ? 'true' : 'false');
    $(P + '-status').innerHTML = `Supply <b>${st.vset} V</b>, <b>${st.on ? 'ON' : 'OFF'}</b> · wires: <b>${st.wires.length}</b> · circuit: <b>${!st.on ? 'not tested' : st.ok ? 'correct' : st.last && st.last.explore ? 'exploring' : 'fault'}</b> · rows recorded: <b>${st.rows.length} of 5</b>`;
    KEYS.forEach(k => TERMS[k].ring.setAttribute('opacity', st.pending === k ? 1 : 0));
  }
  function setV(v) { st.vset = clamp(v, 2, 10); evaluate(); }
  function setOn(o) { st.on = o; evaluate(); if (!o) say('Supply off.' + (st.rows.length ? ' Readings so far are in the table.' : ''), ''); }
  function setShare(o) { st.share = o; evaluate(); }
  function addWire(a, b) {
    if (a === b) return false;
    if (st.wires.some(w => (w.a === a && w.b === b) || (w.a === b && w.b === a))) { say('Those two terminals are already joined.', 'warn'); return false; }
    st.wires.push({ a, b }); drawWires(); evaluate(); return true;
  }
  function removeWire(i) { st.wires.splice(i, 1); drawWires(); evaluate(); }
  const guard = f => () => { if (!tut.on) f(); };
  $(P + '-vdn').addEventListener('click', guard(() => setV(st.vset - 2))); $(P + '-vup').addEventListener('click', guard(() => setV(st.vset + 2)));
  $(P + '-on').addEventListener('click', guard(() => setOn(!st.on)));
  $(P + '-share').addEventListener('click', guard(() => setShare(!st.share)));
  $(P + '-clear').addEventListener('click', guard(() => { st.wires = []; st.pending = null; drawWires(); evaluate(); }));
  [[bDn, -2], [bUp, 2]].forEach(([b, d]) => { b.addEventListener('click', guard(() => setV(st.vset + d))); b.addEventListener('keydown', e => { if (!tut.on && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setV(st.vset + d); } }); });
  sw.addEventListener('click', guard(() => setOn(!st.on))); sw.addEventListener('keydown', e => { if (!tut.on && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setOn(!st.on); } });
  /* drag or tap to wire */
  let wd = null;
  termG.addEventListener('pointerdown', e => {
    const t = e.target.closest('.term-pt'); if (!t || tut.on) return; e.preventDefault();
    svg.setPointerCapture(e.pointerId); wd = { a: t.dataset.t, moved: false, x0: e.clientX, y0: e.clientY };
  });
  svg.addEventListener('pointermove', e => {
    if (!wd) return; if (Math.hypot(e.clientX - wd.x0, e.clientY - wd.y0) > 6) wd.moved = true;
    if (!wd.moved) return; const p = L.svgPoint(svg, e), A = TERMS[wd.a];
    tmp.setAttribute('d', `M${A.x} ${A.y} C${A.x} ${A.y + 60} ${p.x} ${p.y + 60} ${p.x} ${p.y}`);
  });
  svg.addEventListener('pointerup', e => {
    if (!wd) return; const d = wd; wd = null; tmp.setAttribute('d', '');
    const under = document.elementFromPoint(e.clientX, e.clientY), t = under && under.closest && under.closest(`#${P}-rig .term-pt`), b = t && t.dataset.t;
    if (d.moved) { if (b && b !== d.a) addWire(d.a, b); st.pending = null; updStatus(); return; }
    if (st.pending && st.pending !== d.a) { addWire(st.pending, d.a); st.pending = null; } else st.pending = st.pending === d.a ? null : d.a;
    if (st.pending) say(`${TERMS[st.pending].nm[0].toUpperCase() + TERMS[st.pending].nm.slice(1)} selected: now tap the terminal to join it to.`);
    updStatus();
  });
  svg.addEventListener('pointercancel', () => { wd = null; tmp.setAttribute('d', ''); });
  termG.addEventListener('keydown', e => {
    const t = e.target.closest('.term-pt'); if (!t || tut.on || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault();
    const k = t.dataset.t; if (st.pending && st.pending !== k) { addWire(st.pending, k); st.pending = null; } else st.pending = st.pending === k ? null : k; updStatus();
  });
  wireG.addEventListener('click', e => { const w = e.target.closest('.wire'); if (!w || tut.on || wd) return; removeWire(+w.dataset.i); say('Wire removed.'); });

  /* ---------- table ---------- */
  const tbody = $(P + '-tbody');
  function rowCell(s, c) { const tr = tbody.querySelector(`tr[data-s="${s}"]`); return tr ? tr.children[c] : null; }
  function renderTable(fresh, cols) {
    if (!st.rows.length) tbody.innerHTML = '<tr class="empty"><td colspan="4">No readings yet.</td></tr>';
    else tbody.innerHTML = st.rows.map(r => `<tr data-s="${r.s}"${r.s === fresh && !cols ? ' class="fresh"' : ''}><td>${r.s}</td><td>${(cols && r.s === fresh && cols < 1) ? '' : r.v.toFixed(2)}</td><td>${(cols && r.s === fresh && cols < 2) ? '' : r.i.toFixed(5)}</td><td class="calc-c">${(cols && r.s === fresh && cols < 3) ? '' : (r.v / r.i).toFixed(2)}</td></tr>`).join('');
    SHARED.rows[P] = st.rows.slice(); (SHARED.redraw || []).forEach(f => f()); workE();
  }
  function record(partial) {
    if (!st.on) { rsay('Switch the supply ON first.', 'warn'); return false; }
    if (!st.ok) { rsay(st.last && st.last.explore ? 'The meters are placed for exploring. For a table row, the ammeter carries the total current and the voltmeter is across the whole combination.' : 'The circuit is not correct yet: see the message under the bench.', 'warn'); return false; }
    if (st.rows.some(r => r.s === st.vset)) { rsay(`The ${st.vset} V row is already in the table. Change the supply setting for a new row.`, 'warn'); return false; }
    const r = Object.assign({}, st.read); st.rows.push(r); st.order.push(r.s); st.rows.sort((a, b) => a.s - b.s);
    renderTable(r.s, partial); updStatus();
    rsay(`Supply ${r.s} V: V = ${r.v.toFixed(2)} V, I = ${r.i.toFixed(5)} A, R = V/I = ${(r.v / r.i).toFixed(2)} Ω.`, 'ok');
    return true;
  }
  function undo() { if (!st.order.length) return; const s = st.order.pop(); st.rows = st.rows.filter(r => r.s !== s); renderTable(); updStatus(); rsay('Last row deleted.'); }
  $(P + '-record').addEventListener('click', guard(() => record())); $(P + '-undo').addEventListener('click', guard(undo));

  /* ---------- I–V graph: both combinations on the same axes ---------- */
  const gsvg = $(P + '-graph');
  function drawGraph() {
    const Pl = L.makePlot(gsvg, { W: 640, H: 400, ml: 76, mt: 44, mb: 58, xmax: 10, ymax: 0.16, xstep: 2, ystep: 0.04, ydec: 2, xlabel: [{ i: 'V' }, ' (volt)'], ylabel: [{ i: 'I' }, ' (ampere)'] });
    [['ser', C.acc, 'series'], ['par', C.aqua, 'parallel']].forEach(([k, col, nm]) => {
      const rows = SHARED.rows[k] || [], Rt = k === 'ser' ? RS_T : RP_T;
      const m = rows.length ? rows.reduce((a, r) => a + r.v * r.i, 0) / rows.reduce((a, r) => a + r.v * r.v, 0) : 1 / Rt;
      const x2 = Math.min(10, 0.16 / m);
      el('line', { x1: Pl.X(0), y1: Pl.Y(0), x2: Pl.X(x2), y2: Pl.Y(x2 * m), stroke: col, 'stroke-width': rows.length ? 2.4 : 1.4, 'stroke-dasharray': rows.length ? '' : '5 5', opacity: rows.length ? 1 : .55 }, Pl.g);
      rows.forEach(r => el('circle', { cx: Pl.X(r.v), cy: Pl.Y(r.i), r: 5, fill: 'var(--plot)', stroke: col, 'stroke-width': 2.2 }, Pl.g));
      const lx = Math.min(x2, 9.4), ly = lx * m;
      txt(Pl.g, Pl.X(lx) - 6, Pl.Y(ly) - 10, `${nm}${rows.length ? `, R ≈ ${(1 / m).toFixed(k === 'ser' ? 0 : 1)} Ω` : ' (expected)'}`, { 'text-anchor': 'end', 'font-size': 14, 'font-weight': 700, fill: col, 'font-family': F_BODY });
    });
    txt(Pl.g, Pl.X(0.3), Pl.Y(0.148), 'steeper line → smaller resistance', { 'font-size': 13.5, fill: C.muted, 'font-family': F_BODY, 'font-style': 'italic' });
  }
  (SHARED.redraw = SHARED.redraw || []).push(drawGraph);

  /* ---------- calculation, in the order of the manual ---------- */
  const ids = SER ? ['R1', 'R2', 'RT', 'RE', 'pe'] : ['R1', 'R2', 'inv', 'RT', 'RE', 'pe'];
  const IN = {}; ids.forEach(k => { IN[k] = $(`${P}-in-${k}`); });
  const wk = k => $(`${P}-w-${k}`), chk = $(P + '-chk'), res = $(P + '-result');
  const sub = SER ? 's' : 'p', RTL = SER ? RS_T : RP_T;
  const val = k => parseNum(IN[k].value), str = k => IN[k].value.trim();
  function meanR() { return st.rows.length ? st.rows.reduce((a, r) => a + r.v / r.i, 0) / st.rows.length : NaN; }
  function workT() {
    const a = val('R1'), b = val('R2');
    if (SER) setWork(wk('RT'), isFinite(a) && isFinite(b) ? `= ${NUM('R1v', str('R1'))} + ${NUM('R2v', str('R2'))} = ${NUM('r-RT', (a + b).toFixed(0))}` : '');
    else {
      setWork(wk('inv'), isFinite(a) && isFinite(b) && a && b ? `= 1 ÷ ${NUM('R1v', str('R1'))} + 1 ÷ ${NUM('R2v', str('R2'))} = ${NUM('i1', (1 / a).toFixed(5))} + ${NUM('i2', (1 / b).toFixed(5))} = ${NUM('r-inv', (1 / a + 1 / b).toFixed(6))}` : '');
      const iv = val('inv'); setWork(wk('RT'), isFinite(iv) && iv ? `= 1 ÷ ${NUM('invv', str('inv'))} = ${NUM('r-RT', (1 / iv).toFixed(2))}` : '');
    }
  }
  function workE() { setWork(wk('RE'), st.rows.length ? `= (${st.rows.map(r => NUM('row' + r.s, (r.v / r.i).toFixed(2))).join(' + ')}) ÷ ${NUM('nR', st.rows.length)} = ${NUM('r-RE', meanR().toFixed(SER ? 1 : 2))}` : ''); }
  function workPE() { const e = val('RE'), t = val('RT'); setWork(wk('pe'), isFinite(e) && isFinite(t) && t ? `= |${NUM('REv', str('RE'))} − ${NUM('RTv', str('RT'))}| ÷ ${NUM('RTv2', str('RT'))} × 100 = ${NUM('r-pe', (Math.abs(e - t) / t * 100).toFixed(1))}` : ''); }
  Object.values(IN).forEach(i => i.addEventListener('input', () => { i.classList.remove('flag', 'okf'); workT(); workPE(); }));
  function check() {
    const v = {}; ids.forEach(k => { v[k] = val(k); }); const notes = [];
    Object.values(IN).forEach(i => i.classList.remove('flag', 'okf'));
    if (st.rows.length < 3) { chk.className = 'check-msg nudge'; chk.innerHTML = 'Record at least three rows (ideally all five, 2 to 10 V) before the calculation.'; res.hidden = true; return false; }
    const flag = (k, t) => { IN[k].classList.add('flag'); notes.push(t); }, ok = k => IN[k].classList.add('okf');
    if (near(v.R1, R1L, .001)) ok('R1'); else if (near(v.R1, R2L, .001)) flag('R1', 'R₁ and R₂ are swapped: R₁ is the brown-black-brown-gold resistor, 100 Ω.'); else flag('R1', 'R₁ is the labelled value of the first resistor: brown-black-brown-gold, 10 × 10¹ = 100 Ω.');
    if (near(v.R2, R2L, .001)) ok('R2'); else if (near(v.R2, R1L, .001) && !near(v.R1, R1L, .001)) flag('R2', 'R₂ is the red-red-brown-gold resistor, 220 Ω.'); else flag('R2', 'R₂ is the labelled value of the second resistor: red-red-brown-gold, 22 × 10¹ = 220 Ω.');
    if (SER) {
      if (near(v.RT, RS_T, .002)) ok('RT');
      else if (near(v.RT, RP_T, .01)) flag('RT', 'That is the parallel value. In series the resistances simply add: R<sub>s</sub> = R₁ + R₂ = 320 Ω.');
      else if (near(v.RT, 1 / R1L + 1 / R2L, .02)) flag('RT', 'Reciprocals are for parallel. In series: R<sub>s</sub> = R₁ + R₂.');
      else flag('RT', 'R<sub>s</sub> = R₁ + R₂ = 100 + 220.');
    } else {
      const inv = 1 / R1L + 1 / R2L;
      if (near(v.inv, inv, .005)) ok('inv');
      else if (near(v.inv, 1 / RS_T, .01)) flag('inv', '1 ÷ (R₁ + R₂) is not the same as 1/R₁ + 1/R₂. Each reciprocal is taken first, then they are added: 0.01000 + 0.00455.');
      else if (near(v.inv, RS_T, .002)) flag('inv', 'That adds the resistances, the series rule. In parallel the reciprocals add: 1/R<sub>p</sub> = 1/R₁ + 1/R₂.');
      else flag('inv', '1/R<sub>p</sub> = 1/R₁ + 1/R₂ = 1/100 + 1/220, in 1/Ω.');
      if (near(v.RT, RP_T, .005)) ok('RT');
      else if (near(v.RT, inv, .02)) flag('RT', 'That is 1/R<sub>p</sub>, not R<sub>p</sub>: the sum of the reciprocals still has to be inverted. R<sub>p</sub> = 1 ÷ 0.01455 ≈ 68.75 Ω.');
      else if (near(v.RT, RS_T, .002)) flag('RT', 'Adding the resistances is the series rule. In parallel R<sub>p</sub> is smaller than the smallest resistor: R<sub>p</sub> = 1 ÷ (1/R₁ + 1/R₂).');
      else if (near(v.RT, (R1L + R2L) / 2, .01)) flag('RT', 'The parallel value is not the average. R<sub>p</sub> = 1 ÷ (1/R₁ + 1/R₂), below the smaller resistor.');
      else flag('RT', 'R<sub>p</sub> = 1 ÷ (1/R<sub>p</sub>) with the value of 1/R<sub>p</sub> above.');
    }
    const mR = meanR();
    if (near(v.RE, mR, .004)) ok('RE');
    else if (near(v.RE, mR * st.rows.length, .01)) flag('RE', `That is the sum of the R column. Divide it by the number of rows, ${st.rows.length}.`);
    else if (near(v.RE, mR / 1000, .02)) flag('RE', 'The experimental value is a thousand times too small: in R = V/I the current must be in amperes, not mA.');
    else if (near(v.RE, mR * 1000, .02)) flag('RE', 'The experimental value is a thousand times too large: check the unit of the current.');
    else flag('RE', `The experimental R<sub>${sub}</sub> is the mean of the R = V/I column of the table.`);
    const pe = isFinite(v.RE) && isFinite(v.RT) && v.RT ? Math.abs(v.RE - v.RT) / v.RT * 100 : NaN;
    if (isFinite(pe) && Math.abs(v.pe - pe) <= .15) ok('pe');
    else if (isFinite(pe) && Math.abs(v.pe - pe / 100) <= .002 && pe > .05 && v.pe < pe / 10) flag('pe', 'That is the fraction. Multiply by 100 for a percentage.');
    else flag('pe', `% error = |R<sub>exp</sub> − R<sub>th</sub>| ÷ R<sub>th</sub> × 100, with the two values above.`);
    if (!notes.length) {
      chk.className = 'check-msg ok'; chk.innerHTML = SER ? 'All values check out. The measured resistance of the series pair matches R₁ + R₂ within the tolerance of the resistors.' : 'All values check out. The measured resistance of the parallel pair matches 1 ÷ (1/R₁ + 1/R₂), and it is smaller than either resistor.';
      res.hidden = false;
      res.innerHTML = `<h3>Result: ${NAME} combination</h3><table class="res-t"><thead><tr><th></th><th>R<sub>${sub}</sub></th></tr></thead><tbody><tr><td>Theoretical value</td><td>${NUM('resT', str('RT'))} Ω</td></tr><tr><td>Experimental value</td><td>${NUM('resE', str('RE'))} Ω</td></tr><tr><td>Percentage error</td><td>${NUM('resP', str('pe'))} %</td></tr></tbody></table>`;
      return true;
    }
    chk.className = 'check-msg nudge'; chk.innerHTML = 'Not yet:<ul>' + notes.map(n => `<li>${n}</li>`).join('') + '</ul>'; res.hidden = true;
    return false;
  }
  $(P + '-check').addEventListener('click', guard(check));

  /* ---------- traceable calculation ---------- */
  const lSym = (row, k) => document.querySelector(`#${P}-cr-${row} label .sym[data-sym="${k}"]`);
  const wNum = (k, ref) => wk(k) && wk(k).querySelector(`.num[data-ref="${ref}"]`);
  const firstR = () => { const r = st.rows[0]; return r ? rowCell(r.s, 3) : null; };
  function INFO(k) {
    const m = /^row(\d+)$/.exec(k);
    if (m) { const s = +m[1], r = st.rows.find(q => q.s === s); return { title: '', nm: `R = V/I for the ${s} V row`, where: r ? `${r.v.toFixed(2)} V ÷ ${r.i.toFixed(5)} A. Table, row "${s} V", last column.` : 'Table, last column.', src: () => rowCell(s, 3) }; }
    switch (k) {
      case 'R1': return { title: '<i>R</i><sub>1</sub>: first resistor, in Ω', nm: 'R₁', where: 'The label and the colour bands brown-black-brown-gold: 1, 0 and × 10, so 100 Ω (± 5 %).', src: () => r1Lab };
      case 'R2': return { title: '<i>R</i><sub>2</sub>: second resistor, in Ω', nm: 'R₂', where: 'The label and the colour bands red-red-brown-gold: 2, 2 and × 10, so 220 Ω (± 5 %).', src: () => r2Lab };
      case 'R1p': case 'R1v': return { title: '<i>R</i><sub>1</sub> from the line above', nm: 'R₁ in Ω', where: 'From the R₁ answer box.', src: () => IN.R1 };
      case 'R2p': case 'R2v': return { title: '<i>R</i><sub>2</sub> from the line above', nm: 'R₂ in Ω', where: 'From the R₂ answer box.', src: () => IN.R2 };
      case 'i1': return { title: '', nm: '1/R₁ in 1/Ω', where: `1 ÷ ${str('R1')}.`, src: () => IN.R1 };
      case 'i2': return { title: '', nm: '1/R₂ in 1/Ω', where: `1 ÷ ${str('R2')}.`, src: () => IN.R2 };
      case 'inv': return { title: '1/<i>R</i><sub>p</sub>: sum of the reciprocals, in 1/Ω', nm: '1/R<sub>p</sub>', where: 'Each resistance inverted, then added. Worked out in the line below.', src: () => wNum('inv', 'r-inv') || IN.inv };
      case 'r-inv': return { title: '', nm: '1/R<sub>p</sub> in 1/Ω', where: 'The result of this line. It goes into the answer box and is inverted next to give R<sub>p</sub>.', src: () => wNum('RT', 'invv') || lSym('RT', 'invp') };
      case 'invp': case 'invv': return { title: '1/<i>R</i><sub>p</sub> from the line above', nm: '1/R<sub>p</sub>', where: 'From the 1/R<sub>p</sub> answer box.', src: () => IN.inv };
      case 'RT': return { title: `Theoretical <i>R</i><sub>${sub}</sub>, in Ω`, nm: `R<sub>${sub}</sub>`, where: SER ? 'The sum of the two labelled values.' : 'One divided by the sum of the reciprocals.', src: () => wNum('RT', 'r-RT') || IN.RT };
      case 'r-RT': return { title: '', nm: `theoretical R<sub>${sub}</sub> in Ω`, where: 'The result of this line. It goes into the answer box, the percentage error and the Result.', src: () => wNum('pe', 'RTv') || lSym('pe', 'RTp') };
      case 'RE': return { title: `Experimental <i>R</i><sub>${sub}</sub>, in Ω`, nm: `experimental R<sub>${sub}</sub>`, where: 'The mean of the R = V/I values in the last column of the table.', src: () => wNum('RE', 'r-RE') || IN.RE };
      case 'VI': return { title: '<i>V</i>/<i>I</i>: resistance from each row', nm: 'V/I', where: 'Each row of the table: the voltmeter reading divided by the ammeter reading in A. Table, last column.', src: firstR };
      case 'nR': return { title: '', nm: 'the number of rows', where: 'How many rows of readings are in the table.', src: () => tbody };
      case 'r-RE': return { title: '', nm: `experimental R<sub>${sub}</sub> in Ω`, where: 'The result of this line. It goes into the answer box, the percentage error and the Result.', src: () => wNum('pe', 'REv') || lSym('pe', 'REp') };
      case 'pe': return { title: 'Percentage error', nm: '% error', where: 'How far the experimental value is from the theoretical value, as a percentage of the theoretical value.', src: () => wNum('pe', 'r-pe') || IN.pe };
      case 'REp': case 'REv': return { title: `Experimental <i>R</i><sub>${sub}</sub> from above`, nm: 'experimental value, in Ω', where: 'From the experimental answer box.', src: () => IN.RE };
      case 'RTp': case 'RTp2': case 'RTv': case 'RTv2': return { title: `Theoretical <i>R</i><sub>${sub}</sub> from above`, nm: 'theoretical value, in Ω', where: 'From the theoretical answer box.', src: () => IN.RT };
      case 'r-pe': return { title: '', nm: 'the percentage error', where: 'The result of this line. It goes into the answer box and the Result.', src: () => IN.pe.value.trim() ? IN.pe : null };
      case 'resT': return { title: '', nm: `theoretical R<sub>${sub}</sub> in Ω`, where: 'From the theoretical answer box.', src: () => IN.RT };
      case 'resE': return { title: '', nm: `experimental R<sub>${sub}</sub> in Ω`, where: 'From the experimental answer box: the mean of V/I.', src: () => IN.RE };
      case 'resP': return { title: '', nm: 'the percentage error', where: 'From the % error answer box.', src: () => IN.pe };
    }
    return null;
  }
  L.registerTrace($(P + '-calc'), INFO);

  /* ---------- start over ---------- */
  function reset() {
    Object.assign(st, { vset: 2, on: false, wires: [], rows: [], order: [], scatter: {}, ok: false, read: null, pending: null, share: false, last: null });
    AM.cur = AM.target = 0; VM.cur = VM.target = 0;
    Object.values(IN).forEach(i => { i.value = ''; i.classList.remove('flag', 'okf'); });
    L.traceHide(); ['RT', 'inv', 'pe'].forEach(k => wk(k) && setWork(wk(k), '')); chk.className = 'check-msg'; chk.innerHTML = ''; res.hidden = true; res.innerHTML = '';
    drawWires(); renderTable(); evaluate(); rsay('');
  }
  $(P + '-reset').addEventListener('click', guard(reset));
  L.onLeave[P + '-practical'] = () => L.tutStop();

  /* ---------- tutorial ---------- */
  const B = (b) => ({ svg, box: b });
  const RESBOX = B([TERMS.R1a.x - 30, 290, TERMS.R2b.x - TERMS.R1a.x + 60, 190]);
  async function wire(Tt, a, b, title, text) {
    await Tt.teach(title, text, { box: B([Math.min(TERMS[a].x, TERMS[b].x) - 24, Math.min(TERMS[a].y, TERMS[b].y) - 24, Math.abs(TERMS[a].x - TERMS[b].x) + 48, Math.abs(TERMS[a].y - TERMS[b].y) + 110]), label: `${TERMS[a].nm} → ${TERMS[b].nm}` });
    const A = TERMS[a], Bt = TERMS[b];
    await tween(1100, k => { const x = A.x + (Bt.x - A.x) * k, y = A.y + (Bt.y - A.y) * k; tmp.setAttribute('d', `M${A.x} ${A.y} C${A.x} ${A.y + 60} ${x} ${y + 60} ${x} ${y}`); });
    tmp.setAttribute('d', ''); addWire(a, b);
  }
  const METERS = B([314, 24, 562, 222]);
  async function reading(Tt, full, rig) {
    const r = st.read, mA = (r.i * 1000).toFixed(2), Rr = (r.v / r.i).toFixed(2);
    if (full) {
      await Tt.teach('Voltmeter reading', `The voltmeter scale runs 0 to 10 V with a small division of 0.2 V. The needle stops at ${r.v.toFixed(2)} V: the potential difference across the whole ${NAME} combination.`, { box: B(VM.dial), label: `V = ${r.v.toFixed(2)} V`, f: `V = ${r.v.toFixed(2)} V` });
      await Tt.teach('Ammeter reading', `The ammeter scale runs 0 to ${IMAX} mA with a small division of ${SER ? 1 : 4} mA. The needle stops at ${mA} mA, the total current. In amperes: ${mA} ÷ 1000 = ${r.i.toFixed(5)} A.`, { box: B(AM.dial), label: `I = ${mA} mA`, f: `I = ${mA} mA = ${r.i.toFixed(5)} A` });
      await Tt.teach('Supply setting vs V', `The supply is set to ${st.vset} V but the voltmeter reads ${r.v.toFixed(2)} V: a little is lost across the supply's internal resistance and the ammeter. The voltmeter value is the one used.`, { box: B([56, 296, 148, 66]), label: `set ${st.vset} V`, focus: [rig] });
      await Tt.teach('Record', 'Record copies both meter readings into a new row of the table.', { el: $(P + '-record'), label: 'Record', ms: 2400 });
      record(1);
      await Tt.teach('Row: V', `V = ${r.v.toFixed(2)} goes into the V column of the ${r.s} V row.`, { el: rowCell(r.s, 1), label: `V = ${r.v.toFixed(2)}` });
      renderTable(r.s, 2);
      await Tt.teach('Row: I', `I = ${r.i.toFixed(5)} A goes into the I column, in amperes.`, { el: rowCell(r.s, 2), label: `I = ${r.i.toFixed(5)}` });
      renderTable(r.s, 3);
      await Tt.teach(`Row: R${sub} = V/I`, `The last column divides the voltage by the current, giving the resistance of the whole ${NAME} pair.`, { el: rowCell(r.s, 3), label: 'R = V/I', f: `R<sub>${sub}</sub> = ${r.v.toFixed(2)} ÷ ${r.i.toFixed(5)} = ${Rr} Ω` });
      renderTable();
    } else {
      const text = `Both needles move up. The voltmeter reads ${r.v.toFixed(2)} V and the ammeter ${mA} mA = ${r.i.toFixed(5)} A. Record adds the row.`;
      Tt.step(`Supply ${st.vset} V`, text, `V = ${r.v.toFixed(2)} V · I = ${r.i.toFixed(5)} A`);
      await Tt.bringIn(Tt.rectOf(rig)); Tt.spot(METERS, `V = ${r.v.toFixed(2)} V · I = ${mA} mA`);
      await Tt.wait(Tt.rt(text));
      record();
      await Tt.teach(`Row ${st.vset} V`, 'V, I and R = V/I fill the new row.', { el: tbody.querySelector(`tr[data-s="${r.s}"]`), label: `${r.s} V row`, f: `R<sub>${sub}</sub> = ${r.v.toFixed(2)} ÷ ${r.i.toFixed(5)} = ${Rr} Ω` });
    }
  }
  async function run(Tt) {
    const rig = $(P + '-rig-frame');
    await Tt.teach('The bench', `A DC supply, an ammeter, a voltmeter and two resistors on a breadboard, to be joined in ${NAME}. Each part is shown in turn.`, { el: rig });
    await Tt.teach('DC supply', 'The supply gives 2 to 10 V in 2 V steps. The display shows the setting; the switch turns it ON and OFF.', { box: B([34, 264, 252, 262]), label: 'DC supply' });
    await Tt.teach('Supply terminals', 'Current leaves the supply at + (red) and returns at − (black).', { box: B([88, 446, 146, 60]), label: '+  and  −' });
    await Tt.teach('Ammeter', `Measures the current in milliamperes, 0 to ${IMAX} mA. It has a very low resistance and goes in series, so it carries the total current.`, { box: B(AM.box), label: 'ammeter' });
    await Tt.teach('Voltmeter', 'Measures the potential difference in volts, 0 to 10 V. It has a very high resistance and goes across the whole combination.', { box: B(VM.box), label: 'voltmeter' });
    await Tt.teach('R₁', 'The first resistor: brown (1), black (0), brown (× 10¹), gold (± 5 %), so 10 × 10 = 100 Ω.', { box: B([TERMS.R1a.x - 14, 290, TERMS.R1b.x - TERMS.R1a.x + 28, 170]), label: 'R₁ = 100 Ω' });
    await Tt.teach('R₂', 'The second resistor: red (2), red (2), brown (× 10¹), gold (± 5 %), so 22 × 10 = 220 Ω.', { box: B([TERMS.R2a.x - 14, 290, TERMS.R2b.x - TERMS.R2a.x + 28, 170]), label: 'R₂ = 220 Ω' });
    await Tt.teach('Breadboard posts', 'Each resistor has a post at each end, in the same column as its lead, so a wire to the post connects to that end of the resistor.', { box: RESBOX, label: 'four posts' });
    if (SER) {
      await Tt.teach('Wiring plan', 'One single loop: supply + → ammeter → R₁ → link → R₂ → supply −. The voltmeter then joins the free end of R₁ to the free end of R₂. Six wires in all.', { el: rig });
      await wire(Tt, 'P+', 'A+', 'Wire 1', 'Supply + to ammeter +: current enters the ammeter at its red terminal.');
      await wire(Tt, 'A-', 'R1a', 'Wire 2', 'Ammeter − to the left end of R₁.');
      await wire(Tt, 'R1b', 'R2a', 'Wire 3: the link', 'The right end of R₁ to the left end of R₂: the resistors are now end to end, in series. All the current that passes R₁ must pass R₂.');
      await wire(Tt, 'R2b', 'P-', 'Wire 4', 'The right end of R₂ back to supply −: the loop is closed.');
      await wire(Tt, 'V+', 'R1a', 'Wire 5', 'Voltmeter + to the free end of R₁, the end nearer the supply +.');
      await wire(Tt, 'V-', 'R2b', 'Wire 6', 'Voltmeter − to the free end of R₂: the voltmeter is now across both resistors together.');
    } else {
      await Tt.teach('Wiring plan', 'Two branches between the same two junctions: the left ends of R₁ and R₂ are joined, and so are the right ends. The ammeter goes before the junction so it carries the total current; the voltmeter goes across the pair. Seven wires in all.', { el: rig });
      await wire(Tt, 'P+', 'A+', 'Wire 1', 'Supply + to ammeter +: current enters the ammeter at its red terminal.');
      await wire(Tt, 'A-', 'R1a', 'Wire 2', 'Ammeter − to the left end of R₁.');
      await wire(Tt, 'R1a', 'R2a', 'Wire 3: left link', 'The left end of R₁ to the left end of R₂: this is the junction where the current divides.');
      await wire(Tt, 'R1b', 'R2b', 'Wire 4: right link', 'The right ends are joined too: R₁ and R₂ now share both ends, side by side, in parallel.');
      await wire(Tt, 'R2b', 'P-', 'Wire 5', 'The right junction back to supply −: the two branch currents meet again here and return to the supply.');
      await wire(Tt, 'V+', 'R2a', 'Wire 6', 'Voltmeter + to the left junction (the side nearer the supply +).');
      await wire(Tt, 'V-', 'R1b', 'Wire 7', 'Voltmeter − to the right junction: the voltmeter is across the parallel pair, so it reads the same V that is across each branch.');
    }
    await Tt.teach('Wiring checked on switch-on', 'The bench checks the circuit as soon as the supply is on. A meter in the wrong place, an open loop or resistors joined the wrong way give a message that explains the fault.', { el: msg, focus: [rig, msg], alt: METERS });
    await Tt.teach('Switch ON at 2 V', 'The supply starts at its lowest setting, 2 V, and is switched on. Both meters are in view to watch the needles.', { box: B([195, 355, 68, 40]), label: 'ON', ms: 2600, focus: [rig] });
    setOn(true);
    await Tt.teach('Circuit correct', `Both needles swing up and settle. The message under the bench confirms: R₁ and R₂ in ${NAME}, ammeter in series, voltmeter across the combination.`, { el: msg, ms: 3400, focus: [rig, msg], alt: METERS, label: 'needles move' });
    await reading(Tt, true, rig);
    for (const v of [4, 6, 8, 10]) {
      await Tt.teach(`Supply to ${v} V`, `▲ raises the supply by 2 V, to ${v} V. The meters stay in view while the needles move.`, { box: B([120, 374, 54, 38]), label: `${v} V`, ms: 2000, focus: [rig] });
      setV(v); await Tt.wait(900);
      await reading(Tt, false, rig);
    }
    /* exploration aside */
    setShare(true); const s = st.last.s;
    if (SER) await Tt.teach('Aside: voltage shares', `With the voltage shares shown, each resistor takes V = I R: V₁ = ${(Math.abs(s.i1) * 1000).toFixed(2)} mA × 99.4 Ω ≈ ${Math.abs(s.v1).toFixed(2)} V and V₂ ≈ ${Math.abs(s.v2).toFixed(2)} V. The larger resistor takes the larger share, and V₁ + V₂ is the voltage across the pair. (The real resistors are within their 5 % tolerance of the labels.)`, { box: RESBOX, label: 'V₁ + V₂ = V', f: `V₁ + V₂ = ${Math.abs(s.v1).toFixed(2)} + ${Math.abs(s.v2).toFixed(2)} = ${(Math.abs(s.v1) + Math.abs(s.v2)).toFixed(2)} V`, ms: 5200, focus: [rig] });
    else await Tt.teach('Aside: branch currents', `With the branch currents shown, each branch carries I = V ÷ R: I₁ ≈ ${(Math.abs(s.i1) * 1000).toFixed(1)} mA through R₁ and I₂ ≈ ${(Math.abs(s.i2) * 1000).toFixed(1)} mA through R₂. The smaller resistor takes the larger current, and I₁ + I₂ is the total current through the ammeter.`, { box: RESBOX, label: 'I₁ + I₂ = I', f: `I₁ + I₂ = ${(Math.abs(s.i1) * 1000).toFixed(1)} + ${(Math.abs(s.i2) * 1000).toFixed(1)} = ${(Math.abs(s.i1 + s.i2) * 1000).toFixed(1)} mA`, ms: 5200, focus: [rig] });
    setShare(false);
    await Tt.teach('Switch OFF', 'All five rows are recorded, so the supply is switched off and the resistors do not warm up.', { box: B([195, 355, 68, 40]), label: 'OFF', ms: 2600, focus: [rig] });
    setOn(false);
    await Tt.teach('The I–V graph', `Each row is one point. The ${NAME} points lie on a straight line through the origin; its slope is 1/R, so the steeper parallel line means the smaller resistance.`, { el: gsvg, label: 'I against V' });
    /* calculation */
    const calc = $(P + '-calc'), RE = meanR();
    await Tt.teach('Calculation', `In the order of the manual: R₁ and R₂ from the labels, the theoretical R${sub}, the experimental R${sub} from the table, then the percentage error. A dotted line runs from each symbol or number to its source.`, { el: calc });
    await Tt.teach('', '', { trace: lSym('R1', 'R1') });
    await Tt.teach('R₁', 'The labelled value of the first resistor.', { el: IN.R1, ms: 1400 }); await Tt.typeInto(IN.R1, '100'); await Tt.wait(400);
    await Tt.teach('', '', { trace: lSym('R2', 'R2') });
    await Tt.teach('R₂', 'The labelled value of the second resistor.', { el: IN.R2, ms: 1400 }); await Tt.typeInto(IN.R2, '220'); await Tt.wait(400);
    let RT;
    if (SER) {
      await Tt.teach('', '', { trace: lSym('RT', 'RT') });
      await Tt.traceLine(wk('RT'));
      RT = 320;
      await Tt.teach(`Theoretical R${sub}`, 'In series the resistances add.', { el: IN.RT, ms: 1400, f: 'R<sub>s</sub> = R₁ + R₂ = 100 + 220 = 320 Ω' }); await Tt.typeInto(IN.RT, '320'); await Tt.wait(400);
    } else {
      await Tt.teach('', '', { trace: lSym('inv', 'inv') });
      await Tt.traceLine(wk('inv'));
      await Tt.teach('1/Rp', 'In parallel the reciprocals add. Six decimal places keep the next step accurate.', { el: IN.inv, ms: 1600, f: '1/R<sub>p</sub> = 1/100 + 1/220 = 0.010000 + 0.004545 = 0.014545 /Ω' }); await Tt.typeInto(IN.inv, '0.014545'); await Tt.wait(400);
      await Tt.teach('', '', { trace: lSym('RT', 'RT') });
      await Tt.traceLine(wk('RT'));
      RT = +(1 / 0.014545).toFixed(2);
      await Tt.teach('Theoretical Rp', `The sum of the reciprocals is inverted: Rp = 1 ÷ 0.014545 = ${RT.toFixed(2)} Ω, smaller than the smaller resistor (100 Ω).`, { el: IN.RT, ms: 1600, f: `R<sub>p</sub> = 1 ÷ 0.014545 = ${RT.toFixed(2)} Ω` }); await Tt.typeInto(IN.RT, RT.toFixed(2)); await Tt.wait(400);
    }
    await Tt.teach('', '', { trace: lSym('RE', 'RE') });
    await Tt.teach('', '', { trace: lSym('RE', 'VI') });
    await Tt.traceLine(wk('RE'));
    const REs = RE.toFixed(SER ? 1 : 2);
    await Tt.teach(`Experimental R${sub}`, 'The mean of the R = V/I column.', { el: IN.RE, ms: 1400 }); await Tt.typeInto(IN.RE, REs); await Tt.wait(400);
    await Tt.teach('', '', { trace: lSym('pe', 'pe') });
    await Tt.traceLine(wk('pe'));
    const pe = Math.abs(+REs - RT) / RT * 100;
    await Tt.teach('% error', 'The result goes into the answer box.', { el: IN.pe, ms: 1400 }); await Tt.typeInto(IN.pe, pe.toFixed(1)); await Tt.wait(400);
    await Tt.teach('Check', SER ? 'Check compares each answer with the labels and the table, and catches the usual slips: the parallel formula used for series, mA read as A, a sum instead of a mean.' : 'Check compares each answer with the labels and the table, and catches the usual slips: resistances added as in series, 1/Rp left uninverted, mA read as A, a sum instead of a mean.', { el: $(P + '-check'), label: 'Check', ms: 3200 });
    check();
    await Tt.teach('Result', 'The theoretical and experimental values side by side, with the percentage error.', { el: res, label: 'Result' });
    for (const k of ['resT', 'resE', 'resP']) { const n = res.querySelector(`.num[data-ref="${k}"]`); if (n) await Tt.teach('', '', { trace: n }); }
    await Tt.teach('Done', `Experimental R${sub} ≈ ${REs} Ω against the theoretical ${RT.toFixed(SER ? 0 : 2)} Ω, a ${pe.toFixed(1)} % difference, well within the 5 % tolerance of the resistors. Hovering (or tapping) any symbol or number in the Calculation shows its meaning and source. Start over to wire the circuit by hand.`, { el: chk });
  }
  L.registerLab(P, {
    btn: $(P + '-tut'), scope: $(`view-${P}-practical`), reset,
    seed: () => { st.rng = L.mulberry32(SER ? 20261020 : 20261021); },
    run, cleanup: () => { st.rng = Math.random; tmp.setAttribute('d', ''); renderTable(); updStatus(); }
  });
  const api = { st, check, record, reset, addWire, removeWire, setOn, setV, setShare, meanR, IN, classify, evaluate, TERMS };
  reset();
  return api;
  }
  L.SERB = build('ser'); L.PARB = build('par');
})(window.SOL);

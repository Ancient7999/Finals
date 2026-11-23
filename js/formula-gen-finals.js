/**
 * Unlimited formula practice generators for Medical Physics Finals.
 * Scope: Chapters 3–6 (generators carried over from the PT2 site, unchanged)
 * and Chapter 7 (Atomic and Nuclear Physics, draft).
 * Same architecture as the PT2 generator:
 * FORMULA_METADATA + QUESTION_GENERATORS + variants, exposed as window.FinalsFormulaGen.
 */
(function (global) {
  'use strict';

  const G = 9.8;
  const C_LIGHT = 3e8;

  const FORMULA_METADATA = {
    stress:           { name: 'Stress',                description: 'Stress = F / A', variants: ['Stress', 'F', 'A'] },
    strain:           { name: 'Strain',                description: 'Strain = ΔL / L₀', variants: ['Strain', 'ΔL', 'L₀'] },
    young:            { name: "Young's modulus",       description: 'Y = (F/A) / (ΔL/L)', variants: ['Y', 'ΔL', 'ΔL from stress'] },
    shear:            { name: 'Shear modulus',         description: 'G = (F/A) / (Δx/L)', variants: ['G', 'Δx'] },
    bulk:             { name: 'Bulk modulus',          description: 'B = (F/A) / (ΔV/V)', variants: ['B', 'ΔV'] },
    density:          { name: 'Density',               description: 'ρ = m / V', variants: ['ρ', 'm', 'V'] },
    specificGravity:  { name: 'Specific gravity',      description: 'SG = ρ / ρ_water', variants: ['SG', 'ρ'] },
    pressureFA:       { name: 'Pressure',              description: 'P = F / A', variants: ['P', 'F', 'A'] },
    depthPressure:    { name: 'Pressure at depth',     description: 'P_G = ρ g h · P_abs = P_atm + ρ g h', variants: ['P_G', 'P_abs', 'h'] },
    pressureUnits:    { name: 'Pressure units',        description: '1 mmHg ≈ 133.3 Pa · 1 atm = 1.013 × 10⁵ Pa', variants: ['mmHg → Pa', 'Pa → mmHg', 'atm → Pa'] },
    hydraulic:        { name: "Pascal's principle",    description: 'F_in / A_in = F_out / A_out', variants: ['F_out', 'F_in', 'A_out'] },
    buoyancy:         { name: 'Buoyant force',         description: 'F_B = ρ_fluid V g', variants: ['F_B', 'V', 'apparent weight'] },
    surfaceTensionUnits: { name: 'Surface tension units', description: '1 dyne/cm = 10⁻³ N/m', variants: ['dyne/cm → N/m', 'N/m → dyne/cm'] },
    reflectionLaw:    { name: 'Law of reflection',     description: 'θᵢ = θᵣ (from the normal)', variants: ['θᵣ', 'angle to the surface'] },
    mirrorEquation:   { name: 'Mirror equation',       description: '1/d_o + 1/d_i = 1/f', variants: ['d_i', 'f', 'd_o'] },
    waveFreq:         { name: 'EM wave equation',      description: 'c = f λ', variants: ['f', 'λ'] },
    photonWavelength: { name: 'Photon energy from λ',  description: 'E = h c / λ', variants: ['E', 'λ'] },
    photoelectric:    { name: 'Photoelectric effect',  description: 'h f = Kₘₐₓ + φ', variants: ['Kₘₐₓ', 'f₀', 'φ'] },
    nucleons:         { name: 'Nucleon numbers',       description: 'A = Z + N', variants: ['N', 'A'] },
    halfLivesLeft:    { name: 'Half-lives',            description: 'N = N₀ / 2ⁿ', variants: ['N', 't'] },
    decayLaw:         { name: 'Decay law',             description: 'N = N₀ e^(−λt)', variants: ['N', 'λ'] },
    radUnits:         { name: 'Radiation units',       description: '1 Gy = 100 rad · 1 Sv = 100 rem · 1 Ci = 3.7 × 10¹⁰ Bq', variants: ['Gy → rad', 'Sv → rem', 'rad → Gy', 'Ci → Bq'] },
    decayProducts:    { name: 'Alpha and beta decay',  description: 'α: Z − 2, A − 4 · β⁻: Z + 1, A same', variants: ['α → A', 'α → Z', 'β⁻ → Z'] },
    chargeQne:        { name: 'Quantized charge',      description: 'Q = n e', variants: ['Q', 'n'] },
    coulomb:          { name: "Coulomb's law",         description: 'F = k Q₁ Q₂ / r²', variants: ['F', 'r', 'Q₂'] },
    eField:           { name: 'Electric field',        description: 'E = F / q = k Q / r²', variants: ['E from F', 'E from Q', 'F = qE'] },
    ePotential:       { name: 'Electric potential',    description: 'V = W / q = k Q / r', variants: ['V from Q', 'W', 'V from W'] },
    current:          { name: 'Electric current',      description: 'I = Q / t', variants: ['I', 'Q', 't'] },
    ohm:              { name: "Ohm's law",             description: 'V = I R', variants: ['V', 'I', 'R'] },
    resistivity:      { name: 'Resistance and resistivity', description: 'R = ρ L / A', variants: ['R', 'ρ', 'L', 'A'] },
    currentDensity:   { name: 'Current density',       description: 'J = I / A = σ E · E = V / L', variants: ['J', 'E', 'ρ = E / J'] },
    magForce:         { name: 'Magnetic force',        description: 'F = q v B sin θ', variants: ['F', 'B'] },
    emUnits:          { name: 'Tesla, gauss and eV',   description: '1 T = 10⁴ G · 1 eV = 1.6 × 10⁻¹⁹ J', variants: ['T → G', 'G → T', 'eV → J'] },
    continuity:       { name: 'Continuity',            description: 'A₁ v₁ = A₂ v₂', variants: ['v₂', 'A₂', 'v₁'] },
    massFlow:         { name: 'Mass & volume flow',    description: 'ṁ = ρ A v · Q = A v', variants: ['ṁ', 'Q', 'v'] },
    bernoulli:        { name: "Bernoulli's equation",  description: 'P + ½ρv² + ρgh = constant', variants: ['ΔP from speeds', 'ΔP from height', 'v₂ from ΔP'] },
    viscosity:        { name: 'Viscous force',         description: 'F = η A v / y', variants: ['F', 'η', 'v', 'y'] },
    poiseuille:       { name: "Poiseuille's law",      description: 'Q = π r⁴ ΔP / (8 η L)', variants: ['Q', 'ΔP', 'radius ratio', 'η'] },
    laplaceCylinder:  { name: "Laplace's law (vessel)", description: 'T = P × r', variants: ['T', 'P', 'r'] },
    wallStress:       { name: 'Wall stress',           description: 'σ = Pₜ R / μ', variants: ['σ', 'Pₜ', 'μ'] },
    reynolds:         { name: 'Reynolds number',       description: 'Re = ρ v D / η', variants: ['Re', 'v', 'D'] },
    surfaceTension:   { name: 'Surface tension',       description: 'T = F / L', variants: ['T', 'F', 'L'] },
    alveolus:         { name: 'Alveolar pressure',     description: 'P = 2T / r', variants: ['P', 'T', 'r'] },
    waveSpeed:        { name: 'Wave speed',            description: 'v = f λ', variants: ['v', 'f', 'λ'] },
    periodFreq:       { name: 'Period and frequency',  description: 'T = 1 / f', variants: ['T', 'f'] },
    soundSpeed:       { name: 'Speed of sound',        description: 'v = √(B / ρ)', variants: ['v', 'B', 'ρ'] },
    dopplerSource:    { name: 'Doppler effect (source moving)', description: 'f′ = f × v / (v ∓ v_S)', variants: ['towards', 'away', 'v_S'] },
    mach:             { name: 'Mach number',           description: 'Ma = v_S / v', variants: ['Ma', 'v_S'] },
    tempConvert:      { name: 'Temperature scales',    description: 'T_K = T_C + 273 · T_F = (9/5)T_C + 32', variants: ['C → K', 'K → C', 'C → F', 'F → C'] },
    refractiveIndex:  { name: 'Refractive index',      description: 'n = c / v', variants: ['n', 'v'] },
    snell:            { name: "Snell's law",           description: 'n₁ sin θ₁ = n₂ sin θ₂', variants: ['θ₂', 'n₂', 'θ₁'] },
    criticalAngle:    { name: 'Critical angle',        description: 'sin θc = n₂ / n₁', variants: ['θc', 'n₁'] },
    mirrorFocal:      { name: 'Mirror focal length',   description: 'f = r / 2', variants: ['f', 'r'] },
    thinLens:         { name: 'Thin lens equation',    description: '1/d_o + 1/d_i = 1/f', variants: ['d_i', 'f', 'd_o'] },
    magnification:    { name: 'Magnification',         description: 'm = h_i / h_o = −d_i / d_o', variants: ['m', 'h_i', 'd_i'] },
    lensPower:        { name: 'Lens power',            description: 'P = 1 / f', variants: ['P', 'f'] },
    powerSum:         { name: 'Lenses in contact',     description: 'P = P₁ + P₂', variants: ['P', 'P₂'] },
    separatedLenses:  { name: 'Lenses apart',          description: '1/f = 1/f₁ + 1/f₂ − r / (f₁ f₂)', variants: ['f', 'r = 0 check'] },
    simpleMagnifier:  { name: 'Simple magnifier',        description: 'M = 25 / f   (f in cm)', variants: ['M', 'f'] },
    photonEnergy:    { name: 'Photon energy',           description: 'E = h f', variants: ['E', 'f'] },
    deBroglie:       { name: 'de Broglie wavelength',   description: 'λ = h / (m v)', variants: ['λ', 'v', 'm'] },
    nuclearRadius:   { name: 'Nuclear radius',          description: 'r = 1.2×10⁻¹⁵ × A⅓', variants: ['r', 'A'] },
    halfLife:        { name: 'Half-life',               description: 'λ = 0.693 / T½', variants: ['λ', 'T½'] },
    activity:        { name: 'Activity',                description: 'R = λ N', variants: ['R', 'N', 'λ'] },
    absorbedDose:    { name: 'Absorbed dose',           description: 'D = E / m', variants: ['D', 'E', 'm'] },
    doseEquivalent:  { name: 'Dose equivalent',         description: 'H = D × QF', variants: ['H', 'D', 'QF'] }
  };

  /* —— helpers (as in Finals) —— */
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function shuffle(a) { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = x[i]; x[i] = x[j]; x[j] = t; } return x; }
  function toSuperscript(exp) { const map = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '+': '⁺' }; return String(exp).split('').map(function (c) { return map[c] || c; }).join(''); }
  /* never a trailing zero after the point: 2.0 → 2, 1.50 → 1.5 (whole numbers untouched) */
  function trimZeros(t) { t = String(t); return t.indexOf('.') < 0 ? t : t.replace(/0+$/, '').replace(/\.$/, ''); }
  function fmtSci(n, digits) {
    if (!Number.isFinite(n)) return String(n);
    const d = digits == null ? 3 : digits; const abs = Math.abs(n);
    if (abs !== 0 && (abs >= 1e4 || abs < 1e-2)) {
      let exp = Math.floor(Math.log10(abs)); let mant = n / Math.pow(10, exp);
      if (Math.abs(Number(mant.toFixed(d))) >= 10) { exp += 1; mant = n / Math.pow(10, exp); }
      return trimZeros(mant.toFixed(d)) + ' × 10' + toSuperscript(exp);
    }
    if (Math.abs(n - Math.round(n)) < 1e-9) return String(Math.round(n)).replace('-', '−');
    return trimZeros(n.toFixed(d)).replace('-', '−');
  }
  function fmtWithUnit(n, unit, digits) { return fmtSci(n, digits) + (unit ? ' ' + unit : ''); }
  function mapLine(valueText, symbol) { return valueText + ' → ' + symbol; }
  const R2D = 180 / Math.PI, D2R = Math.PI / 180;

  /**
   * Options from the correct value plus distractors. Works for negative answers
   * (sign-flip distractor allowed) and for pure ratios (unit '').
   * Labels are compared as text, so the 4 options are always distinct.
   */
  function buildOpts(ans, unit, digits, extra) {
    const mults = [0.25, 0.5, 2, 4, 0.1, 10, 0.2, 5, 1.5, 0.75, 3, 1 / 3];
    const vals = [ans]; const labels = [fmtWithUnit(ans, unit, digits)];
    function tryAdd(c) {
      if (!Number.isFinite(c)) return;
      const minDiff = Math.max(Math.abs(ans) * 0.08, 1e-30);
      if (!vals.every(function (v) { return Math.abs(v - c) >= minDiff; })) return;
      const l = fmtWithUnit(c, unit, digits); if (labels.indexOf(l) >= 0) return;
      vals.push(c); labels.push(l);
    }
    (extra || []).forEach(function (c) { if (vals.length < 4) tryAdd(c); });
    let tries = 0;
    while (vals.length < 4 && tries < 80) { tries++; tryAdd(ans * pick(mults)); }
    let k = 1; while (vals.length < 4 && k < 200) { tryAdd(ans === 0 ? k : ans * (1 + 0.37 * k)); k++; }
    while (vals.length < 4) {
      const c = (ans === 0 ? (vals.length + 1) : ans * (10 + vals.length * 10));
      let l = fmtWithUnit(c, unit, digits);
      if (labels.indexOf(l) >= 0) l = l + ' '; // unique fallback label
      vals.push(c); labels.push(l);
    }
    const order = shuffle([0, 1, 2, 3]);
    return { options: order.map(function (i) { return labels[i]; }), correct: order.indexOf(0), value: ans };
  }

  function pack(meta) {
    const md = FORMULA_METADATA[meta.key];
    return {
      type: 'mcq',
      id: 'FORMF_' + meta.key + '_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e6).toString(36),
      cat: 'Formulas · ' + md.name,
      q: meta.q, options: meta.built.options, correct: meta.built.correct, answerValue: meta.built.value,
      explain: meta.explain,
      formulaKey: meta.key, _formulaVariant: meta.variant,
      formulaHint: meta.hint, formulaMap: meta.map || [], formulaPlugIn: meta.plug || '',
      formulaSteps: meta.steps || [], formulaName: md.name, formulaEq: md.description,
      formulaWorked: meta.worked || null,
      __formulaMode: true
    };
  }
  /* the specific case of a ± formula, shown between the original formula and the rearranged one */
  const WORKED_CASE = {
    dopplerSource: {
      0: { note: 'Source moves towards the listener: take the minus sign, v − v_S, so f′ is higher than f.' },
      1: { note: 'Source moves away from the listener: take the plus sign, v + v_S, so f′ is lower than f.' },
      2: { note: 'Source moves towards the listener: take the minus sign, then solve for v_S.', eq: 'f′ = f × v / (v − v_S)' }
    }
  };
  /** Common finish: steps = [formula, plug-in, result]. */
  function done(key, variant, q, hint, map, plug, ans, unit, digits, extra, explainTail) {
    const res = fmtWithUnit(ans, unit, digits);
    // worked help for "Show formula": the generator's own givens, formula, rearranged form and numbers
    const base = FORMULA_METADATA[key].description, lhs = String(hint).split('=')[0].trim();
    const branch = WORKED_CASE[key] && WORKED_CASE[key][variant];
    // a reciprocal form (1/d_i = …): the numbers give 1/d_i in unit⁻¹ first, then its inverse is the distance asked for
    const recip = /^1\s*\/\s*(.+)$/.exec(lhs), inner = recip && /^1 \/ \((.*)\)$/.exec(String(plug));
    const target = recip ? recip[1].trim() : lhs;
    const sub = inner ? lhs + ' = ' + inner[1] + ' = ' + fmtWithUnit(1 / ans, unit ? unit + '⁻¹' : '', digits) + ', so ' + target + ' = ' + plug : lhs + ' = ' + plug;
    const resLine = target + ' = ' + res;
    const worked = {
      caseNote: branch ? branch.note : '',
      branch: branch && branch.eq && branch.eq !== hint ? branch.eq : '',
      givens: (map || []).map(function (l) { const p = String(l).split(' → '); return p.length === 2 ? p[1] + ' = ' + p[0] : String(l); }),
      equation: base,
      rearranged: hint !== base ? hint : '',
      substitution: sub,
      result: resLine
    };
    return pack({ key: key, variant: variant, q: q, hint: hint, map: map, plug: plug, worked: worked,
      steps: inner ? [hint, sub, resLine] : [hint, '= ' + plug, '= ' + res],
      explain: (inner ? sub + ' = ' + res : hint + ' = ' + plug + ' = ' + res) + '.' + (explainTail ? ' ' + explainTail : ''),
      built: buildOpts(ans, unit, digits, extra) });
  }

  /* —— Chapter 3 —— */
  function genContinuity() {
  const v = randInt(0, 2);
  const A1 = pick([0.04, 0.08, 0.1, 0.12]);
  const factor = pick([2, 4, 5, 10]);
  const A2 = A1 / factor;
  const v1 = pick([0.25, 0.4, 0.5, 0.8, 1.0]);
  const v2 = v1 * (A1 / A2);
  if (v === 0) return done('continuity', v,
    'Blood flows through a vessel of area ' + fmtSci(A1) + ' m² at ' + fmtSci(v1) + ' m/s. The vessel narrows to ' + fmtSci(A2) + ' m². What is the speed after the narrowing?',
    'v₂ = v₁ (A₁ / A₂)',
    [mapLine(fmtSci(A1) + ' m²', 'A₁'), mapLine(fmtSci(v1) + ' m/s', 'v₁'), mapLine(fmtSci(A2) + ' m²', 'A₂')],
    fmtSci(v1) + ' · (' + fmtSci(A1) + ' / ' + fmtSci(A2) + ')', v2, 'm/s', 3);
  if (v === 1) return done('continuity', v,
    'A fluid flows at ' + fmtSci(v1) + ' m/s in a section of area ' + fmtSci(A1) + ' m² and at ' + fmtSci(v2) + ' m/s downstream. What is the downstream cross-sectional area?',
    'A₂ = A₁ (v₁ / v₂)',
    [mapLine(fmtSci(v1) + ' m/s', 'v₁'), mapLine(fmtSci(A1) + ' m²', 'A₁'), mapLine(fmtSci(v2) + ' m/s', 'v₂')],
    fmtSci(A1) + ' · (' + fmtSci(v1) + ' / ' + fmtSci(v2) + ')', A2, 'm²', 3);
  return done('continuity', v,
    'A vessel narrows from ' + fmtSci(A1) + ' m² to ' + fmtSci(A2) + ' m². If the downstream speed is ' + fmtSci(v2) + ' m/s, what was the velocity before the narrowing?',
    'v₁ = v₂ (A₂ / A₁)',
    [mapLine(fmtSci(A1) + ' m²', 'A₁'), mapLine(fmtSci(A2) + ' m²', 'A₂'), mapLine(fmtSci(v2) + ' m/s', 'v₂')],
    fmtSci(v2) + ' · (' + fmtSci(A2) + ' / ' + fmtSci(A1) + ')', v1, 'm/s', 3);
}

function genMassFlow() {
  const v = randInt(0, 2);
  const rho = pick([1000, 1050, 1060]);
  const A = pick([0.01, 0.02, 0.04, 0.05]);
  const sp = pick([0.2, 0.4, 0.5, 0.8]);
  const Q = A * sp;
  const mdot = rho * Q;
  if (v === 0) return done('massFlow', v,
    'Blood of density ' + rho + ' kg/m³ flows at ' + fmtSci(sp) + ' m/s through a vessel of area ' + fmtSci(A) + ' m². What is the mass flow rate?',
    'ṁ = ρ A v',
    [mapLine(rho + ' kg/m³', 'ρ'), mapLine(fmtSci(sp) + ' m/s', 'v'), mapLine(fmtSci(A) + ' m²', 'A')],
    rho + ' · ' + fmtSci(A) + ' · ' + fmtSci(sp), mdot, 'kg/s', 3);
  if (v === 1) return done('massFlow', v,
    'A fluid flows at ' + fmtSci(sp) + ' m/s through an area of ' + fmtSci(A) + ' m². What is the volume flow rate?',
    'Q = A v',
    [mapLine(fmtSci(sp) + ' m/s', 'v'), mapLine(fmtSci(A) + ' m²', 'A')],
    fmtSci(A) + ' · ' + fmtSci(sp), Q, 'm³/s', 3);
  return done('massFlow', v,
    'The volume flow rate through a vessel is ' + fmtSci(Q) + ' m³/s and the cross-sectional area is ' + fmtSci(A) + ' m². What is the flow speed?',
    'v = Q / A',
    [mapLine(fmtSci(Q) + ' m³/s', 'Q'), mapLine(fmtSci(A) + ' m²', 'A')],
    fmtSci(Q) + ' / ' + fmtSci(A), sp, 'm/s', 3);
}

function genBernoulli() {
    const v = randInt(0, 2), rho = pick([1000, 1050, 1060]);
    if (v === 0) {
      const v1 = pick([0.5, 1, 1.5, 2, 3]), v2 = v1 * pick([2, 3, 4]);
      const dP = 0.5 * rho * (v2 * v2 - v1 * v1);
      return done('bernoulli', v, 'A fluid of density ' + rho + ' kg/m³ flows in a horizontal tube and speeds up from ' + v1 + ' m/s to ' + fmtSci(v2) + ' m/s. By how much does the pressure fall?',
        'ΔP = ½ ρ (v₂² − v₁²)', [mapLine(rho + ' kg/m³', 'ρ'), mapLine(v1 + ' m/s', 'v₁'), mapLine(fmtSci(v2) + ' m/s', 'v₂')],
        '½ · ' + rho + ' · (' + fmtSci(v2) + '² − ' + v1 + '²)', dP, 'Pa', 3, [0.5 * rho * v2 * v2, rho * (v2 * v2 - v1 * v1), 0.5 * rho * (v2 - v1)]);
    }
    if (v === 1) {
      const h = pick([0.2, 0.5, 1, 1.5, 2]);
      return done('bernoulli', v, 'A fluid of density ' + rho + ' kg/m³ flows at constant speed and rises ' + h + ' m. By how much does the pressure fall?',
        'ΔP = ρ g Δh', [mapLine(rho + ' kg/m³', 'ρ'), mapLine('9.8 m/s²', 'g'), mapLine(h + ' m', 'Δh')], rho + ' · 9.8 · ' + h, rho * G * h, 'Pa', 3, [rho * h, 0.5 * rho * G * h]);
    }
    const v1 = pick([0.5, 1, 2]), dP = pick([1000, 1500, 2000, 4000, 6000]);
    const v2 = Math.sqrt(v1 * v1 + 2 * dP / rho);
    return done('bernoulli', v, 'In a horizontal tube, fluid of density ' + rho + ' kg/m³ moves at ' + v1 + ' m/s. The pressure falls by ' + dP + ' Pa at a narrower section. What is the speed there?',
      'v₂ = √(v₁² + 2ΔP / ρ)', [mapLine(v1 + ' m/s', 'v₁'), mapLine(dP + ' Pa', 'ΔP'), mapLine(rho + ' kg/m³', 'ρ')], '√(' + v1 + '² + 2 · ' + dP + ' / ' + rho + ')', v2, 'm/s', 3, [Math.sqrt(2 * dP / rho), v1 + 2 * dP / rho]);
  }

  function genViscosity() {
    const v = randInt(0, 3);
    const eta = pick([1e-3, 2e-3, 3e-3, 4e-3, 0.1, 0.5]), A = pick([0.01, 0.02, 0.05, 0.1]), sp = pick([0.1, 0.2, 0.5, 1, 2]), y = pick([1e-3, 2e-3, 5e-3, 0.01]);
    const F = eta * A * sp / y;
    const m = { eta: mapLine(fmtSci(eta) + ' Pa·s', 'η'), A: mapLine(fmtSci(A) + ' m²', 'A'), v: mapLine(sp + ' m/s', 'v'), y: mapLine(fmtSci(y) + ' m', 'y'), F: mapLine(fmtSci(F) + ' N', 'F') };
    const base = 'A plate of area ' + fmtSci(A) + ' m² moves over a fluid layer ' + fmtSci(y) + ' m thick';
    if (v === 0) return done('viscosity', v, base + ' at ' + sp + ' m/s. The viscosity is ' + fmtSci(eta) + ' Pa·s. What force is needed?', 'F = η A v / y', [m.eta, m.A, m.v, m.y], fmtSci(eta) + ' · ' + fmtSci(A) + ' · ' + sp + ' / ' + fmtSci(y), F, 'N', 3, [eta * A * y / sp, eta * sp / (A * y)]);
    if (v === 1) return done('viscosity', v, base + ' at ' + sp + ' m/s, pulled by a force of ' + fmtSci(F) + ' N. What is the viscosity?', 'η = F y / (A v)', [m.F, m.A, m.v, m.y], fmtSci(F) + ' · ' + fmtSci(y) + ' / (' + fmtSci(A) + ' · ' + sp + ')', eta, 'Pa·s', 3);
    if (v === 2) return done('viscosity', v, base + '. The viscosity is ' + fmtSci(eta) + ' Pa·s and the force is ' + fmtSci(F) + ' N. At what speed does the plate move?', 'v = F y / (η A)', [m.F, m.y, m.eta, m.A], fmtSci(F) + ' · ' + fmtSci(y) + ' / (' + fmtSci(eta) + ' · ' + fmtSci(A) + ')', sp, 'm/s', 3);
    return done('viscosity', v, 'A plate of area ' + fmtSci(A) + ' m² moves at ' + sp + ' m/s over a fluid of viscosity ' + fmtSci(eta) + ' Pa·s, with a force of ' + fmtSci(F) + ' N. How thick is the fluid layer?', 'y = η A v / F', [m.eta, m.A, m.v, m.F], fmtSci(eta) + ' · ' + fmtSci(A) + ' · ' + sp + ' / ' + fmtSci(F), y, 'm', 3);
  }

  function genPoiseuille() {
    const v = randInt(0, 3);
    const r = pick([1e-3, 1.5e-3, 2e-3, 3e-3, 4e-3]), L = pick([0.05, 0.1, 0.2, 0.5]), eta = pick([3e-3, 4e-3, 1e-3]), dP = pick([100, 200, 500, 1000, 2000]);
    const Q = Math.PI * Math.pow(r, 4) * dP / (8 * eta * L);
    const mr = mapLine(fmtSci(r) + ' m', 'r'), mL = mapLine(L + ' m', 'L'), me = mapLine(fmtSci(eta) + ' Pa·s', 'η'), mP = mapLine(dP + ' Pa', 'ΔP'), mQ = mapLine(fmtSci(Q) + ' m³/s', 'Q');
    const tube = 'A tube of radius ' + fmtSci(r) + ' m and length ' + L + ' m carries a fluid of viscosity ' + fmtSci(eta) + ' Pa·s';
    if (v === 0) return done('poiseuille', v, tube + ' with a pressure difference of ' + dP + ' Pa. What is the volume flow rate?', 'Q = π r⁴ ΔP / (8 η L)', [mr, mP, me, mL], 'π · (' + fmtSci(r) + ')⁴ · ' + dP + ' / (8 · ' + fmtSci(eta) + ' · ' + L + ')', Q, 'm³/s', 3, [Q * 2, Q / r]);
    if (v === 1) return done('poiseuille', v, tube + ' at a flow rate of ' + fmtSci(Q) + ' m³/s. What pressure difference drives it?', 'ΔP = 8 η L Q / (π r⁴)', [mQ, me, mL, mr], '8 · ' + fmtSci(eta) + ' · ' + L + ' · ' + fmtSci(Q) + ' / (π · (' + fmtSci(r) + ')⁴)', dP, 'Pa', 3);
    if (v === 2) {
      const k = pick([0.5, 2, 3, 1.5, 0.8]); const ratio = Math.pow(k, 4);
      return done('poiseuille', v, 'All else unchanged, the radius of a vessel is multiplied by ' + k + '. By what factor does the flow rate change? (Q₂ / Q₁, no unit)', 'Q₂ / Q₁ = (r₂ / r₁)⁴',
        [mapLine(String(k), 'r₂ / r₁')], '(' + k + ')⁴', ratio, '', 3, [k, k * k, Math.pow(k, 3)]);
    }
    return done('poiseuille', v, tube.replace(' carries a fluid of viscosity ' + fmtSci(eta) + ' Pa·s', ' carries a fluid') + '. A pressure difference of ' + dP + ' Pa gives a flow rate of ' + fmtSci(Q) + ' m³/s. What is the viscosity?', 'η = π r⁴ ΔP / (8 Q L)', [mr, mP, mQ, mL], 'π · (' + fmtSci(r) + ')⁴ · ' + dP + ' / (8 · ' + fmtSci(Q) + ' · ' + L + ')', eta, 'Pa·s', 3);
  }

  function genLaplaceCylinder() {
    const v = randInt(0, 2), P = pick([8000, 10000, 13300, 16000, 20000]), r = pick([1e-3, 2e-3, 5e-3, 0.0125, 0.015]); const T = P * r;
    const mP = mapLine(P + ' Pa', 'P'), mr = mapLine(fmtSci(r) + ' m', 'r'), mT = mapLine(fmtSci(T) + ' N/m', 'T');
    if (v === 0) return done('laplaceCylinder', v, 'A blood vessel of radius ' + fmtSci(r) + ' m has an internal pressure of ' + P + ' Pa. What is the wall tension?', 'T = P × r', [mP, mr], P + ' × ' + fmtSci(r), T, 'N/m', 3, [P / r, P * r * r]);
    if (v === 1) return done('laplaceCylinder', v, 'A vessel of radius ' + fmtSci(r) + ' m has a wall tension of ' + fmtSci(T) + ' N/m. What is the pressure inside?', 'P = T / r', [mT, mr], fmtSci(T) + ' / ' + fmtSci(r), P, 'Pa', 3, [T * r]);
    return done('laplaceCylinder', v, 'A vessel at ' + P + ' Pa has a wall tension of ' + fmtSci(T) + ' N/m. What is its radius?', 'r = T / P', [mT, mP], fmtSci(T) + ' / ' + P, r, 'm', 3, [P / T]);
  }

  function genWallStress() {
    const v = randInt(0, 2), Pi = pick([12000, 13300, 16000, 20000]), Pe = pick([0, 500, 1000, 2000]), R = pick([2e-3, 5e-3, 0.01, 0.0125]), mu = pick([2e-4, 5e-4, 1e-3, 2e-3]);
    const Pt = Pi - Pe, s = Pt * R / mu;
    const mPt = mapLine(Pi + ' − ' + Pe + ' = ' + Pt + ' Pa', 'Pₜ'), mR = mapLine(fmtSci(R) + ' m', 'R'), mmu = mapLine(fmtSci(mu) + ' m', 'μ'), ms = mapLine(fmtSci(s) + ' Pa', 'σ');
    if (v === 0) return done('wallStress', v, 'A vessel has inside pressure ' + Pi + ' Pa and outside pressure ' + Pe + ' Pa. Its radius is ' + fmtSci(R) + ' m and its wall is ' + fmtSci(mu) + ' m thick. What is the wall stress?', 'σ = Pₜ R / μ', [mPt, mR, mmu], Pt + ' · ' + fmtSci(R) + ' / ' + fmtSci(mu), s, 'Pa', 3, [Pi * R / mu, Pt * R, Pt * mu / R]);
    if (v === 1) return done('wallStress', v, 'A vessel of radius ' + fmtSci(R) + ' m with a wall ' + fmtSci(mu) + ' m thick has a wall stress of ' + fmtSci(s) + ' Pa. What is the transmural pressure Pₜ?', 'Pₜ = σ μ / R', [ms, mmu, mR], fmtSci(s) + ' · ' + fmtSci(mu) + ' / ' + fmtSci(R), Pt, 'Pa', 3);
    return done('wallStress', v, 'A vessel has a transmural pressure of ' + Pt + ' Pa and radius ' + fmtSci(R) + ' m. Its wall stress is ' + fmtSci(s) + ' Pa. How thick is the wall?', 'μ = Pₜ R / σ', [mapLine(Pt + ' Pa', 'Pₜ'), mR, ms], Pt + ' · ' + fmtSci(R) + ' / ' + fmtSci(s), mu, 'm', 3);
  }

  function genReynolds() {
    const v = randInt(0, 2), rho = pick([1000, 1050, 1060]), eta = pick([3e-3, 4e-3, 1e-3]), sp = pick([0.1, 0.2, 0.3, 0.5, 1]), D = pick([5e-3, 0.01, 0.02, 0.025]);
    const Re = rho * sp * D / eta; const flow = Re < 2000 ? 'laminar' : 'turbulent';
    const mr = mapLine(rho + ' kg/m³', 'ρ'), mv = mapLine(sp + ' m/s', 'v'), mD = mapLine(fmtSci(D) + ' m', 'D'), me = mapLine(fmtSci(eta) + ' Pa·s', 'η');
    if (v === 0) return done('reynolds', v, 'Blood (density ' + rho + ' kg/m³, viscosity ' + fmtSci(eta) + ' Pa·s) flows at ' + sp + ' m/s in a vessel of diameter ' + fmtSci(D) + ' m. What is the Reynolds number? (no unit)', 'Re = ρ v D / η', [mr, mv, mD, me], rho + ' · ' + sp + ' · ' + fmtSci(D) + ' / ' + fmtSci(eta), Re, '', 3, [eta * sp * D / rho * 1e6, Re / 2], 'Re is ' + (Re < 2000 ? 'below' : 'above') + ' 2000, so the flow is ' + flow + '.');
    if (v === 1) return done('reynolds', v, 'A fluid (density ' + rho + ' kg/m³, viscosity ' + fmtSci(eta) + ' Pa·s) in a tube of diameter ' + fmtSci(D) + ' m has Re = ' + fmtSci(Re) + '. What is the flow speed?', 'v = Re η / (ρ D)', [mapLine(fmtSci(Re), 'Re'), me, mr, mD], fmtSci(Re) + ' · ' + fmtSci(eta) + ' / (' + rho + ' · ' + fmtSci(D) + ')', sp, 'm/s', 3);
    return done('reynolds', v, 'A fluid (density ' + rho + ' kg/m³, viscosity ' + fmtSci(eta) + ' Pa·s) flows at ' + sp + ' m/s with Re = ' + fmtSci(Re) + '. What is the tube diameter?', 'D = Re η / (ρ v)', [mapLine(fmtSci(Re), 'Re'), me, mr, mv], fmtSci(Re) + ' · ' + fmtSci(eta) + ' / (' + rho + ' · ' + sp + ')', D, 'm', 3);
  }

  function genSurfaceTension() {
    const v = randInt(0, 2), T = pick([0.025, 0.05, 0.07, 0.072, 0.0728]), L = pick([0.02, 0.05, 0.1, 0.2]); const F = T * L;
    if (v === 0) return done('surfaceTension', v, 'A surface force of ' + fmtSci(F) + ' N acts along a line ' + L + ' m long on a liquid surface. What is the surface tension?', 'T = F / L', [mapLine(fmtSci(F) + ' N', 'F'), mapLine(L + ' m', 'L')], fmtSci(F) + ' / ' + L, T, 'N/m', 3, [F * L]);
    if (v === 1) return done('surfaceTension', v, 'A liquid has a surface tension of ' + T + ' N/m. What force acts along a line ' + L + ' m long on its surface?', 'F = T × L', [mapLine(T + ' N/m', 'T'), mapLine(L + ' m', 'L')], T + ' × ' + L, F, 'N', 3, [T / L]);
    return done('surfaceTension', v, 'A liquid with surface tension ' + T + ' N/m pulls with ' + fmtSci(F) + ' N along a line on its surface. How long is the line?', 'L = F / T', [mapLine(fmtSci(F) + ' N', 'F'), mapLine(T + ' N/m', 'T')], fmtSci(F) + ' / ' + T, L, 'm', 3, [F * T]);
  }

  function genAlveolus() {
    const v = randInt(0, 2), T = pick([0.005, 0.01, 0.025, 0.05, 0.07]), r = pick([5e-5, 1e-4, 1.5e-4, 2e-4]); const P = 2 * T / r;
    if (v === 0) return done('alveolus', v, 'An alveolus of radius ' + fmtSci(r) + ' m has a lining with surface tension ' + T + ' N/m. What pressure is needed to keep it open?', 'P = 2T / r', [mapLine(T + ' N/m', 'T'), mapLine(fmtSci(r) + ' m', 'r')], '2 · ' + T + ' / ' + fmtSci(r), P, 'Pa', 3, [T / r, 4 * T / r]);
    if (v === 1) return done('alveolus', v, 'An alveolus of radius ' + fmtSci(r) + ' m needs ' + fmtSci(P) + ' Pa to stay open. What is the surface tension of its lining?', 'T = P r / 2', [mapLine(fmtSci(P) + ' Pa', 'P'), mapLine(fmtSci(r) + ' m', 'r')], fmtSci(P) + ' · ' + fmtSci(r) + ' / 2', T, 'N/m', 3, [P * r]);
    return done('alveolus', v, 'The lining of an alveolus has surface tension ' + T + ' N/m, and ' + fmtSci(P) + ' Pa keeps it open. What is its radius?', 'r = 2T / P', [mapLine(T + ' N/m', 'T'), mapLine(fmtSci(P) + ' Pa', 'P')], '2 · ' + T + ' / ' + fmtSci(P), r, 'm', 3, [T / P]);
  }

  /* —— Chapter 4 —— */
  function genWaveSpeed() {
    const v = randInt(0, 2), sp = pick([340, 343, 1482, 1540, 5941]), f = pick([256, 440, 512, 1000, 2000, 2.5e6, 5e6]); const lam = sp / f;
    if (v === 0) return done('waveSpeed', v, 'A wave has frequency ' + fmtSci(f) + ' Hz and wavelength ' + fmtSci(lam) + ' m. What is its speed?', 'v = f λ', [mapLine(fmtSci(f) + ' Hz', 'f'), mapLine(fmtSci(lam) + ' m', 'λ')], fmtSci(f) + ' × ' + fmtSci(lam), sp, 'm/s', 3, [f / lam]);
    if (v === 1) return done('waveSpeed', v, 'Sound travels at ' + sp + ' m/s with a wavelength of ' + fmtSci(lam) + ' m. What is its frequency?', 'f = v / λ', [mapLine(sp + ' m/s', 'v'), mapLine(fmtSci(lam) + ' m', 'λ')], sp + ' / ' + fmtSci(lam), f, 'Hz', 3, [sp * lam]);
    return done('waveSpeed', v, 'Sound of frequency ' + fmtSci(f) + ' Hz travels at ' + sp + ' m/s. What is its wavelength?', 'λ = v / f', [mapLine(sp + ' m/s', 'v'), mapLine(fmtSci(f) + ' Hz', 'f')], sp + ' / ' + fmtSci(f), lam, 'm', 3, [f / sp, sp * f]);
  }

  function genPeriodFreq() {
    const v = randInt(0, 1), f = pick([2, 4, 5, 10, 20, 50, 100, 250, 500, 1000]); const T = 1 / f;
    if (v === 0) return done('periodFreq', v, 'A wave has a frequency of ' + f + ' Hz. What is its time period?', 'T = 1 / f', [mapLine(f + ' Hz', 'f')], '1 / ' + f, T, 's', 3, [f, 2 / f]);
    return done('periodFreq', v, 'One full vibration takes ' + fmtSci(T) + ' s. What is the frequency?', 'f = 1 / T', [mapLine(fmtSci(T) + ' s', 'T')], '1 / ' + fmtSci(T), f, 'Hz', 3, [T]);
  }

  function genSoundSpeed() {
    const v = randInt(0, 2);
    const m = pick([{ B: 2.2e9, rho: 1000, n: 'water' }, { B: 2.25e9, rho: 1025, n: 'seawater' }, { B: 1.42e5, rho: 1.2, n: 'air' }, { B: 2.6e9, rho: 1060, n: 'soft tissue' }]);
    const sp = Math.sqrt(m.B / m.rho);
    if (v === 0) return done('soundSpeed', v, 'For ' + m.n + ', the bulk modulus is ' + fmtSci(m.B) + ' Pa and the density is ' + m.rho + ' kg/m³. What is the speed of sound?', 'v = √(B / ρ)', [mapLine(fmtSci(m.B) + ' Pa', 'B'), mapLine(m.rho + ' kg/m³', 'ρ')], '√(' + fmtSci(m.B) + ' / ' + m.rho + ')', sp, 'm/s', 3, [m.B / m.rho, Math.sqrt(m.rho / m.B)]);
    if (v === 1) return done('soundSpeed', v, 'Sound travels at ' + fmtSci(sp) + ' m/s in a medium of density ' + m.rho + ' kg/m³. What is its bulk modulus?', 'B = ρ v²', [mapLine(fmtSci(sp) + ' m/s', 'v'), mapLine(m.rho + ' kg/m³', 'ρ')], m.rho + ' · (' + fmtSci(sp) + ')²', m.B, 'Pa', 3, [m.rho * sp]);
    return done('soundSpeed', v, 'Sound travels at ' + fmtSci(sp) + ' m/s in a medium with bulk modulus ' + fmtSci(m.B) + ' Pa. What is its density?', 'ρ = B / v²', [mapLine(fmtSci(m.B) + ' Pa', 'B'), mapLine(fmtSci(sp) + ' m/s', 'v')], fmtSci(m.B) + ' / (' + fmtSci(sp) + ')²', m.rho, 'kg/m³', 3, [m.B / sp]);
  }

  function genDopplerSource() {
    const v = randInt(0, 2), c = pick([340, 343]), f = pick([400, 500, 600, 800, 1000]), vs = pick([10, 20, 25, 30, 34, 40]);
    const mv = mapLine(c + ' m/s', 'v'), mf = mapLine(f + ' Hz', 'f'), ms = mapLine(vs + ' m/s', 'v_S');
    if (v === 0) { const fp = f * c / (c - vs); return done('dopplerSource', v, 'A siren of ' + f + ' Hz moves towards a person at rest at ' + vs + ' m/s. Sound travels at ' + c + ' m/s. What frequency does the person hear?', "f′ = f × v / (v − v_S)", [mf, mv, ms], f + ' × ' + c + ' / (' + c + ' − ' + vs + ')', fp, 'Hz', 1, [f * c / (c + vs), f * (c + vs) / c, f], 'Towards each other, so f′ is higher than f.'); }
    if (v === 1) { const fp = f * c / (c + vs); return done('dopplerSource', v, 'A siren of ' + f + ' Hz moves away from a person at rest at ' + vs + ' m/s. Sound travels at ' + c + ' m/s. What frequency does the person hear?', "f′ = f × v / (v + v_S)", [mf, mv, ms], f + ' × ' + c + ' / (' + c + ' + ' + vs + ')', fp, 'Hz', 1, [f * c / (c - vs), f * (c - vs) / c, f], 'Moving apart, so f′ is lower than f.'); }
    const fp = f * c / (c - vs);
    return done('dopplerSource', v, 'A source of ' + f + ' Hz moves towards a person at rest, who hears ' + fmtSci(fp, 1) + ' Hz. Sound travels at ' + c + ' m/s. How fast is the source moving?', "v_S = v (1 − f / f′)", [mf, mapLine(fmtSci(fp, 1) + ' Hz', "f′"), mv], c + ' × (1 − ' + f + ' / ' + fmtSci(fp, 1) + ')', vs, 'm/s', 3);
  }

  function genMach() {
    const v = randInt(0, 1), c = pick([330, 340, 343]), Ma = pick([0.5, 0.8, 1.2, 1.5, 2, 2.3, 3]); const vs = Ma * c;
    if (v === 0) return done('mach', v, 'A plane flies at ' + fmtSci(vs) + ' m/s where sound travels at ' + c + ' m/s. What is its Mach number? (no unit)', 'Ma = v_S / v', [mapLine(fmtSci(vs) + ' m/s', 'v_S'), mapLine(c + ' m/s', 'v')], fmtSci(vs) + ' / ' + c, Ma, '', 3, [1 / Ma], Ma > 1 ? 'Ma > 1, so the flight is supersonic.' : 'Ma < 1, so the flight is subsonic.');
    return done('mach', v, 'A plane flies at Mach ' + Ma + ' where sound travels at ' + c + ' m/s. What is its speed?', 'v_S = Ma × v', [mapLine(String(Ma), 'Ma'), mapLine(c + ' m/s', 'v')], Ma + ' × ' + c, vs, 'm/s', 3, [c / Ma]);
  }

  function genTempConvert() {
    const v = randInt(0, 3);
    if (v === 0) { const C = pick([-40, -20, 0, 15, 25, 37, 100]); return done('tempConvert', v, 'Convert ' + fmtSci(C) + ' °C to kelvin.', 'T_K = T_C + 273', [mapLine(fmtSci(C) + ' °C', 'T_C')], fmtSci(C) + ' + 273', C + 273, 'K', 3, [C - 273, 273 - C, C + 32]); }
    if (v === 1) { const K = pick([233, 253, 273, 300, 310, 373]); return done('tempConvert', v, 'Convert ' + K + ' K to degrees Celsius.', 'T_C = T_K − 273', [mapLine(K + ' K', 'T_K')], K + ' − 273', K - 273, '°C', 3, [K + 273, 273 - K, K - 32]); }
    if (v === 2) { const C = pick([-40, -10, 0, 20, 37, 39, 100]); const F = 9 / 5 * C + 32; return done('tempConvert', v, 'Convert ' + fmtSci(C) + ' °C to degrees Fahrenheit.', 'T_F = (9/5) T_C + 32', [mapLine(fmtSci(C) + ' °C', 'T_C')], '(9/5) · ' + fmtSci(C) + ' + 32', F, '°F', 3, [9 / 5 * C - 32, 5 / 9 * C + 32, 5 / 9 * (C - 32)]); }
    const F = pick([-40, 14, 32, 50, 98.6, 212]); const C = 5 / 9 * (F - 32);
    return done('tempConvert', v, 'Convert ' + fmtSci(F) + ' °F to degrees Celsius.', 'T_C = (5/9)(T_F − 32)', [mapLine(fmtSci(F) + ' °F', 'T_F')], '(5/9) · (' + fmtSci(F) + ' − 32)', C, '°C', 3, [5 / 9 * F - 32, 9 / 5 * (F - 32), (F - 32) / 2]);
  }

  /* —— Chapter 5 —— */
  const MEDIA = [{ n: 1.33, name: 'water' }, { n: 1.5, name: 'glass' }, { n: 2.42, name: 'diamond' }, { n: 1.31, name: 'ice' }, { n: 1.36, name: 'ethyl alcohol' }, { n: 1.46, name: 'fused quartz' }];
  function genRefractiveIndex() {
    const v = randInt(0, 1), m = pick(MEDIA); const sp = C_LIGHT / m.n;
    if (v === 0) return done('refractiveIndex', v, 'Light travels at ' + fmtSci(sp) + ' m/s in ' + m.name + '. What is its refractive index? (c = 3 × 10⁸ m/s, no unit)', 'n = c / v', [mapLine('3 × 10⁸ m/s', 'c'), mapLine(fmtSci(sp) + ' m/s', 'v')], '3 × 10⁸ / ' + fmtSci(sp), m.n, '', 3, [1 / m.n, m.n - 1]);
    return done('refractiveIndex', v, m.name.charAt(0).toUpperCase() + m.name.slice(1) + ' has n = ' + m.n + '. What is the speed of light in it? (c = 3 × 10⁸ m/s)', 'v = c / n', [mapLine('3 × 10⁸ m/s', 'c'), mapLine(String(m.n), 'n')], '3 × 10⁸ / ' + m.n, sp, 'm/s', 3, [C_LIGHT * m.n]);
  }

  // Sketch data uses exactly the givens printed in the question, including rounding.
  function withDiagram(question, kind, values, target, precision) {
    question.formulaDiagram = { kind: kind, values: values, target: target, precision: precision };
    return question;
  }

  function genSnell() {
    const v = randInt(0, 2);
    for (;;) {
      const into = Math.random() < 0.5; const m = pick(MEDIA);
      const n1 = into ? 1 : m.n, n2 = into ? m.n : 1; const t1 = randInt(10, 70);
      const s2 = n1 * Math.sin(t1 * D2R) / n2; if (s2 >= 0.98) continue; // no refracted ray (total internal reflection): roll again
      const t2 = Math.asin(s2) * R2D; const a = into ? 'air into ' + m.name : m.name + ' into air';
      const mn = [mapLine(String(n1), 'n₁'), mapLine(String(n2), 'n₂')];
      if (v === 0) return withDiagram(done('snell', v, 'Light passes from ' + a + ' (n₁ = ' + n1 + ', n₂ = ' + n2 + ') at ' + t1 + '° to the normal. What is the angle of refraction?', 'θ₂ = sin⁻¹(n₁ sin θ₁ / n₂)', mn.concat(mapLine(t1 + '°', 'θ₁')), 'sin⁻¹(' + n1 + ' · sin ' + t1 + '° / ' + n2 + ')', t2, '°', 1, [t1 * n1 / n2 === t2 ? t1 : t1, Math.asin(Math.min(0.999, n2 * Math.sin(t1 * D2R) / n1 * 0.5 + 0.1)) * R2D, 90 - t2]), 'snell', { n1: n1, n2: n2, t1: t1 }, 't2', 1);
      if (v === 1) { if (!into) continue; return withDiagram(done('snell', v, 'Light in air hits a material at ' + t1 + '° to the normal and refracts at ' + trimZeros(t2.toFixed(1)) + '°. What is the refractive index of the material? (no unit)', 'n₂ = n₁ sin θ₁ / sin θ₂', [mapLine('1', 'n₁'), mapLine(t1 + '°', 'θ₁'), mapLine(trimZeros(t2.toFixed(1)) + '°', 'θ₂')], '1 · sin ' + t1 + '° / sin ' + trimZeros(t2.toFixed(1)) + '°', Math.sin(t1 * D2R) / Math.sin(t2.toFixed(1) * D2R), '', 3, [Math.sin(t2 * D2R) / Math.sin(t1 * D2R), t1 / t2 * 1.4]), 'snell', { n1: n1, t1: t1, t2: Number(t2.toFixed(1)) }, 'n2', 3); }
      return withDiagram(done('snell', v, 'Light passes from ' + a + ' (n₁ = ' + n1 + ', n₂ = ' + n2 + ') and refracts at ' + trimZeros(t2.toFixed(1)) + '° to the normal. What was the angle of incidence?', 'θ₁ = sin⁻¹(n₂ sin θ₂ / n₁)', mn.concat(mapLine(trimZeros(t2.toFixed(1)) + '°', 'θ₂')), 'sin⁻¹(' + n2 + ' · sin ' + trimZeros(t2.toFixed(1)) + '° / ' + n1 + ')', Math.asin(Math.min(1, n2 * Math.sin(t2.toFixed(1) * D2R) / n1)) * R2D, '°', 1, [t2 * 0.5 + 5, 90 - t1]), 'snell', { n1: n1, n2: n2, t2: Number(t2.toFixed(1)) }, 't1', 1);
    }
  }

  function genCriticalAngle() {
    const v = randInt(0, 1), m = pick(MEDIA); const n2 = 1; const tc = Math.asin(n2 / m.n) * R2D;
    if (v === 0) return withDiagram(done('criticalAngle', v, 'What is the critical angle for light going from ' + m.name + ' (n₁ = ' + m.n + ') into air (n₂ = 1)?', 'θc = sin⁻¹(n₂ / n₁)', [mapLine(String(m.n), 'n₁'), mapLine('1', 'n₂')], 'sin⁻¹(1 / ' + m.n + ')', tc, '°', 1, [90 - tc, Math.acos(1 / m.n) * R2D + 3, tc / 2]), 'critical', { n1: m.n, n2: n2, t2: 90 }, 't1', 1);
    return withDiagram(done('criticalAngle', v, 'Light going from a material into air has a critical angle of ' + trimZeros(tc.toFixed(1)) + '°. What is the refractive index of the material? (no unit)', 'n₁ = n₂ / sin θc', [mapLine('1', 'n₂'), mapLine(trimZeros(tc.toFixed(1)) + '°', 'θc')], '1 / sin ' + trimZeros(tc.toFixed(1)) + '°', 1 / Math.sin(tc.toFixed(1) * D2R), '', 3, [Math.sin(tc * D2R), 1 / Math.cos(tc * D2R)]), 'critical', { n2: n2, t1: Number(tc.toFixed(1)), t2: 90 }, 'n1', 3);
  }

  function genMirrorFocal() {
    const v = randInt(0, 1), r = pick([10, 16, 20, 30, 40, 50, 60, 80]);
    if (v === 0) return done('mirrorFocal', v, 'A concave mirror has a radius of curvature of ' + r + ' cm. What is its focal length?', 'f = r / 2', [mapLine(r + ' cm', 'r')], r + ' / 2', r / 2, 'cm', 3, [2 * r, r, r / 4]);
    return done('mirrorFocal', v, 'A concave mirror has a focal length of ' + r / 2 + ' cm. What is its radius of curvature?', 'r = 2f', [mapLine(r / 2 + ' cm', 'f')], '2 × ' + r / 2, r, 'cm', 3, [r / 4, r / 2]);
  }

  /** d_o is never equal to f (no image there); a negative d_i is a virtual image on the object side. */
  function lensPair() {
    for (;;) {
      const f = pick([5, 8, 10, 12, 15, 20, 25]) * (Math.random() < 0.8 ? 1 : -1);
      const dO = pick([4, 5, 6, 10, 12, 15, 20, 24, 30, 40, 60]);
      if (dO === f) continue;
      const dI = 1 / (1 / f - 1 / dO); if (!Number.isFinite(dI) || Math.abs(dI) > 500) continue;
      return { f: f, dO: dO, dI: dI };
    }
  }
  function imageWord(dI) { return dI > 0 ? 'd_i is positive: a real image on the other side of the lens.' : 'd_i is negative: a virtual image on the same side as the object.'; }
  function genThinLens() {
    const v = randInt(0, 2), p = lensPair(); const kind = p.f > 0 ? 'convex' : 'concave';
    if (v === 0) return done('thinLens', v, 'An object is ' + p.dO + ' cm from a ' + kind + ' lens of focal length ' + fmtSci(p.f) + ' cm. What is the image distance d_i?', '1/d_i = 1/f − 1/d_o', [mapLine(p.dO + ' cm', 'd_o'), mapLine(fmtSci(p.f) + ' cm', 'f')], '1 / (1/' + fmtSci(p.f) + ' − 1/' + p.dO + ')', p.dI, 'cm', 3, [-p.dI, 1 / (1 / p.f + 1 / p.dO), p.dO - p.f], imageWord(p.dI));
    if (v === 1) return done('thinLens', v, 'An object ' + p.dO + ' cm from a lens gives an image at d_i = ' + fmtSci(p.dI) + ' cm. What is the focal length?', '1/f = 1/d_o + 1/d_i', [mapLine(p.dO + ' cm', 'd_o'), mapLine(fmtSci(p.dI) + ' cm', 'd_i')], '1 / (1/' + p.dO + ' + 1/' + fmtSci(p.dI) + ')', p.f, 'cm', 3, [-p.f, p.dO + p.dI, 1 / (1 / p.dO - 1 / p.dI)]);
    return done('thinLens', v, 'A lens of focal length ' + fmtSci(p.f) + ' cm forms an image at d_i = ' + fmtSci(p.dI) + ' cm. Where is the object (d_o)?', '1/d_o = 1/f − 1/d_i', [mapLine(fmtSci(p.f) + ' cm', 'f'), mapLine(fmtSci(p.dI) + ' cm', 'd_i')], '1 / (1/' + fmtSci(p.f) + ' − 1/' + fmtSci(p.dI) + ')', p.dO, 'cm', 3, [-p.dO, 1 / (1 / p.f + 1 / p.dI)]);
  }

  function genMagnification() {
    const v = randInt(0, 2), p = lensPair(); const m = -p.dI / p.dO; const ho = pick([1, 2, 3, 4, 5]); const hi = m * ho;
    const look = (m < 0 ? 'inverted' : 'upright') + ', ' + (Math.abs(m) > 1 ? 'larger' : 'smaller') + ' than the object.';
    if (v === 0) return done('magnification', v, 'An object is ' + p.dO + ' cm from a lens and the image is at d_i = ' + fmtSci(p.dI) + ' cm. What is the magnification? (no unit)', 'm = −d_i / d_o', [mapLine(fmtSci(p.dI) + ' cm', 'd_i'), mapLine(p.dO + ' cm', 'd_o')], '−(' + fmtSci(p.dI) + ') / ' + p.dO, m, '', 3, [-m, p.dO / p.dI, 1 / m], 'The image is ' + look);
    if (v === 1) return done('magnification', v, 'An object ' + ho + ' cm tall is ' + p.dO + ' cm from a lens; the image is at d_i = ' + fmtSci(p.dI) + ' cm. What is the image height h_i?', 'h_i = −(d_i / d_o) h_o', [mapLine(ho + ' cm', 'h_o'), mapLine(fmtSci(p.dI) + ' cm', 'd_i'), mapLine(p.dO + ' cm', 'd_o')], '−(' + fmtSci(p.dI) + ' / ' + p.dO + ') × ' + ho, hi, 'cm', 3, [-hi, ho * p.dO / p.dI], hi < 0 ? 'The negative height means the image is inverted.' : 'The positive height means the image is upright.');
    return done('magnification', v, 'A lens gives a magnification of ' + fmtSci(m) + ' for an object ' + p.dO + ' cm away. What is the image distance d_i?', 'd_i = −m d_o', [mapLine(fmtSci(m), 'm'), mapLine(p.dO + ' cm', 'd_o')], '−(' + fmtSci(m) + ') × ' + p.dO, p.dI, 'cm', 3, [-p.dI, p.dO / m]);
  }

  function genLensPower() {
    const v = randInt(0, 1), fcm = pick([10, 20, 25, 40, 50, 100, -20, -25, -50]) ; const f = fcm / 100; const P = 1 / f;
    if (v === 0) return done('lensPower', v, 'A lens has a focal length of ' + fmtSci(fcm) + ' cm. What is its power?', 'P = 1 / f   (f in metres)', [mapLine(fmtSci(fcm) + ' cm = ' + fmtSci(f) + ' m', 'f')], '1 / ' + fmtSci(f), P, 'D', 3, [-P, 1 / fcm, fcm], P > 0 ? 'Positive power: a converging (convex) lens.' : 'Negative power: a diverging (concave) lens.');
    return done('lensPower', v, 'A lens has a power of ' + fmtSci(P) + ' D. What is its focal length?', 'f = 1 / P', [mapLine(fmtSci(P) + ' D', 'P')], '1 / ' + fmtSci(P), f, 'm', 3, [-f, P / 100]);
  }

  function genPowerSum() {
    const v = randInt(0, 1), P1 = pick([-3, -2, -1.75, -1, 1, 1.5, 2, 2.25, 3, 4]); let P2 = pick([-2.5, -1.5, -1, 0.5, 1, 2.25, 2.5, 3.5]);
    if (P1 + P2 === 0) P2 += 0.5;
    const P = P1 + P2;
    if (v === 0) return done('powerSum', v, 'Two thin lenses in contact have powers ' + fmtSci(P1) + ' D and ' + fmtSci(P2) + ' D. What is the power of the pair?', 'P = P₁ + P₂', [mapLine(fmtSci(P1) + ' D', 'P₁'), mapLine(fmtSci(P2) + ' D', 'P₂')], fmtSci(P1) + ' + (' + fmtSci(P2) + ')', P, 'D', 3, [P1 - P2, P1 * P2, -P]);
    return done('powerSum', v, 'Two thin lenses in contact give a total power of ' + fmtSci(P) + ' D. One has ' + fmtSci(P1) + ' D. What is the power of the other?', 'P₂ = P − P₁', [mapLine(fmtSci(P) + ' D', 'P'), mapLine(fmtSci(P1) + ' D', 'P₁')], fmtSci(P) + ' − (' + fmtSci(P1) + ')', P2, 'D', 3, [P + P1, -P2]);
  }

  function genSeparatedLenses() {
    const v = randInt(0, 1);
    for (;;) {
      const f1 = pick([10, 15, 20, 25, 30]), f2 = pick([10, 20, 30, 40]), r = v === 1 ? 0 : pick([2, 5, 10, 15]);
      const inv = 1 / f1 + 1 / f2 - r / (f1 * f2); if (Math.abs(inv) < 1e-3) continue; const f = 1 / inv;
      return done('separatedLenses', v, v === 0
        ? 'Two thin lenses of focal lengths ' + f1 + ' cm and ' + f2 + ' cm are ' + r + ' cm apart. What is the focal length of the pair?'
        : 'Two thin lenses of focal lengths ' + f1 + ' cm and ' + f2 + ' cm touch each other (r = 0). What is the focal length of the pair?',
        '1/f = 1/f₁ + 1/f₂ − r / (f₁ f₂)', [mapLine(f1 + ' cm', 'f₁'), mapLine(f2 + ' cm', 'f₂'), mapLine(r + ' cm', 'r')],
        '1 / (1/' + f1 + ' + 1/' + f2 + ' − ' + r + ' / (' + f1 + ' · ' + f2 + '))', f, 'cm', 3, [f1 + f2, 1 / (1 / f1 + 1 / f2 + r / (f1 * f2)), (f1 + f2) / 2]);
    }
  }

  /* —— Chapter 6 —— */
  function genSimpleMagnifier() {
    const v = randInt(0, 1);
    const f = pick([5, 8, 10, 12, 15, 20]);
    const M = 25 / f;
    if (v === 0) return done('simpleMagnifier', v,
      'A simple magnifier has a focal length of ' + f + ' cm. What is its angular magnification? (no unit)',
      'M = 25 / f', [mapLine(f + ' cm', 'f')], '25 / ' + f, M, '', 2, [25 * f, f / 25, 25 / (f / 100)]);
    return done('simpleMagnifier', v,
      'A simple magnifier has an angular magnification of ' + fmtSci(M, 2) + '. What is its focal length?',
      'f = 25 / M', [mapLine(fmtSci(M, 2), 'M')], '25 / ' + fmtSci(M, 2), f, 'cm', 2, [25 * M, M / 25]);
  }

  /* —— Chapter 7 —— */
  const H = 6.63e-34;
  const R0 = 1.2e-15;

  function genPhotonEnergy() {
    const v = randInt(0, 1);
    const f = pick([1e14, 5e14, 1e15, 2e15, 5e15, 1e18, 2e18]);
    const E = H * f;
    if (v === 0) return done('photonEnergy', v,
      'A photon has frequency ' + fmtSci(f) + ' Hz. What is its energy? (h = 6.63 × 10⁻³⁴ J·s)',
      'E = h f', [mapLine('6.63 × 10⁻³⁴ J·s', 'h'), mapLine(fmtSci(f) + ' Hz', 'f')],
      '6.63 × 10⁻³⁴ · ' + fmtSci(f), E, 'J', 3, [H / f, E * 1.6e-19]);
    return done('photonEnergy', v,
      'A photon has energy ' + fmtSci(E) + ' J. What is its frequency? (h = 6.63 × 10⁻³⁴ J·s)',
      'f = E / h', [mapLine(fmtSci(E) + ' J', 'E'), mapLine('6.63 × 10⁻³⁴ J·s', 'h')],
      fmtSci(E) + ' / 6.63 × 10⁻³⁴', f, 'Hz', 3);
  }

  function genDeBroglie() {
    const v = randInt(0, 2);
    const m = pick([1.67e-27, 9.1e-31, 0.02, 1e-25]);
    const sp = pick([1e6, 2e6, 20, 100, 1e5]);
    const lam = H / (m * sp);
    if (v === 0) return done('deBroglie', v,
      'A particle of mass ' + fmtSci(m) + ' kg moves at ' + fmtSci(sp) + ' m/s. What is its de Broglie wavelength? (h = 6.63 × 10⁻³⁴ J·s)',
      'λ = h / (m v)', [mapLine('6.63 × 10⁻³⁴', 'h'), mapLine(fmtSci(m) + ' kg', 'm'), mapLine(fmtSci(sp) + ' m/s', 'v')],
      '6.63 × 10⁻³⁴ / (' + fmtSci(m) + ' · ' + fmtSci(sp) + ')', lam, 'm', 3);
    if (v === 1) return done('deBroglie', v,
      'A particle of mass ' + fmtSci(m) + ' kg has de Broglie wavelength ' + fmtSci(lam) + ' m. What is its speed?',
      'v = h / (m λ)', [mapLine('6.63 × 10⁻³⁴', 'h'), mapLine(fmtSci(m) + ' kg', 'm'), mapLine(fmtSci(lam) + ' m', 'λ')],
      '6.63 × 10⁻³⁴ / (' + fmtSci(m) + ' · ' + fmtSci(lam) + ')', sp, 'm/s', 3);
    return done('deBroglie', v,
      'A particle moving at ' + fmtSci(sp) + ' m/s has de Broglie wavelength ' + fmtSci(lam) + ' m. What is its mass?',
      'm = h / (λ v)', [mapLine('6.63 × 10⁻³⁴', 'h'), mapLine(fmtSci(lam) + ' m', 'λ'), mapLine(fmtSci(sp) + ' m/s', 'v')],
      '6.63 × 10⁻³⁴ / (' + fmtSci(lam) + ' · ' + fmtSci(sp) + ')', m, 'kg', 3);
  }

  function genNuclearRadius() {
    const v = randInt(0, 1);
    const A = pick([12, 16, 27, 56, 64, 107, 238]);
    const r = R0 * Math.pow(A, 1 / 3);
    if (v === 0) return done('nuclearRadius', v,
      'What is the radius of a nucleus with mass number A = ' + A + '? (r₀ = 1.2 × 10⁻¹⁵ m)',
      'r = 1.2×10⁻¹⁵ × A⅓', [mapLine(String(A), 'A')],
      '1.2 × 10⁻¹⁵ · ' + A + '⅓', r, 'm', 3, [R0 * A, R0 * Math.pow(A, 1 / 2)]);
    return done('nuclearRadius', v,
      'A nucleus has radius ' + fmtSci(r) + ' m. What is its mass number A? (r₀ = 1.2 × 10⁻¹⁵ m)',
      'A = (r / 1.2×10⁻¹⁵)³', [mapLine(fmtSci(r) + ' m', 'r')],
      '(' + fmtSci(r) + ' / 1.2 × 10⁻¹⁵)³', A, '', 0);
  }

  function genHalfLife() {
    const v = randInt(0, 1);
    const T = pick([3.8, 15, 30, 50, 5730]);
    const lam = 0.693 / T;
    if (v === 0) return done('halfLife', v,
      'A radioactive sample has half-life ' + T + ' (time units). What is its decay constant λ?',
      'λ = 0.693 / T½', [mapLine(T + '', 'T½')], '0.693 / ' + T, lam, 'time⁻¹', 4);
    return done('halfLife', v,
      'A radioactive nuclide has decay constant ' + fmtSci(lam, 4) + ' (time⁻¹). What is its half-life?',
      'T½ = 0.693 / λ', [mapLine(fmtSci(lam, 4), 'λ')], '0.693 / ' + fmtSci(lam, 4), T, 'time', 2);
  }

  function genActivity() {
    const v = randInt(0, 2);
    const N = pick([1e12, 2e15, 5e18, 1e20]);
    const lam = pick([1e-6, 2e-7, 5e-8, 1e-5]);
    const R = lam * N;
    if (v === 0) return done('activity', v,
      'A sample contains ' + fmtSci(N) + ' radioactive nuclei with decay constant ' + fmtSci(lam) + ' s⁻¹. What is its activity?',
      'R = λ N', [mapLine(fmtSci(lam) + ' s⁻¹', 'λ'), mapLine(fmtSci(N), 'N')],
      fmtSci(lam) + ' · ' + fmtSci(N), R, 'Bq', 3);
    if (v === 1) return done('activity', v,
      'A sample has activity ' + fmtSci(R) + ' Bq and decay constant ' + fmtSci(lam) + ' s⁻¹. How many radioactive nuclei are present?',
      'N = R / λ', [mapLine(fmtSci(R) + ' Bq', 'R'), mapLine(fmtSci(lam) + ' s⁻¹', 'λ')],
      fmtSci(R) + ' / ' + fmtSci(lam), N, '', 3);
    return done('activity', v,
      'A sample of ' + fmtSci(N) + ' nuclei has activity ' + fmtSci(R) + ' Bq. What is the decay constant?',
      'λ = R / N', [mapLine(fmtSci(R) + ' Bq', 'R'), mapLine(fmtSci(N), 'N')],
      fmtSci(R) + ' / ' + fmtSci(N), lam, 's⁻¹', 3);
  }

  function genAbsorbedDose() {
    const v = randInt(0, 2);
    const E = pick([0.5, 1, 2, 5, 10]);
    const m = pick([0.05, 0.1, 0.5, 1, 2]);
    const D = E / m;
    if (v === 0) return done('absorbedDose', v,
      E + ' J of energy is absorbed by ' + m + ' kg of tissue. What is the absorbed dose?',
      'D = E / m', [mapLine(E + ' J', 'E'), mapLine(m + ' kg', 'm')],
      E + ' / ' + m, D, 'Gy', 3, [E * m, E]);
    if (v === 1) return done('absorbedDose', v,
      'A tissue of mass ' + m + ' kg receives an absorbed dose of ' + fmtSci(D) + ' Gy. How much energy was absorbed?',
      'E = D × m', [mapLine(fmtSci(D) + ' Gy', 'D'), mapLine(m + ' kg', 'm')],
      fmtSci(D) + ' · ' + m, E, 'J', 3);
    return done('absorbedDose', v,
      E + ' J of energy deposited gives an absorbed dose of ' + fmtSci(D) + ' Gy. What is the mass of the tissue?',
      'm = E / D', [mapLine(E + ' J', 'E'), mapLine(fmtSci(D) + ' Gy', 'D')],
      E + ' / ' + fmtSci(D), m, 'kg', 3);
  }

  function genDoseEquivalent() {
    const v = randInt(0, 2);
    const D = pick([0.01, 0.02, 0.05, 0.1, 0.5, 1, 2]);
    const QF = pick([1, 1, 2, 3, 5, 10, 20]);
    const H = D * QF;
    if (v === 0) return done('doseEquivalent', v,
      'An absorbed dose of ' + D + ' Gy is delivered by radiation with quality factor ' + QF + '. What is the dose equivalent?',
      'H = D × QF', [mapLine(D + ' Gy', 'D'), mapLine(String(QF), 'QF')],
      D + ' × ' + QF, H, 'Sv', 3, [D / QF, D + QF]);
    if (v === 1) return done('doseEquivalent', v,
      'The dose equivalent is ' + fmtSci(H) + ' Sv for radiation with QF = ' + QF + '. What was the absorbed dose?',
      'D = H / QF', [mapLine(fmtSci(H) + ' Sv', 'H'), mapLine(String(QF), 'QF')],
      fmtSci(H) + ' / ' + QF, D, 'Gy', 3);
    return done('doseEquivalent', v,
      'An absorbed dose of ' + D + ' Gy produces a dose equivalent of ' + fmtSci(H) + ' Sv. What is the quality factor?',
      'QF = H / D', [mapLine(fmtSci(H) + ' Sv', 'H'), mapLine(D + ' Gy', 'D')],
      fmtSci(H) + ' / ' + D, QF, '', 2);
  }

  /* —— Chapter 1 (Periodic Test 1): stress, strain and the three moduli —— */
  const E_CH = 1.602e-19, K_C = 9e9, EV = 1.6e-19;
  function genStress() {
    const v = randInt(0, 2), F = pick([200, 500, 800, 1200, 1500, 3000, 6000]), A = pick([2e-4, 5e-4, 1e-3, 4e-4, 2.5e-4]), s = F / A;
    if (v === 0) return done('stress', v, 'A force of ' + F + ' N acts on a bone of cross-sectional area ' + fmtSci(A) + ' m². What is the stress?',
      'Stress = F / A', [mapLine(F + ' N', 'F'), mapLine(fmtSci(A) + ' m²', 'A')], F + ' / ' + fmtSci(A), s, 'Pa', 3, [F * A, A / F * 1e8]);
    if (v === 1) return done('stress', v, 'A tendon of cross-sectional area ' + fmtSci(A) + ' m² carries a stress of ' + fmtSci(s) + ' Pa. What force acts on it?',
      'F = Stress × A', [mapLine(fmtSci(s) + ' Pa', 'Stress'), mapLine(fmtSci(A) + ' m²', 'A')], fmtSci(s) + ' × ' + fmtSci(A), F, 'N', 3);
    return done('stress', v, 'A force of ' + F + ' N produces a stress of ' + fmtSci(s) + ' Pa. What is the cross-sectional area?',
      'A = F / Stress', [mapLine(F + ' N', 'F'), mapLine(fmtSci(s) + ' Pa', 'Stress')], F + ' / ' + fmtSci(s), A, 'm²', 3);
  }
  function genStrain() {
    const v = randInt(0, 2), L0 = pick([0.2, 0.25, 0.3, 0.4, 0.5, 1.2, 2]), dL = L0 * pick([0.001, 0.002, 0.004, 0.005, 0.0025]), e = dL / L0;
    const mm = x => fmtSci(x * 1000) + ' mm';
    if (v === 0) return done('strain', v, 'A ' + L0 + ' m long specimen stretches by ' + mm(dL) + '. What is the strain?',
      'Strain = ΔL / L₀', [mapLine(mm(dL) + ' = ' + fmtSci(dL) + ' m', 'ΔL'), mapLine(L0 + ' m', 'L₀')], fmtSci(dL) + ' / ' + L0, e, '', 3, [dL * L0, e * 1000]);
    if (v === 1) return done('strain', v, 'A ' + L0 + ' m long wire reaches a strain of ' + fmtSci(e) + '. By how much does it stretch?',
      'ΔL = Strain × L₀', [mapLine(fmtSci(e), 'Strain'), mapLine(L0 + ' m', 'L₀')], fmtSci(e) + ' × ' + L0, dL, 'm', 3);
    return done('strain', v, 'A rod stretches by ' + mm(dL) + ' at a strain of ' + fmtSci(e) + '. What was its original length?',
      'L₀ = ΔL / Strain', [mapLine(fmtSci(dL) + ' m', 'ΔL'), mapLine(fmtSci(e), 'Strain')], fmtSci(dL) + ' / ' + fmtSci(e), L0, 'm', 3);
  }
  function genYoung() {
    const v = randInt(0, 2), L = pick([0.2, 0.25, 0.3, 0.4, 0.45]), A = pick([1e-4, 2e-4, 3e-4, 5e-4]), F = pick([1000, 1500, 2000, 3000, 5000]);
    const Y = pick([1e10, 1.5e10, 1.8e10, 2e10]), dL = F * L / (A * Y);
    const g = [mapLine(F + ' N', 'F'), mapLine(fmtSci(A) + ' m²', 'A'), mapLine(L + ' m', 'L')];
    if (v === 0) return done('young', v, 'A bone specimen ' + L + ' m long with area ' + fmtSci(A) + ' m² stretches by ' + fmtSci(dL) + ' m under ' + F + ' N. What is its Young\u2019s modulus?',
      'Y = (F/A) / (ΔL/L)', g.concat([mapLine(fmtSci(dL) + ' m', 'ΔL')]), '(' + F + ' / ' + fmtSci(A) + ') / (' + fmtSci(dL) + ' / ' + L + ')', Y, 'Pa', 3, [F / A, dL / L]);
    if (v === 1) return done('young', v, 'A bone ' + L + ' m long (area ' + fmtSci(A) + ' m², Y = ' + fmtSci(Y) + ' Pa) carries ' + F + ' N along its length. By how much does it change in length?',
      'ΔL = F L / (A Y)', g.concat([mapLine(fmtSci(Y) + ' Pa', 'Y')]), F + ' × ' + L + ' / (' + fmtSci(A) + ' × ' + fmtSci(Y) + ')', dL, 'm', 3);
    const s = pick([5e7, 1e8, 1.2e8, 1.5e8]), L2 = pick([0.35, 0.4, 0.45]), d2 = s * L2 / Y;
    return done('young', v, 'A femur ' + L2 + ' m long has Y = ' + fmtSci(Y) + ' Pa. How much does it shorten under a stress of ' + fmtSci(s) + ' Pa?',
      'ΔL = (Stress × L) / Y', [mapLine(fmtSci(s) + ' Pa', 'Stress'), mapLine(L2 + ' m', 'L'), mapLine(fmtSci(Y) + ' Pa', 'Y')], fmtSci(s) + ' × ' + L2 + ' / ' + fmtSci(Y), d2, 'm', 3);
  }
  function genShear() {
    const v = randInt(0, 1), F = pick([200, 400, 600, 900, 1200]), A = pick([1e-3, 2e-3, 4e-3, 5e-3]), L = pick([0.02, 0.04, 0.05, 0.1]), G = pick([8e7, 1e8, 2e8, 5e8]);
    const dx = F * L / (A * G);
    if (v === 0) return done('shear', v, 'A block of height ' + L + ' m and top area ' + fmtSci(A) + ' m² has its top pushed sideways by ' + fmtSci(dx) + ' m under a tangential force of ' + F + ' N. What is the shear modulus?',
      'G = (F/A) / (Δx/L)', [mapLine(F + ' N', 'F'), mapLine(fmtSci(A) + ' m²', 'A'), mapLine(fmtSci(dx) + ' m', 'Δx'), mapLine(L + ' m', 'L')], '(' + F + ' / ' + fmtSci(A) + ') / (' + fmtSci(dx) + ' / ' + L + ')', G, 'Pa', 3, [F / A, dx / L]);
    return done('shear', v, 'A pad ' + L + ' m thick with area ' + fmtSci(A) + ' m² (G = ' + fmtSci(G) + ' Pa) takes a tangential force of ' + F + ' N. How far does its top move sideways?',
      'Δx = F L / (A G)', [mapLine(F + ' N', 'F'), mapLine(L + ' m', 'L'), mapLine(fmtSci(A) + ' m²', 'A'), mapLine(fmtSci(G) + ' Pa', 'G')], F + ' × ' + L + ' / (' + fmtSci(A) + ' × ' + fmtSci(G) + ')', dx, 'm', 3);
  }
  function genBulk() {
    const v = randInt(0, 1), P = pick([1e6, 2e6, 5e6, 1e7, 2e7]), V = pick([1e-3, 2e-3, 5e-4, 0.01]), B = pick([2e9, 2.2e9, 5e9, 1e10]);
    const dV = P * V / B;
    if (v === 0) return done('bulk', v, 'A pressure of ' + fmtSci(P) + ' Pa reduces the volume of a ' + fmtSci(V) + ' m³ sample by ' + fmtSci(dV) + ' m³. What is the bulk modulus?',
      'B = (F/A) / (ΔV/V)', [mapLine(fmtSci(P) + ' Pa', 'F/A'), mapLine(fmtSci(dV) + ' m³', 'ΔV'), mapLine(fmtSci(V) + ' m³', 'V')], fmtSci(P) + ' / (' + fmtSci(dV) + ' / ' + fmtSci(V) + ')', B, 'Pa', 3, [P * dV / V, dV / V]);
    return done('bulk', v, 'A ' + fmtSci(V) + ' m³ sample with B = ' + fmtSci(B) + ' Pa is put under an extra pressure of ' + fmtSci(P) + ' Pa. By how much does its volume shrink?',
      'ΔV = (F/A) V / B', [mapLine(fmtSci(P) + ' Pa', 'F/A'), mapLine(fmtSci(V) + ' m³', 'V'), mapLine(fmtSci(B) + ' Pa', 'B')], fmtSci(P) + ' × ' + fmtSci(V) + ' / ' + fmtSci(B), dV, 'm³', 3);
  }

  /* —— Chapter 2 (Periodic Test 1): fluids at rest —— */
  function genDensity() {
    const v = randInt(0, 2), a = pick([4, 5, 6, 8]), b = pick([2, 3, 5]), c = pick([5, 8, 10]), Vc = a * b * c, rho = pick([0.4, 0.5, 0.8, 2.5, 4, 7.8]), m = rho * Vc;
    if (v === 0) return done('density', v, 'A block measures ' + a + ' cm × ' + b + ' cm × ' + c + ' cm and has a mass of ' + fmtSci(m) + ' g. What is its density?',
      'ρ = m / V', [mapLine(fmtSci(m) + ' g', 'm'), mapLine(a + ' × ' + b + ' × ' + c + ' = ' + Vc + ' cm³', 'V')], fmtSci(m) + ' / ' + Vc, rho, 'g/cm³', 3, [Vc / m, m * Vc]);
    if (v === 1) return done('density', v, 'A block ' + a + ' cm × ' + b + ' cm × ' + c + ' cm has a density of ' + rho + ' g/cm³. What is its mass?',
      'm = ρ V', [mapLine(rho + ' g/cm³', 'ρ'), mapLine(Vc + ' cm³', 'V')], rho + ' × ' + Vc, m, 'g', 3);
    return done('density', v, 'A metal piece of mass ' + fmtSci(m) + ' g has a density of ' + rho + ' g/cm³. What is its volume?',
      'V = m / ρ', [mapLine(fmtSci(m) + ' g', 'm'), mapLine(rho + ' g/cm³', 'ρ')], fmtSci(m) + ' / ' + rho, Vc, 'cm³', 3);
  }
  function genSpecificGravity() {
    const v = randInt(0, 1), rho = pick([680, 800, 920, 1025, 1060, 2700, 7800, 13600]), sg = rho / 1000;
    if (v === 0) return done('specificGravity', v, 'A substance has a density of ' + rho + ' kg/m³. What is its specific gravity? (ρ_water = 1000 kg/m³)',
      'SG = ρ / ρ_water', [mapLine(rho + ' kg/m³', 'ρ'), mapLine('1000 kg/m³', 'ρ_water')], rho + ' / 1000', sg, '', 4, [rho / 100, sg * 9.8]);
    return done('specificGravity', v, 'A liquid has a specific gravity of ' + fmtSci(sg, 4) + '. What is its density? (ρ_water = 1000 kg/m³)',
      'ρ = SG × ρ_water', [mapLine(fmtSci(sg, 4), 'SG'), mapLine('1000 kg/m³', 'ρ_water')], fmtSci(sg, 4) + ' × 1000', rho, 'kg/m³', 4);
  }
  function genPressureFA() {
    const v = randInt(0, 2), A = pick([2, 2.5, 4, 5, 6, 10]), P = pick([1.013e5, 1.2e5, 1.25e5, 1.5e5]), F = P * A;
    if (v === 0) return done('pressureFA', v, 'A force of ' + fmtSci(F) + ' N acts evenly on an area of ' + A + ' m². What is the pressure?',
      'P = F / A', [mapLine(fmtSci(F) + ' N', 'F'), mapLine(A + ' m²', 'A')], fmtSci(F) + ' / ' + A, P, 'Pa', 4, [F * A]);
    if (v === 1) return done('pressureFA', v, 'The air pressure in a room is ' + fmtSci(P, 4) + ' Pa. What force acts on a table top of area ' + A + ' m²?',
      'F = P A', [mapLine(fmtSci(P, 4) + ' Pa', 'P'), mapLine(A + ' m²', 'A')], fmtSci(P, 4) + ' × ' + A, F, 'N', 4, [P / A]);
    return done('pressureFA', v, 'Air at ' + fmtSci(P, 4) + ' Pa pushes on a surface with a force of ' + fmtSci(F) + ' N. What is the area of the surface?',
      'A = F / P', [mapLine(fmtSci(F) + ' N', 'F'), mapLine(fmtSci(P, 4) + ' Pa', 'P')], fmtSci(F) + ' / ' + fmtSci(P, 4), A, 'm²', 4);
  }
  function genDepthPressure() {
    const v = randInt(0, 2), rho = pick([1000, 1025, 1060]), h = pick([2, 5, 8, 10, 12, 15, 20, 25, 30]), Pg = rho * G * h, Patm = 1.013e5, Pabs = Patm + Pg;
    const liq = rho === 1000 ? 'fresh water' : (rho === 1025 ? 'sea water' : 'blood');
    if (v === 0) return done('depthPressure', v, 'What is the gauge pressure at a depth of ' + h + ' m in ' + liq + ' (ρ = ' + rho + ' kg/m³, g = 9.8 m/s²)?',
      'P_G = ρ g h', [mapLine(rho + ' kg/m³', 'ρ'), mapLine('9.8 m/s²', 'g'), mapLine(h + ' m', 'h')], rho + ' × 9.8 × ' + h, Pg, 'Pa', 4, [Pabs, rho * h]);
    if (v === 1) return done('depthPressure', v, 'What is the absolute pressure at a depth of ' + h + ' m in ' + liq + ' (ρ = ' + rho + ' kg/m³, g = 9.8 m/s², P_atm = 1.013 × 10⁵ Pa)?',
      'P_abs = P_atm + ρ g h', [mapLine('1.013 × 10⁵ Pa', 'P_atm'), mapLine(rho + ' kg/m³', 'ρ'), mapLine(h + ' m', 'h')], '1.013 × 10⁵ + ' + rho + ' × 9.8 × ' + h, Pabs, 'Pa', 4, [Pg, Patm + 2 * Pg]);
    return done('depthPressure', v, 'A diver\u2019s gauge reads ' + fmtSci(Pg, 4) + ' Pa in ' + liq + ' (ρ = ' + rho + ' kg/m³, g = 9.8 m/s²). How deep is the diver?',
      'h = P_G / (ρ g)', [mapLine(fmtSci(Pg, 4) + ' Pa', 'P_G'), mapLine(rho + ' kg/m³', 'ρ'), mapLine('9.8 m/s²', 'g')], fmtSci(Pg, 4) + ' / (' + rho + ' × 9.8)', h, 'm', 4, [h * 9.8, Pg / rho]);
  }
  function genPressureUnits() {
    const v = randInt(0, 2), mm = pick([60, 70, 80, 90, 100, 120, 140, 150, 180]), Pa = mm * 133.3;
    if (v === 0) return done('pressureUnits', v, 'A blood pressure reading is ' + mm + ' mmHg. What is it in pascals? (1 mmHg ≈ 133.3 Pa)',
      'P(Pa) = P(mmHg) × 133.3', [mapLine(mm + ' mmHg', 'P'), mapLine('133.3 Pa', '1 mmHg')], mm + ' × 133.3', Pa, 'Pa', 4, [mm / 133.3 * 1000, mm * 13.6]);
    if (v === 1) return done('pressureUnits', v, 'A pressure of ' + fmtSci(Pa, 4) + ' Pa is measured. What is it in mmHg? (1 mmHg ≈ 133.3 Pa)',
      'P(mmHg) = P(Pa) / 133.3', [mapLine(fmtSci(Pa, 4) + ' Pa', 'P'), mapLine('133.3 Pa', '1 mmHg')], fmtSci(Pa, 4) + ' / 133.3', mm, 'mmHg', 4);
    const atm = pick([0.5, 1.5, 2, 2.5, 3, 4]);
    return done('pressureUnits', v, 'A pressure of ' + atm + ' atm is how many pascals? (1 atm = 1.013 × 10⁵ Pa)',
      'P(Pa) = P(atm) × 1.013 × 10⁵', [mapLine(atm + ' atm', 'P'), mapLine('1.013 × 10⁵ Pa', '1 atm')], atm + ' × 1.013 × 10⁵', atm * 1.013e5, 'Pa', 4, [atm * 760, atm * 1.013e4]);
  }
  function genHydraulic() {
    const v = randInt(0, 2), Ain = pick([0.01, 0.02, 0.05, 0.015]), r = pick([5, 8, 10, 20, 40]), Aout = Ain * r, Fin = pick([100, 150, 200, 250, 300]), Fout = Fin * r;
    if (v === 0) return done('hydraulic', v, 'A hydraulic press has a small piston of area ' + Ain + ' m² and a large piston of area ' + fmtSci(Aout) + ' m². A force of ' + Fin + ' N is applied to the small piston. What is the output force?',
      'F_out = F_in × A_out / A_in', [mapLine(Fin + ' N', 'F_in'), mapLine(Ain + ' m²', 'A_in'), mapLine(fmtSci(Aout) + ' m²', 'A_out')], Fin + ' × ' + fmtSci(Aout) + ' / ' + Ain, Fout, 'N', 3, [Fin / r, Fin * Aout]);
    if (v === 1) return done('hydraulic', v, 'A hydraulic lift must raise a load of ' + Fout + ' N on a piston of area ' + fmtSci(Aout) + ' m². The small piston has area ' + Ain + ' m². What input force is needed?',
      'F_in = F_out × A_in / A_out', [mapLine(Fout + ' N', 'F_out'), mapLine(Ain + ' m²', 'A_in'), mapLine(fmtSci(Aout) + ' m²', 'A_out')], Fout + ' × ' + Ain + ' / ' + fmtSci(Aout), Fin, 'N', 3, [Fout * r]);
    return done('hydraulic', v, 'In a hydraulic system ' + Fin + ' N on a ' + Ain + ' m² piston lifts ' + Fout + ' N. What is the area of the large piston?',
      'A_out = A_in × F_out / F_in', [mapLine(Ain + ' m²', 'A_in'), mapLine(Fout + ' N', 'F_out'), mapLine(Fin + ' N', 'F_in')], Ain + ' × ' + Fout + ' / ' + Fin, Aout, 'm²', 3);
  }
  function genBuoyancy() {
    const v = randInt(0, 2), rho = pick([1000, 1025, 850]), V = pick([0.02, 0.05, 0.1, 0.24, 0.3, 0.4, 0.6]), Fb = rho * V * G;
    const liq = rho === 1000 ? 'fresh water' : (rho === 1025 ? 'sea water' : 'oil');
    if (v === 0) return done('buoyancy', v, 'An object of volume ' + V + ' m³ is fully submerged in ' + liq + ' (ρ = ' + rho + ' kg/m³, g = 9.8 m/s²). What is the buoyant force?',
      'F_B = ρ V g', [mapLine(rho + ' kg/m³', 'ρ_fluid'), mapLine(V + ' m³', 'V'), mapLine('9.8 m/s²', 'g')], rho + ' × ' + V + ' × 9.8', Fb, 'N', 4, [rho * V, Fb / 9.8 / 9.8]);
    if (v === 1) return done('buoyancy', v, 'A fully submerged box feels a buoyant force of ' + fmtSci(Fb, 4) + ' N in ' + liq + ' (ρ = ' + rho + ' kg/m³, g = 9.8 m/s²). What is its volume?',
      'V = F_B / (ρ g)', [mapLine(fmtSci(Fb, 4) + ' N', 'F_B'), mapLine(rho + ' kg/m³', 'ρ_fluid'), mapLine('9.8 m/s²', 'g')], fmtSci(Fb, 4) + ' / (' + rho + ' × 9.8)', V, 'm³', 4);
    const W = Math.round(Fb * pick([1.5, 2, 3, 4]));
    return done('buoyancy', v, 'An object weighs ' + W + ' N in air. Fully submerged in ' + liq + ' it displaces ' + V + ' m³ (ρ = ' + rho + ' kg/m³, g = 9.8 m/s²). What is its apparent weight?',
      'W_app = W − ρ V g', [mapLine(W + ' N', 'W'), mapLine(rho + ' kg/m³', 'ρ_fluid'), mapLine(V + ' m³', 'V')], W + ' − ' + rho + ' × ' + V + ' × 9.8', W - Fb, 'N', 4, [W + Fb, Fb]);
  }

  /* —— Chapter 3 / 5 extras (the PT2 bank had these only as fixed questions) —— */
  function genSurfaceTensionUnits() {
    const v = randInt(0, 1), d = pick([22, 28, 35, 40, 50, 58, 63, 70, 72, 465]);
    if (v === 0) return done('surfaceTensionUnits', v, 'A liquid has a surface tension of ' + d + ' dyne/cm. What is this in N/m?',
      'γ(N/m) = γ(dyne/cm) × 10⁻³', [mapLine(d + ' dyne/cm', 'γ'), mapLine('10⁻³ N/m', '1 dyne/cm')], d + ' × 10⁻³', d * 1e-3, 'N/m', 3, [d * 1e-5, d * 1e-2]);
    return done('surfaceTensionUnits', v, 'A liquid has a surface tension of ' + fmtSci(d * 1e-3) + ' N/m. What is this in dyne/cm?',
      'γ(dyne/cm) = γ(N/m) × 10³', [mapLine(fmtSci(d * 1e-3) + ' N/m', 'γ'), mapLine('10⁻³ N/m', '1 dyne/cm')], fmtSci(d * 1e-3) + ' × 10³', d, 'dyne/cm', 3, [d * 100, d / 10]);
  }
  function genReflectionLaw() {
    const v = randInt(0, 1), a = pick([15, 20, 25, 30, 35, 40, 50, 55, 60, 65, 70]);
    if (v === 0) return done('reflectionLaw', v, 'A ray strikes a plane mirror at ' + a + '° to the surface. What is the angle of reflection, measured from the normal?',
      'θᵣ = θᵢ = 90° − (angle to the surface)', [mapLine(a + '°', 'angle to the surface')], '90° − ' + a + '°', 90 - a, '°', 3, [a, 180 - a, 2 * a]);
    return done('reflectionLaw', v, 'A ray meets a plane mirror with an angle of incidence of ' + a + '° (from the normal). What angle does the reflected ray make with the mirror surface?',
      'angle to the surface = 90° − θᵣ, θᵣ = θᵢ', [mapLine(a + '°', 'θᵢ')], '90° − ' + a + '°', 90 - a, '°', 3, [a, 180 - a, 2 * a]);
  }
  function genMirrorEquation() {
    const v = randInt(0, 2), f = pick([5, 8, 10, 12, 15, 20]), dO = f * pick([1.5, 2, 2.5, 3, 4, 5]), dI = 1 / (1 / f - 1 / dO);
    const ok = x => Math.abs(x * 100 - Math.round(x * 100)) < 1e-6;
    if (!ok(dI)) return genMirrorEquation();
    if (v === 0) return done('mirrorEquation', v, 'An object is ' + dO + ' cm in front of a concave mirror with f = ' + f + ' cm. Find the image distance.',
      '1/d_i = 1/f − 1/d_o', [mapLine(f + ' cm', 'f'), mapLine(dO + ' cm', 'd_o')], '1 / (1/' + f + ' − 1/' + dO + ')', dI, 'cm', 3, [dO - f, f + dO, 1 / (1 / f + 1 / dO)]);
    if (v === 1) return done('mirrorEquation', v, 'A concave mirror forms a real image ' + fmtSci(dI) + ' cm from the mirror when the object is ' + dO + ' cm away. What is the focal length?',
      '1/f = 1/d_o + 1/d_i', [mapLine(dO + ' cm', 'd_o'), mapLine(fmtSci(dI) + ' cm', 'd_i')], '1 / (1/' + dO + ' + 1/' + fmtSci(dI) + ')', f, 'cm', 3, [dO + dI, Math.abs(dO - dI) || 4 * f]);
    return done('mirrorEquation', v, 'A concave mirror of focal length ' + f + ' cm forms a real image ' + fmtSci(dI) + ' cm away. Where is the object?',
      '1/d_o = 1/f − 1/d_i', [mapLine(f + ' cm', 'f'), mapLine(fmtSci(dI) + ' cm', 'd_i')], '1 / (1/' + f + ' − 1/' + fmtSci(dI) + ')', dO, 'cm', 3, [dI - f, f + dI]);
  }

  /* —— Chapter 7 extras —— */
  function genWaveFreq() {
    const v = randInt(0, 1), lam = pick([400e-9, 500e-9, 600e-9, 700e-9, 1e-10, 2e-10, 3, 0.03, 1e-3]), f = C_LIGHT / lam;
    if (v === 0) return done('waveFreq', v, 'An electromagnetic wave has wavelength ' + fmtSci(lam) + ' m. What is its frequency? (c = 3 × 10⁸ m/s)',
      'f = c / λ', [mapLine('3 × 10⁸ m/s', 'c'), mapLine(fmtSci(lam) + ' m', 'λ')], '3 × 10⁸ / ' + fmtSci(lam), f, 'Hz', 3, [lam / C_LIGHT, C_LIGHT * lam]);
    return done('waveFreq', v, 'An electromagnetic wave has frequency ' + fmtSci(f) + ' Hz. What is its wavelength? (c = 3 × 10⁸ m/s)',
      'λ = c / f', [mapLine('3 × 10⁸ m/s', 'c'), mapLine(fmtSci(f) + ' Hz', 'f')], '3 × 10⁸ / ' + fmtSci(f), lam, 'm', 3, [f / C_LIGHT]);
  }
  function genPhotonWavelength() {
    const v = randInt(0, 1), lam = pick([1e-10, 2e-10, 400e-9, 500e-9, 600e-9, 1e-11]), E = H * C_LIGHT / lam;
    if (v === 0) return done('photonWavelength', v, 'A photon has wavelength ' + fmtSci(lam) + ' m. What is its energy? (h = 6.63 × 10⁻³⁴ J·s, c = 3 × 10⁸ m/s)',
      'E = h c / λ', [mapLine('6.63 × 10⁻³⁴ J·s', 'h'), mapLine('3 × 10⁸ m/s', 'c'), mapLine(fmtSci(lam) + ' m', 'λ')], '6.63 × 10⁻³⁴ × 3 × 10⁸ / ' + fmtSci(lam), E, 'J', 3, [H / lam, H * lam / C_LIGHT]);
    return done('photonWavelength', v, 'A photon carries ' + fmtSci(E) + ' J. What is its wavelength? (h = 6.63 × 10⁻³⁴ J·s, c = 3 × 10⁸ m/s)',
      'λ = h c / E', [mapLine('6.63 × 10⁻³⁴ J·s', 'h'), mapLine('3 × 10⁸ m/s', 'c'), mapLine(fmtSci(E) + ' J', 'E')], '6.63 × 10⁻³⁴ × 3 × 10⁸ / ' + fmtSci(E), lam, 'm', 3);
  }
  function genPhotoelectric() {
    const v = randInt(0, 2), f = pick([6e14, 7e14, 8e14, 1e15, 1.2e15, 1.5e15]), phi = pick([2e-19, 2.5e-19, 3e-19, 3.3e-19, 3.5e-19]), K = H * f - phi;
    if (v === 0) return done('photoelectric', v, 'Light of frequency ' + fmtSci(f) + ' Hz falls on a metal with work function ' + fmtSci(phi) + ' J. What is the maximum kinetic energy of the emitted electrons? (h = 6.63 × 10⁻³⁴ J·s)',
      'Kₘₐₓ = h f − φ', [mapLine('6.63 × 10⁻³⁴ J·s', 'h'), mapLine(fmtSci(f) + ' Hz', 'f'), mapLine(fmtSci(phi) + ' J', 'φ')], '6.63 × 10⁻³⁴ × ' + fmtSci(f) + ' − ' + fmtSci(phi), K, 'J', 3, [H * f + phi, H * f]);
    if (v === 1) return done('photoelectric', v, 'A metal has a work function of ' + fmtSci(phi) + ' J. What is its threshold frequency? (h = 6.63 × 10⁻³⁴ J·s)',
      'f₀ = φ / h', [mapLine(fmtSci(phi) + ' J', 'φ'), mapLine('6.63 × 10⁻³⁴ J·s', 'h')], fmtSci(phi) + ' / 6.63 × 10⁻³⁴', phi / H, 'Hz', 3, [phi * H]);
    return done('photoelectric', v, 'Light of frequency ' + fmtSci(f) + ' Hz ejects electrons with Kₘₐₓ = ' + fmtSci(K) + ' J. What is the work function of the metal? (h = 6.63 × 10⁻³⁴ J·s)',
      'φ = h f − Kₘₐₓ', [mapLine('6.63 × 10⁻³⁴ J·s', 'h'), mapLine(fmtSci(f) + ' Hz', 'f'), mapLine(fmtSci(K) + ' J', 'Kₘₐₓ')], '6.63 × 10⁻³⁴ × ' + fmtSci(f) + ' − ' + fmtSci(K), phi, 'J', 3, [H * f + K]);
  }
  function genNucleons() {
    const NUC = [['sodium', 'Na', 23, 11], ['calcium', 'Ca', 40, 20], ['silver', 'Ag', 107, 47], ['iron', 'Fe', 56, 26], ['cobalt', 'Co', 60, 27], ['iodine', 'I', 131, 53], ['uranium', 'U', 238, 92], ['carbon', 'C', 14, 6], ['potassium', 'K', 40, 19]];
    const v = randInt(0, 1), n = pick(NUC), N = n[2] - n[3];
    if (v === 0) return done('nucleons', v, 'A ' + n[0] + ' nucleus (' + n[1] + ') has mass number A = ' + n[2] + ' and atomic number Z = ' + n[3] + '. How many neutrons does it have?',
      'N = A − Z', [mapLine(String(n[2]), 'A'), mapLine(String(n[3]), 'Z')], n[2] + ' − ' + n[3], N, '', 3, [n[2] + n[3], n[3], n[2]]);
    return done('nucleons', v, 'A ' + n[0] + ' nucleus (' + n[1] + ') has ' + n[3] + ' protons and ' + N + ' neutrons. What is its mass number?',
      'A = Z + N', [mapLine(String(n[3]), 'Z'), mapLine(String(N), 'N')], n[3] + ' + ' + N, n[2], '', 3, [N - n[3] > 0 ? N - n[3] : N + 1, N, n[3] * 2 + 1]);
  }
  function genHalfLivesLeft() {
    const v = randInt(0, 1), N0 = pick([800, 1000, 1600, 6400, 1e6, 3.2e4]), n = randInt(1, 5), T = pick([5730, 8, 6, 30, 3.8]), N = N0 / Math.pow(2, n);
    if (v === 0) return done('halfLivesLeft', v, 'A sample starts with ' + fmtSci(N0) + ' radioactive nuclei. How many remain after ' + n + ' half-li' + (n === 1 ? 'fe' : 'ves') + '?',
      'N = N₀ / 2ⁿ', [mapLine(fmtSci(N0), 'N₀'), mapLine(String(n), 'n')], fmtSci(N0) + ' / 2' + toSuperscript(n), N, '', 4, [N0 / (2 * n), N0 * Math.pow(2, -n - 1), N0 - N]);
    return done('halfLivesLeft', v, 'A nuclide has a half-life of ' + T + ' (time units). A sample of ' + fmtSci(N0) + ' nuclei falls to ' + fmtSci(N) + '. How much time has passed?',
      't = n × T½, with N₀ / N = 2ⁿ', [mapLine(fmtSci(N0), 'N₀'), mapLine(fmtSci(N), 'N'), mapLine(T + '', 'T½')], n + ' × ' + T, n * T, 'time units', 4, [(n + 1) * T, T / n, (n - 1 || 2) * T * 1.5]);
  }
  function genDecayLaw() {
    const v = randInt(0, 1), N0 = pick([1e6, 5e6, 1e8, 2e10]), lam = pick([0.01, 0.02, 0.05, 0.1]), t = pick([5, 10, 20, 30]), N = N0 * Math.exp(-lam * t);
    if (v === 0) return done('decayLaw', v, 'A sample has ' + fmtSci(N0) + ' nuclei and decay constant λ = ' + lam + ' per hour. How many nuclei remain after ' + t + ' hours?',
      'N = N₀ e^(−λt)', [mapLine(fmtSci(N0), 'N₀'), mapLine(lam + ' h⁻¹', 'λ'), mapLine(t + ' h', 't')], fmtSci(N0) + ' × e^(−' + lam + ' × ' + t + ')', N, '', 3, [N0 * Math.exp(-lam * t / 2), N0 * Math.exp(-2 * lam * t), N0 / (lam * t + 1) / 3]);
    return done('decayLaw', v, 'A sample of ' + fmtSci(N0) + ' nuclei falls to ' + fmtSci(N, 4) + ' after ' + t + ' hours. What is the decay constant?',
      'λ = ln(N₀ / N) / t', [mapLine(fmtSci(N0), 'N₀'), mapLine(fmtSci(N, 4), 'N'), mapLine(t + ' h', 't')], 'ln(' + fmtSci(N0) + ' / ' + fmtSci(N, 4) + ') / ' + t, lam, 'h⁻¹', 3, [lam * t, 0.693 / t]);
  }
  function genRadUnits() {
    const v = randInt(0, 3), x = pick([0.02, 0.05, 0.5, 1.5, 2, 3.2e-7, 1.6e-8, 4]);
    if (v === 0) return done('radUnits', v, 'Convert an absorbed dose of ' + fmtSci(x) + ' Gy into rad. (1 Gy = 100 rad)', 'rad = Gy × 100', [mapLine(fmtSci(x) + ' Gy', 'D')], fmtSci(x) + ' × 100', x * 100, 'rad', 3, [x / 100, x * 10]);
    if (v === 1) return done('radUnits', v, 'Convert a dose equivalent of ' + fmtSci(x) + ' Sv into rem. (1 Sv = 100 rem)', 'rem = Sv × 100', [mapLine(fmtSci(x) + ' Sv', 'H')], fmtSci(x) + ' × 100', x * 100, 'rem', 3, [x / 100, x * 10]);
    if (v === 2) return done('radUnits', v, 'Convert ' + fmtSci(x * 100) + ' rad into gray. (1 Gy = 100 rad)', 'Gy = rad / 100', [mapLine(fmtSci(x * 100) + ' rad', 'D')], fmtSci(x * 100) + ' / 100', x, 'Gy', 3, [x * 1e4, x * 10]);
    const ci = pick([0.001, 0.01, 0.5, 2, 5]);
    return done('radUnits', v, 'A source has an activity of ' + fmtSci(ci) + ' Ci. What is this in becquerels? (1 Ci = 3.7 × 10¹⁰ Bq)', 'Bq = Ci × 3.7 × 10¹⁰', [mapLine(fmtSci(ci) + ' Ci', 'R')], fmtSci(ci) + ' × 3.7 × 10¹⁰', ci * 3.7e10, 'Bq', 3, [ci / 3.7e10, ci * 3.7e9]);
  }

  function genDecayProducts() {
    const P = [['uranium-238', 92, 238], ['radium-226', 88, 226], ['polonium-210', 84, 210], ['thorium-234', 90, 234], ['carbon-14', 6, 14], ['cobalt-60', 27, 60], ['iodine-131', 53, 131], ['strontium-90', 38, 90], ['americium-241', 95, 241]];
    const v = randInt(0, 2), p = pick(P), Z = p[1], A = p[2];
    if (v === 0) return done('decayProducts', v, p[0] + ' (Z = ' + Z + ', A = ' + A + ') emits one alpha particle. What is the mass number of the daughter nucleus?',
      'A_daughter = A − 4', [mapLine(String(A), 'A'), mapLine('α = ⁴₂He', 'particle')], A + ' − 4', A - 4, '', 3, [A - 2, A, A + 4]);
    if (v === 1) return done('decayProducts', v, p[0] + ' (Z = ' + Z + ', A = ' + A + ') emits one alpha particle. What is the atomic number of the daughter nucleus?',
      'Z_daughter = Z − 2', [mapLine(String(Z), 'Z'), mapLine('α = ⁴₂He', 'particle')], Z + ' − 2', Z - 2, '', 3, [Z - 4, Z + 1, Z - 1]);
    return done('decayProducts', v, p[0] + ' (Z = ' + Z + ', A = ' + A + ') undergoes beta-minus decay. What is the atomic number of the daughter nucleus?',
      'Z_daughter = Z + 1 (A unchanged)', [mapLine(String(Z), 'Z'), mapLine('β⁻: n → p', 'decay')], Z + ' + 1', Z + 1, '', 3, [Z - 1, Z - 2, Z]);
  }

  /* —— Chapter 8: electricity and magnetism (constants as in the lecture: e = 1.602 × 10⁻¹⁹ C, k = 9 × 10⁹ N·m²/C²) —— */
  function genChargeQne() {
    const v = randInt(0, 1), n = pick([2e6, 5e6, 1e9, 3e10, 2.5e12, 6e18]), Q = n * E_CH;
    if (v === 0) return done('chargeQne', v, 'How much charge does a body gain when ' + fmtSci(n) + ' electrons are transferred to it? Give the size of the charge. (e = 1.602 × 10⁻¹⁹ C)',
      'Q = n e', [mapLine(fmtSci(n), 'n'), mapLine('1.602 × 10⁻¹⁹ C', 'e')], fmtSci(n) + ' × 1.602 × 10⁻¹⁹', Q, 'C', 4, [n / E_CH, Q * 1e3]);
    return done('chargeQne', v, 'A body carries a charge of ' + fmtSci(Q, 4) + ' C. How many electrons were moved? (e = 1.602 × 10⁻¹⁹ C)',
      'n = Q / e', [mapLine(fmtSci(Q, 4) + ' C', 'Q'), mapLine('1.602 × 10⁻¹⁹ C', 'e')], fmtSci(Q, 4) + ' / 1.602 × 10⁻¹⁹', n, '', 4, [Q * E_CH]);
  }
  function genCoulomb() {
    const v = randInt(0, 2), q1 = pick([1, 2, 3, 5, 6, 30]) * 1e-6, q2 = pick([2, 4, 6, 8, 90]) * 1e-6, r = pick([0.1, 0.2, 0.3, 0.5, 1, 2]), F = K_C * q1 * q2 / (r * r);
    const g = [mapLine('9 × 10⁹ N·m²/C²', 'k'), mapLine(fmtSci(q1) + ' C', 'Q₁'), mapLine(fmtSci(q2) + ' C', 'Q₂')];
    if (v === 0) return done('coulomb', v, 'Two point charges of ' + fmtSci(q1 * 1e6) + ' μC and ' + fmtSci(q2 * 1e6) + ' μC are ' + r + ' m apart in air. What is the size of the force between them? (k = 9 × 10⁹ N·m²/C²)',
      'F = k Q₁ Q₂ / r²', g.concat([mapLine(r + ' m', 'r')]), '9 × 10⁹ × ' + fmtSci(q1) + ' × ' + fmtSci(q2) + ' / ' + r + '²', F, 'N', 3, [K_C * q1 * q2 / r, F * 4]);
    if (v === 1) return done('coulomb', v, 'Charges of ' + fmtSci(q1 * 1e6) + ' μC and ' + fmtSci(q2 * 1e6) + ' μC push on each other with ' + fmtSci(F) + ' N. How far apart are they? (k = 9 × 10⁹ N·m²/C²)',
      'r = √(k Q₁ Q₂ / F)', g.concat([mapLine(fmtSci(F) + ' N', 'F')]), '√(9 × 10⁹ × ' + fmtSci(q1) + ' × ' + fmtSci(q2) + ' / ' + fmtSci(F) + ')', r, 'm', 3, [r * r, 2 * r]);
    return done('coulomb', v, 'A charge of ' + fmtSci(q1 * 1e6) + ' μC feels a force of ' + fmtSci(F) + ' N from a second charge ' + r + ' m away. What is the second charge? (k = 9 × 10⁹ N·m²/C²)',
      'Q₂ = F r² / (k Q₁)', [mapLine(fmtSci(F) + ' N', 'F'), mapLine(r + ' m', 'r'), mapLine('9 × 10⁹ N·m²/C²', 'k'), mapLine(fmtSci(q1) + ' C', 'Q₁')], fmtSci(F) + ' × ' + r + '² / (9 × 10⁹ × ' + fmtSci(q1) + ')', q2, 'C', 3, [q2 / r, q2 * 1e3]);
  }
  function genEField() {
    const v = randInt(0, 2);
    if (v === 0) { const F = pick([2e-3, 5e-3, 0.01, 0.04, 1.2]), q = pick([2, 4, 5, 10]) * 1e-6, E = F / q;
      return done('eField', v, 'A test charge of ' + fmtSci(q) + ' C feels a force of ' + fmtSci(F) + ' N. What is the electric field there?', 'E = F / q', [mapLine(fmtSci(F) + ' N', 'F'), mapLine(fmtSci(q) + ' C', 'q')], fmtSci(F) + ' / ' + fmtSci(q), E, 'N/C', 3, [F * q, q / F]); }
    if (v === 1) { const Q = pick([1, 2, 4, 5, 8]) * 1e-6, r = pick([0.1, 0.2, 0.3, 0.5, 1]), E = K_C * Q / (r * r);
      return done('eField', v, 'What is the electric field ' + r + ' m from a point charge of ' + fmtSci(Q * 1e6) + ' μC? (k = 9 × 10⁹ N·m²/C²)', 'E = k Q / r²', [mapLine('9 × 10⁹ N·m²/C²', 'k'), mapLine(fmtSci(Q) + ' C', 'Q'), mapLine(r + ' m', 'r')], '9 × 10⁹ × ' + fmtSci(Q) + ' / ' + r + '²', E, 'N/C', 3, [K_C * Q / r, E * 2]); }
    const E = pick([1e3, 2e3, 5e4, 1e5]), q = pick([1.602e-19, 2e-6, 5e-6]), F = q * E;
    return done('eField', v, 'A charge of ' + fmtSci(q, 4) + ' C sits in a field of ' + fmtSci(E) + ' N/C. What is the size of the force on it?', 'F = q E', [mapLine(fmtSci(q, 4) + ' C', 'q'), mapLine(fmtSci(E) + ' N/C', 'E')], fmtSci(q, 4) + ' × ' + fmtSci(E), F, 'N', 4, [E / q, q / E]);
  }
  function genEPotential() {
    const v = randInt(0, 2);
    if (v === 0) { const Q = pick([1, 2, 3, 5]) * 1e-9, r = pick([0.1, 0.2, 0.3, 0.5]), V = K_C * Q / r;
      return done('ePotential', v, 'What is the electric potential ' + r + ' m from a point charge of ' + fmtSci(Q) + ' C? (k = 9 × 10⁹ N·m²/C²)', 'V = k Q / r', [mapLine('9 × 10⁹ N·m²/C²', 'k'), mapLine(fmtSci(Q) + ' C', 'Q'), mapLine(r + ' m', 'r')], '9 × 10⁹ × ' + fmtSci(Q) + ' / ' + r, V, 'V', 3, [K_C * Q / (r * r), V * 2]); }
    const q = pick([2, 3, 5, 10]) * 1e-6, V = pick([6, 9, 12, 50, 100, 220]), W = q * V;
    if (v === 1) return done('ePotential', v, 'How much work is done moving a charge of ' + fmtSci(q) + ' C through a potential difference of ' + V + ' V?', 'W = q V', [mapLine(fmtSci(q) + ' C', 'q'), mapLine(V + ' V', 'V')], fmtSci(q) + ' × ' + V, W, 'J', 3, [V / q, q / V]);
    return done('ePotential', v, 'Moving a charge of ' + fmtSci(q) + ' C between two points takes ' + fmtSci(W) + ' J of work. What is the potential difference?', 'V = W / q', [mapLine(fmtSci(W) + ' J', 'W'), mapLine(fmtSci(q) + ' C', 'q')], fmtSci(W) + ' / ' + fmtSci(q), V, 'V', 3, [W * q]);
  }
  function genCurrent() {
    const v = randInt(0, 2), Q = pick([2, 5, 10, 30, 60, 120]), t = pick([2, 4, 5, 10, 20, 60]), I = Q / t;
    if (v === 0) return done('current', v, 'A charge of ' + Q + ' C passes a point in a wire in ' + t + ' s. What is the current?', 'I = Q / t', [mapLine(Q + ' C', 'Q'), mapLine(t + ' s', 't')], Q + ' / ' + t, I, 'A', 3, [Q * t, t / Q]);
    if (v === 1) return done('current', v, 'A current of ' + fmtSci(I) + ' A flows for ' + t + ' s. How much charge passes?', 'Q = I t', [mapLine(fmtSci(I) + ' A', 'I'), mapLine(t + ' s', 't')], fmtSci(I) + ' × ' + t, Q, 'C', 3, [I / t, t / I]);
    return done('current', v, 'How long does it take a current of ' + fmtSci(I) + ' A to carry ' + Q + ' C?', 't = Q / I', [mapLine(Q + ' C', 'Q'), mapLine(fmtSci(I) + ' A', 'I')], Q + ' / ' + fmtSci(I), t, 's', 3, [Q * I]);
  }
  function genOhm() {
    const v = randInt(0, 2), R = pick([2, 5, 10, 20, 47, 100, 220, 1000]), I = pick([0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1.5, 2]), V = I * R;
    if (v === 0) return done('ohm', v, 'A current of ' + I + ' A flows through a ' + R + ' Ω resistor. What is the voltage across it?', 'V = I R', [mapLine(I + ' A', 'I'), mapLine(R + ' Ω', 'R')], I + ' × ' + R, V, 'V', 3, [R / I, I / R]);
    if (v === 1) return done('ohm', v, 'A ' + R + ' Ω resistor has ' + fmtSci(V) + ' V across it. What current flows?', 'I = V / R', [mapLine(fmtSci(V) + ' V', 'V'), mapLine(R + ' Ω', 'R')], fmtSci(V) + ' / ' + R, I, 'A', 3, [V * R, R / V]);
    return done('ohm', v, 'A voltage of ' + fmtSci(V) + ' V drives ' + I + ' A through a component. What is its resistance?', 'R = V / I', [mapLine(fmtSci(V) + ' V', 'V'), mapLine(I + ' A', 'I')], fmtSci(V) + ' / ' + I, R, 'Ω', 3, [V * I, I / V]);
  }
  function genResistivity() {
    const v = randInt(0, 3), rho = pick([1.7e-8, 2.8e-8, 1e-7, 1.1e-6, 0.65]), L = pick([0.5, 1, 2, 5, 10]), A = pick([1e-6, 2e-6, 5e-7, 1e-4, 3e-4]), R = rho * L / A;
    if (v === 0) return done('resistivity', v, 'A wire of length ' + L + ' m and cross-sectional area ' + fmtSci(A) + ' m² is made of a material with resistivity ' + fmtSci(rho) + ' Ω·m. What is its resistance?', 'R = ρ L / A', [mapLine(fmtSci(rho) + ' Ω·m', 'ρ'), mapLine(L + ' m', 'L'), mapLine(fmtSci(A) + ' m²', 'A')], fmtSci(rho) + ' × ' + L + ' / ' + fmtSci(A), R, 'Ω', 3, [rho * A / L, rho * L * A]);
    if (v === 1) return done('resistivity', v, 'A conductor ' + L + ' m long with area ' + fmtSci(A) + ' m² has a resistance of ' + fmtSci(R) + ' Ω. What is the resistivity of its material?', 'ρ = R A / L', [mapLine(fmtSci(R) + ' Ω', 'R'), mapLine(fmtSci(A) + ' m²', 'A'), mapLine(L + ' m', 'L')], fmtSci(R) + ' × ' + fmtSci(A) + ' / ' + L, rho, 'Ω·m', 3, [R * L / A, R / (A * L)]);
    if (v === 3) return done('resistivity', v, 'A wire ' + L + ' m long made of a material with resistivity ' + fmtSci(rho) + ' Ω·m has a resistance of ' + fmtSci(R) + ' Ω. What is its cross-sectional area?', 'A = ρ L / R', [mapLine(fmtSci(rho) + ' Ω·m', 'ρ'), mapLine(L + ' m', 'L'), mapLine(fmtSci(R) + ' Ω', 'R')], fmtSci(rho) + ' × ' + L + ' / ' + fmtSci(R), A, 'm²', 3, [R * L / rho, rho * R / L]);
    return done('resistivity', v, 'A wire with resistivity ' + fmtSci(rho) + ' Ω·m and area ' + fmtSci(A) + ' m² has a resistance of ' + fmtSci(R) + ' Ω. How long is it?', 'L = R A / ρ', [mapLine(fmtSci(R) + ' Ω', 'R'), mapLine(fmtSci(A) + ' m²', 'A'), mapLine(fmtSci(rho) + ' Ω·m', 'ρ')], fmtSci(R) + ' × ' + fmtSci(A) + ' / ' + fmtSci(rho), L, 'm', 3, [R * rho / A]);
  }
  function genCurrentDensity() {
    const v = randInt(0, 2);
    if (v === 2) { const E = pick([0.02, 0.05, 0.1, 0.5]), J = pick([1e6, 2e6, 5e6, 1e7]), rho = E / J;
      return done('currentDensity', v, 'Inside a wire the electric field is ' + E + ' V/m and the current density is ' + fmtSci(J) + ' A/m². What is the resistivity of the wire?', 'ρ = E / J', [mapLine(E + ' V/m', 'E'), mapLine(fmtSci(J) + ' A/m²', 'J')], E + ' / ' + fmtSci(J), rho, 'Ω·m', 3, [E * J, J / E]); }
    if (v === 0) { const I = pick([0.5, 1, 2, 5, 10]), A = pick([1e-6, 2e-6, 5e-6, 1e-4]), J = I / A;
      return done('currentDensity', v, 'A current of ' + I + ' A flows through a wire of cross-sectional area ' + fmtSci(A) + ' m². What is the current density?', 'J = I / A', [mapLine(I + ' A', 'I'), mapLine(fmtSci(A) + ' m²', 'A')], I + ' / ' + fmtSci(A), J, 'A/m²', 3, [I * A, A / I]); }
    const V = pick([1.5, 3, 6, 9, 12]), L = pick([0.5, 1, 2, 3]), E = V / L;
    return done('currentDensity', v, 'A potential difference of ' + V + ' V is applied across a conductor ' + L + ' m long. What is the electric field inside it?', 'E = V / L', [mapLine(V + ' V', 'V'), mapLine(L + ' m', 'L')], V + ' / ' + L, E, 'V/m', 3, [V * L, L / V]);
  }
  function genMagForce() {
    const v = randInt(0, 1), q = pick([1.602e-19, 3.204e-19, 2e-6]), sp = pick([1e5, 2e6, 5e6, 3e7]), B = pick([0.5, 1.5, 2, 3]), th = pick([30, 90, 60, 45]), F = q * sp * B * Math.sin(th * D2R);
    if (v === 0) return done('magForce', v, 'A charge of ' + fmtSci(q, 4) + ' C moves at ' + fmtSci(sp) + ' m/s through a ' + B + ' T field at ' + th + '° to the field. What is the size of the magnetic force?', 'F = q v B sin θ', [mapLine(fmtSci(q, 4) + ' C', 'q'), mapLine(fmtSci(sp) + ' m/s', 'v'), mapLine(B + ' T', 'B'), mapLine(th + '°', 'θ')], fmtSci(q, 4) + ' × ' + fmtSci(sp) + ' × ' + B + ' × sin ' + th + '°', F, 'N', 3, [q * sp * B * Math.cos(th * D2R) || F * 2, q * sp * B * (th === 90 ? 0.5 : 1)]);
    return done('magForce', v, 'A charge of ' + fmtSci(q, 4) + ' C moving at ' + fmtSci(sp) + ' m/s at ' + th + '° to a magnetic field feels a force of ' + fmtSci(F) + ' N. What is the field strength?', 'B = F / (q v sin θ)', [mapLine(fmtSci(F) + ' N', 'F'), mapLine(fmtSci(q, 4) + ' C', 'q'), mapLine(fmtSci(sp) + ' m/s', 'v'), mapLine(th + '°', 'θ')], fmtSci(F) + ' / (' + fmtSci(q, 4) + ' × ' + fmtSci(sp) + ' × sin ' + th + '°)', B, 'T', 3, [B * 1e4, F * q * sp]);
  }
  function genEmUnits() {
    const v = randInt(0, 2);
    if (v === 0) { const B = pick([1.5, 3, 0.005, 5e-5, 0.2]); return done('emUnits', v, 'Convert a magnetic field of ' + fmtSci(B) + ' T into gauss. (1 T = 10⁴ G)', 'G = T × 10⁴', [mapLine(fmtSci(B) + ' T', 'B')], fmtSci(B) + ' × 10⁴', B * 1e4, 'G', 3, [B * 1e-4, B * 1e3]); }
    if (v === 1) { const Gs = pick([0.5, 50, 100, 5000, 2e4]); return done('emUnits', v, 'Convert a magnetic field of ' + fmtSci(Gs) + ' G into tesla. (1 T = 10⁴ G)', 'T = G / 10⁴', [mapLine(fmtSci(Gs) + ' G', 'B')], fmtSci(Gs) + ' / 10⁴', Gs * 1e-4, 'T', 3, [Gs * 1e4, Gs * 1e-3]); }
    const ev = pick([1, 2.5, 13.6, 100, 1e3, 1e6]); return done('emUnits', v, 'Convert an energy of ' + fmtSci(ev) + ' eV into joules. (1 eV = 1.6 × 10⁻¹⁹ J)', 'E(J) = E(eV) × 1.6 × 10⁻¹⁹', [mapLine(fmtSci(ev) + ' eV', 'E')], fmtSci(ev) + ' × 1.6 × 10⁻¹⁹', ev * EV, 'J', 3, [ev / EV, ev * 1.6e-18]);
  }

  const QUESTION_GENERATORS = {
    stress: genStress, strain: genStrain, young: genYoung, shear: genShear, bulk: genBulk,
    density: genDensity, specificGravity: genSpecificGravity, pressureFA: genPressureFA, depthPressure: genDepthPressure, pressureUnits: genPressureUnits, hydraulic: genHydraulic, buoyancy: genBuoyancy,
    surfaceTensionUnits: genSurfaceTensionUnits, reflectionLaw: genReflectionLaw, mirrorEquation: genMirrorEquation,
    waveFreq: genWaveFreq, photonWavelength: genPhotonWavelength, photoelectric: genPhotoelectric, nucleons: genNucleons, halfLivesLeft: genHalfLivesLeft, decayLaw: genDecayLaw, radUnits: genRadUnits,
    decayProducts: genDecayProducts, chargeQne: genChargeQne, coulomb: genCoulomb, eField: genEField, ePotential: genEPotential, current: genCurrent, ohm: genOhm, resistivity: genResistivity, currentDensity: genCurrentDensity, magForce: genMagForce, emUnits: genEmUnits,
    continuity: genContinuity, massFlow: genMassFlow, bernoulli: genBernoulli, viscosity: genViscosity, poiseuille: genPoiseuille, laplaceCylinder: genLaplaceCylinder,
    wallStress: genWallStress, reynolds: genReynolds, surfaceTension: genSurfaceTension, alveolus: genAlveolus,
    waveSpeed: genWaveSpeed, periodFreq: genPeriodFreq, soundSpeed: genSoundSpeed, dopplerSource: genDopplerSource,
    mach: genMach, tempConvert: genTempConvert, refractiveIndex: genRefractiveIndex, snell: genSnell,
    criticalAngle: genCriticalAngle, mirrorFocal: genMirrorFocal, thinLens: genThinLens, magnification: genMagnification,
    lensPower: genLensPower, powerSum: genPowerSum, separatedLenses: genSeparatedLenses,
    simpleMagnifier: genSimpleMagnifier,
    photonEnergy: genPhotonEnergy,
    deBroglie: genDeBroglie,
    nuclearRadius: genNuclearRadius,
    halfLife: genHalfLife,
    activity: genActivity,
    absorbedDose: genAbsorbedDose,
    doseEquivalent: genDoseEquivalent
  };
  function allKeys() { return Object.keys(QUESTION_GENERATORS); }
  function generateQuestion(selectedKeys) {
    const keys = (selectedKeys && selectedKeys.length ? selectedKeys : allKeys()).filter(function (k) { return QUESTION_GENERATORS[k]; });
    return QUESTION_GENERATORS[pick(keys.length ? keys : allKeys())]();
  }

  /* other generator files (js/formula-gen-practical.js) add their own formulas with the same helpers */
  function register(key, meta, fn) { FORMULA_METADATA[key] = meta; QUESTION_GENERATORS[key] = fn; }
  const helpers = { done: done, pick: pick, randInt: randInt, mapLine: mapLine, fmtSci: fmtSci, toSuperscript: toSuperscript, trimZeros: trimZeros, G: G, D2R: D2R, R2D: R2D };
  global.FinalsFormulaGen = { FORMULA_METADATA: FORMULA_METADATA, QUESTION_GENERATORS: QUESTION_GENERATORS, generateQuestion: generateQuestion, allKeys: allKeys, fmtSci: fmtSci, register: register, helpers: helpers };
})(typeof window !== 'undefined' ? window : globalThis);

/* Medical Physics Practical — random calculation questions for each practical (formulas as in the
 * lab manual). Registered into window.FinalsFormulaGen with its helpers; no trailing zeros
 * (fmtSci trims them). Keys start with "pr" so they never mix with the chapter formulas.
 * Every number is drawn from a clean range (rnd / rndE), never from a short preset list, so a
 * practical gives hundreds of different questions and the answers use exactly the numbers printed. */
(function () {
  const F = window.FinalsFormulaGen; if (!F || !F.register) return;
  const { pick, randInt, rnd, rndE, clean, mapLine, fmtSci, D2R } = F.helpers;
  /* the lab book works in CGS; every CGS result also shows its SI value (correct either way) */
  const SI = { 'cm': [1e-2, 'm'], 'mm': [1e-3, 'm'], 'cm³': [1e-6, 'm³'], 'g/cm³': [1e3, 'kg/m³'], 'dyne/cm': [1e-3, 'N/m'], 'P': [0.1, 'Pa·s'], 'cm/s²': [1e-2, 'm/s²'], 'cm/s': [1e-2, 'm/s'] };
  const done = (key, variant, q, hint, map, plug, ans, unit, digits, extra, tail) => {
    const si = SI[unit];
    if (si && tail == null) tail = 'In SI units: ' + fmtSci(ans * si[0], 3) + ' ' + si[1] + '.';
    return F.helpers.done(key, variant, q, hint, map, plug, ans, unit, digits, extra, tail);
  };
  const R = (n, d) => Number(n.toFixed(d));           // a reading as a student would write it
  const reg = (key, name, description, variants, fn) => F.register(key, { name, description, variants }, fn);
  const DIAL = [0.1, 0.2, 0.5, 1, 2, 5, 10];          // the 1-2-5 settings of the oscilloscope dials

  /* P1 vernier caliper: TR = MSR + VSR × L.C (L.C = 0.01 cm); V = l b h; ρ = m / V */
  reg('prVernierTR', 'Vernier total reading', 'TR = MSR + (VSR × L.C)', ['TR'], () => {
    const msr = rnd(0.5, 8, 0.1), vsr = randInt(1, 9), tr = R(msr + vsr * 0.01, 2);
    return done('prVernierTR', 0, 'A vernier caliper (L.C = 0.01 cm) shows MSR = ' + fmtSci(msr) + ' cm and VSR = ' + vsr + ' div. What is the total reading?',
      'TR = MSR + (VSR × L.C)', [mapLine(fmtSci(msr) + ' cm', 'MSR'), mapLine(vsr + ' div', 'VSR'), mapLine('0.01 cm', 'L.C')], fmtSci(msr) + ' + (' + vsr + ' × 0.01)', tr, 'cm', 4, [msr + vsr * 0.1, msr + vsr, msr + vsr * 0.001]);
  });
  reg('prBlockDensity', 'Volume and density of a block', 'V = l b h · ρ = m / V', ['V', 'ρ'], () => {
    if (randInt(0, 1) === 0) {
      const l = rnd(1.5, 9, 0.1), b = rnd(1, 6, 0.1), h = rnd(0.5, 4, 0.1), V = clean(l * b * h);
      return done('prBlockDensity', 0, 'A block measures l = ' + fmtSci(l) + ' cm, b = ' + fmtSci(b) + ' cm and h = ' + fmtSci(h) + ' cm. What is its volume?',
        'V = l b h', [mapLine(fmtSci(l) + ' cm', 'l'), mapLine(fmtSci(b) + ' cm', 'b'), mapLine(fmtSci(h) + ' cm', 'h')], fmtSci(l) + ' × ' + fmtSci(b) + ' × ' + fmtSci(h), V, 'cm³', 4, [l + b + h, l * b, 2 * (l * b + b * h + l * h)]);
    }
    // the mass is the exact product of the printed density and volume, so the answer is exactly that density
    const rho = rnd(0.5, 12, 0.1), v = rnd(1, 60, 0.1), m = clean(rho * v);
    return done('prBlockDensity', 1, 'A block of volume ' + fmtSci(v) + ' cm³ has a mass of ' + fmtSci(m) + ' g. What is its density?',
      'ρ = m / V', [mapLine(fmtSci(m) + ' g', 'm'), mapLine(fmtSci(v) + ' cm³', 'V')], fmtSci(m) + ' / ' + fmtSci(v), rho, 'g/cm³', 3, [v / m, m * v / 100]);
  });
  /* P2 micrometer: TR = PSR + (HSR × L.C) (L.C = 0.01 mm); V = (4/3)π(d/2)³ */
  reg('prMicrometerTR', 'Micrometer total reading', 'd = PSR + (HSR × L.C)', ['d'], () => {
    const psr = rnd(0.5, 25, 0.5), hsr = randInt(1, 49), d = R(psr + hsr * 0.01, 2);
    return done('prMicrometerTR', 0, 'A micrometer (L.C = 0.01 mm) shows PSR = ' + fmtSci(psr) + ' mm and HSR = ' + hsr + ' div. What is the diameter?',
      'd = PSR + (HSR × L.C)', [mapLine(fmtSci(psr) + ' mm', 'PSR'), mapLine(hsr + ' div', 'HSR'), mapLine('0.01 mm', 'L.C')], fmtSci(psr) + ' + (' + hsr + ' × 0.01)', d, 'mm', 4, [psr + hsr * 0.1, psr + hsr * 0.001, hsr * 0.01 + 0.5]);
  });
  reg('prSphereDensity', 'Volume and density of a sphere', 'V = (4/3) π (d/2)³ · ρ = m / V', ['V', 'ρ'], () => {
    const d = rnd(0.8, 2.5, 0.01), V = 4 / 3 * Math.PI * Math.pow(d / 2, 3);
    if (randInt(0, 1) === 0) return done('prSphereDensity', 0, 'A sphere has a mean diameter of ' + fmtSci(d) + ' cm. What is its volume?',
      'V = (4/3) π (d/2)³', [mapLine(fmtSci(d) + ' cm', 'd')], '(4/3) × π × (' + fmtSci(d) + ' / 2)³', V, 'cm³', 3, [4 / 3 * Math.PI * Math.pow(d, 3), Math.PI * d * d, 4 / 3 * Math.PI * d * d / 4]);
    const v = R(V, 3), rho = rnd(0.5, 12, 0.1), m = R(rho * v, 3);
    return done('prSphereDensity', 1, 'A ball of volume ' + fmtSci(v) + ' cm³ has a mass of ' + fmtSci(m) + ' g. What is its density?',
      'ρ = m / V', [mapLine(fmtSci(m) + ' g', 'm'), mapLine(fmtSci(v) + ' cm³', 'V')], fmtSci(m) + ' / ' + fmtSci(v), m / v, 'g/cm³', 3, [v / m, m * v]);
  });
  /* P3 Hooke's law: K = g / S, S = slope of extension (cm) against load (g), g = 980 cm/s² */
  reg('prHookeK', 'Spring constant from the slope', 'K = g · (1 / S)', ['K'], () => {
    const S = rnd(0.01, 0.06, 0.0001);
    return done('prHookeK', 0, 'The extension–load graph of a spring has slope S = ' + fmtSci(S, 4) + ' cm/g. What is the spring constant? (g = 980 cm/s²)',
      'K = g / S', [mapLine('980 cm/s²', 'g'), mapLine(fmtSci(S, 4) + ' cm/g', 'S')], '980 / ' + fmtSci(S, 4), 980 / S, 'dyne/cm', 3, [S * 980, 1 / S, 9.8 / S]);
  });
  /* P4 simple pendulum: T = t₁₀ / 10; g = 4π² / S, S = slope of T² against L (≈ 0.04 s²/cm) */
  reg('prPendulum', 'g from a simple pendulum', 'T = t₁₀ / 10 · g = 4π² / S', ['T', 'g'], () => {
    if (randInt(0, 1) === 0) {
      const L = rnd(20, 120, 1), T = 2 * Math.PI * Math.sqrt(L / rnd(970, 990, 1)), t10 = R(T * 10 + rnd(-0.3, 0.3, 0.1), 1);
      return done('prPendulum', 0, 'A pendulum of length ' + L + ' cm makes 10 oscillations in ' + fmtSci(t10) + ' s. What are T and T²? Give T².',
        'T² = (t₁₀ / 10)²', [mapLine(fmtSci(t10) + ' s', 't₁₀')], '(' + fmtSci(t10) + ' / 10)²', Math.pow(t10 / 10, 2), 's²', 3, [t10 / 10, t10 * t10 / 10, Math.pow(t10 / 10, 2) * 2]);
    }
    const S = rnd(0.039, 0.042, 0.00001);
    return done('prPendulum', 1, 'The T² against L graph has slope S = ' + fmtSci(S, 5) + ' s²/cm. What is g?',
      'g = 4π² / S', [mapLine(fmtSci(S, 5) + ' s²/cm', 'S')], '4π² / ' + fmtSci(S, 5), 4 * Math.PI * Math.PI / S, 'cm/s²', 4, [2 * Math.PI / S, 4 * Math.PI / S, S * 4 * Math.PI * Math.PI * 1e5]);
  });
  /* P5 viscosity (Stokes): v = D / t; η = (2/9)(ρₛ − ρₗ) g / S, S = slope of v against r² */
  reg('prStokes', 'Viscosity by Stokes\u2019 method', 'v = D / t · η = (2/9)(ρₛ − ρₗ) g / S', ['v', 'η'], () => {
    if (randInt(0, 1) === 0) { const D = rnd(10, 60, 1), t = rnd(1.5, 9, 0.01);
      return done('prStokes', 0, 'A ball takes ' + fmtSci(t) + ' s to fall between marks ' + D + ' cm apart. What is its terminal velocity?', 'v = D / t', [mapLine(D + ' cm', 'D'), mapLine(fmtSci(t) + ' s', 't')], D + ' / ' + fmtSci(t), D / t, 'cm/s', 3, [D * t, t / D]); }
    const S = rnd(80, 250, 1), rs = rnd(7.7, 8, 0.01), rl = rnd(1.2, 1.3, 0.01), eta = 2 / 9 * (rs - rl) * 980 / S;
    return done('prStokes', 1, 'For steel balls (ρₛ = ' + rs + ' g/cm³) in glycerin (ρₗ = ' + rl + ' g/cm³) the v–r² slope is S = ' + S + ' cm⁻¹ s⁻¹. What is η? (g = 980 cm/s²)',
      'η = (2/9)(ρₛ − ρₗ) g / S', [mapLine(rs + ' g/cm³', 'ρₛ'), mapLine(rl + ' g/cm³', 'ρₗ'), mapLine('980 cm/s²', 'g'), mapLine(S + ' cm⁻¹ s⁻¹', 'S')], '(2/9) × (' + rs + ' − ' + rl + ') × 980 / ' + S, eta, 'P', 4, [2 / 9 * (rs + rl) * 980 / S, (rs - rl) * 980 / S, 2 / 9 * (rs - rl) * S / 980]);
  });
  /* P6 CRO: Vₚₚ = Y × V/div; A = Vₚₚ / 2; T = X × time/div; f = 1 / T */
  reg('prCRO', 'CRO amplitude, period and frequency', 'Vₚₚ = Y × volts/div · A = Vₚₚ / 2 · T = X × time/div · f = 1 / T', ['A', 'T', 'f'], () => {
    const v = randInt(0, 2), Y = rnd(1, 8, 0.1), vd = pick(DIAL), X = rnd(1, 10, 0.1), td = pick(DIAL);
    if (v === 0) return done('prCRO', 0, 'A wave spans Y = ' + Y + ' div peak to peak at ' + vd + ' V/div. What is its amplitude?', 'A = (Y × volts/div) / 2', [mapLine(Y + ' div', 'Y'), mapLine(vd + ' V/div', 'volts/div')], '(' + Y + ' × ' + vd + ') / 2', clean(Y * vd / 2), 'V', 3, [Y * vd, Y / vd, Y * vd / 4]);
    if (v === 1) return done('prCRO', 1, 'One cycle spans X = ' + X + ' div at ' + td + ' ms/div. What is the period?', 'T = X × time/div', [mapLine(X + ' div', 'X'), mapLine(td + ' ms/div', 'time/div')], X + ' × ' + td, clean(X * td), 'ms', 3, [X / td, X * td / 2]);
    const T = X * td / 1000;
    return done('prCRO', 2, 'One cycle spans X = ' + X + ' div at ' + td + ' ms/div. What is the frequency?', 'f = 1 / (X × time/div)', [mapLine(X + ' div', 'X'), mapLine(td + ' ms/div', 'time/div')], '1 / (' + X + ' × ' + td + ' × 10⁻³ s)', 1 / T, 'Hz', 3, [1000 / X, T, 1 / (X * td)]);
  });
  /* P8 surface tension: γ = h r ρ g / (2 cos θ) */
  reg('prSurfaceTension', 'Surface tension by capillary rise', 'γ = h r ρ g / (2 cos θ)', ['γ'], () => {
    const h = rnd(1, 12, 0.1), r = rnd(0.01, 0.06, 0.005), rho = rnd(0.8, 1.3, 0.05), th = rnd(0, 40, 5), g = h * r * rho * 980 / (2 * Math.cos(th * D2R));
    return done('prSurfaceTension', 0, 'A liquid (ρ = ' + rho + ' g/cm³, θ = ' + th + '°) rises h = ' + fmtSci(h) + ' cm in a capillary of radius ' + r + ' cm. What is its surface tension? (g = 980 cm/s²)',
      'γ = h r ρ g / (2 cos θ)', [mapLine(fmtSci(h) + ' cm', 'h'), mapLine(r + ' cm', 'r'), mapLine(rho + ' g/cm³', 'ρ'), mapLine('980 cm/s²', 'g'), mapLine(th + '°', 'θ')], fmtSci(h) + ' × ' + r + ' × ' + rho + ' × 980 / (2 × cos ' + th + '°)', g, 'dyne/cm', 3, [g * 2, h * r * rho * 980, g / 10]);
  });
  /* P9 Ohm's law: R = V / I; R = 1 / S (S = slope of I against V) */
  reg('prOhm', 'Resistance from V, I and the slope', 'R = V / I · R = 1 / S', ['R = V/I', 'R = 1/S'], () => {
    const Rv = rnd(10, 1000, 1);
    if (randInt(0, 1) === 0) { const V = rnd(1, 12, 0.5), I = R(V / Rv, 6);   // the current as read: whole microamps
      return done('prOhm', 0, 'With ' + fmtSci(V) + ' V across it, a resistor carries ' + fmtSci(I * 1000, 3) + ' mA. What is its resistance?', 'R = V / I', [mapLine(fmtSci(V) + ' V', 'V'), mapLine(fmtSci(I * 1000, 3) + ' mA = ' + fmtSci(I, 6) + ' A', 'I')], fmtSci(V) + ' / ' + fmtSci(I, 6), V / I, 'Ω', 3, [I / V, V * I * 1000, V / (I * 1000)]); }
    const S = Number((1 / Rv).toPrecision(4));
    return done('prOhm', 1, 'The I–V graph of a resistor has slope S = ' + fmtSci(S, 6) + ' A/V. What is its resistance?', 'R = 1 / S', [mapLine(fmtSci(S, 6) + ' A/V', 'S')], '1 / ' + fmtSci(S, 6), 1 / S, 'Ω', 3, [S, S * 1000, 10 / S]);
  });
  /* P10A resistors: Rₛ = R₁ + R₂; 1/Rₚ = 1/R₁ + 1/R₂ */
  reg('prSeriesParallel', 'Resistors in series and parallel', 'Rₛ = R₁ + R₂ · 1/Rₚ = 1/R₁ + 1/R₂', ['Rₛ', 'Rₚ', 'Rₛ = V/I'], () => {
    const v = randInt(0, 2), R1 = rnd(10, 500, 5), R2 = rnd(10, 500, 5);
    if (v === 0) return done('prSeriesParallel', 0, 'Resistors of ' + R1 + ' Ω and ' + R2 + ' Ω are joined in series. What is the theoretical equivalent resistance?', 'Rₛ = R₁ + R₂', [mapLine(R1 + ' Ω', 'R₁'), mapLine(R2 + ' Ω', 'R₂')], R1 + ' + ' + R2, R1 + R2, 'Ω', 4, [R1 * R2 / (R1 + R2), Math.abs(R1 - R2) || R1 / 2, R1 * R2 / 100]);
    if (v === 1) return done('prSeriesParallel', 1, 'Resistors of ' + R1 + ' Ω and ' + R2 + ' Ω are joined in parallel. What is the theoretical equivalent resistance?', 'Rₚ = R₁ R₂ / (R₁ + R₂)', [mapLine(R1 + ' Ω', 'R₁'), mapLine(R2 + ' Ω', 'R₂')], R1 + ' × ' + R2 + ' / (' + R1 + ' + ' + R2 + ')', R1 * R2 / (R1 + R2), 'Ω', 4, [R1 + R2, (R1 + R2) / 2, 1 / R1 + 1 / R2]);
    const V = rnd(2, 12, 0.5), I = R(V / (R1 + R2), 6);
    return done('prSeriesParallel', 2, 'Across a series pair the voltmeter reads ' + fmtSci(V) + ' V and the ammeter ' + fmtSci(I * 1000, 3) + ' mA. What is the experimental Rₛ?', 'Rₛ = V / I', [mapLine(fmtSci(V) + ' V', 'V'), mapLine(fmtSci(I, 6) + ' A', 'I')], fmtSci(V) + ' / ' + fmtSci(I, 6), V / I, 'Ω', 3, [V * I, V / (I * 1000)]);
  });
  /* P11 convex lens: 1/F = 1/U + 1/V; P = 100 / F(cm) */
  reg('prLens', 'Focal length and power of a convex lens', '1/F = 1/U + 1/V · P = 100 / F (F in cm)', ['F', 'P'], () => {
    if (randInt(0, 1) === 0) { const u = rnd(15, 90, 0.5), v = rnd(15, 90, 0.5), f = u * v / (u + v);
      return done('prLens', 0, 'On the optical bench a sharp image forms with U = ' + fmtSci(u) + ' cm and V = ' + fmtSci(v) + ' cm. What is the focal length?', '1/F = 1/U + 1/V', [mapLine(fmtSci(u) + ' cm', 'U'), mapLine(fmtSci(v) + ' cm', 'V')], '1 / (1/' + fmtSci(u) + ' + 1/' + fmtSci(v) + ')', f, 'cm', 3, [u + v, Math.abs(u - v) || 2 * f, (u + v) / 2]); }
    const f = rnd(5, 60, 0.1);
    return done('prLens', 1, 'A convex lens has a focal length of ' + fmtSci(f) + ' cm. What is its power?', 'P = 100 / F (F in cm)', [mapLine(fmtSci(f) + ' cm', 'F')], '100 / ' + fmtSci(f), 100 / f, 'D', 3, [f / 100, 1 / f, 10 / f]);
  });
  /* P12 force table: F = m g; Fᵣ = √(F₁² + F₂² + 2 F₁ F₂ cos θ) */
  reg('prForceTable', 'Resultant on the force table', 'F = m g · Fᵣ = √(F₁² + F₂² + 2 F₁ F₂ cos θ)', ['F = mg', 'Fᵣ'], () => {
    if (randInt(0, 1) === 0) { const m1 = rnd(0.02, 1, 0.001);
      return done('prForceTable', 0, 'A hanger carries a total mass of ' + m1 + ' kg. What force does its string apply? (g = 9.8 m/s²)', 'F = m g', [mapLine(m1 + ' kg', 'm'), mapLine('9.8 m/s²', 'g')], m1 + ' × 9.8', clean(m1 * 9.8), 'N', 4, [m1 / 9.8, m1 * 1000 * 9.8, m1 * 9.8 * 2]); }
    const m1 = rnd(0.05, 0.5, 0.005), m2 = rnd(0.05, 0.5, 0.005), th = rnd(10, 170, 5);
    const F1 = clean(m1 * 9.8), F2 = clean(m2 * 9.8), FR = Math.sqrt(F1 * F1 + F2 * F2 + 2 * F1 * F2 * Math.cos(th * D2R));
    return done('prForceTable', 1, 'Forces F₁ = ' + fmtSci(F1) + ' N and F₂ = ' + fmtSci(F2) + ' N act at θ = ' + th + '° to each other. What is the resultant?', 'Fᵣ = √(F₁² + F₂² + 2 F₁ F₂ cos θ)', [mapLine(fmtSci(F1) + ' N', 'F₁'), mapLine(fmtSci(F2) + ' N', 'F₂'), mapLine(th + '°', 'θ')], '√(' + fmtSci(F1) + '² + ' + fmtSci(F2) + '² + 2 × ' + fmtSci(F1) + ' × ' + fmtSci(F2) + ' × cos ' + th + '°)', FR, 'N', 3, [F1 + F2, Math.abs(F1 - F2) || F1 / 2, Math.sqrt(F1 * F1 + F2 * F2)]);
  });

  /* stacked fractions (بسط ومقام) instead of flat slashes in the displayed formulas, hints,
     worked steps and explanations of the practical generators (display only) */
  const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹⁻';
  const SUBS='₀₁₂₃₄₅₆₇₈₉ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓ';
  const UNIT=/(g\/cm³|kg\/m³|dyne\/cm|N\/m(?![A-Za-z])|cm\/s²|m\/s²|cm\/s(?!²)|m\/s(?!²)|volts?\/div\w*|time\/div\w*|Time\/div\w*|ms\/div|V\/div|s²\/cm|cm\/g|A\/V|N·m²\/C²)/g;
  const isSup=c=>SUP.includes(c), isSub=c=>SUBS.includes(c);
  const isSymStart=c=>/[A-Za-z\u0370-\u03FF]/.test(c);
  const PH=/\u0001(\d+)\u0001/y;

  // scan a factor ending at e (exclusive). returns start index or -1
  function factorBack(s,e){
    let i=e;
    // trailing superscripts
    while(i>0 && isSup(s[i-1])) i--;
    if(i>0 && s[i-1]===')'){
      let depth=0, j=i-1;
      for(; j>=0; j--){ if(s[j]===')') depth++; else if(s[j]==='('){ depth--; if(depth===0) break; } }
      return j>=0 ? j : -1;
    }
    if(i>0 && s[i-1]==='\u0001'){ // placeholder \u0001k\u0001
      let j=i-2; while(j>=0 && /\d/.test(s[j])) j--;
      return (j>=0 && s[j]==='\u0001') ? j : -1;
    }
    let j=i;
    while(j>0 && isSub(s[j-1])) j--;
    if(j>0 && isSymStart(s[j-1])){ while(j>0 && (isSymStart(s[j-1])||isSub(s[j-1]))) j--; return j; }
    if(j>0 && /[\d.]/.test(s[j-1])){ while(j>0 && /[\d.]/.test(s[j-1])) j--; return j; }
    return -1;
  }
  function skipBackSpaces(s,i){ while(i>0 && s[i-1]===' ') i--; return i; }
  // numerator: product chain of factors to the left of slash at p
  function numStart(s,p){
    let i=skipBackSpaces(s,p);
    let st=factorBack(s,i); if(st<0) return -1;
    for(;;){
      let k=skipBackSpaces(s,st);
      const spaced = k < st;
      if(k>0 && s[k-1]==='×'){
        let k2=skipBackSpaces(s,k-1);
        const st2=factorBack(s,k2);
        if(st2<0) break;
        st=st2; continue;
      }
      // juxtaposition (4π², k Q₁ Q₂, (2/9)(ρₛ − ρₗ) g): include the factor to the left unless it is a function name
      if(k>0 && !'=+−-,:;'.includes(s[k-1]) && s[k-1]!=='√' && !(s[k-1]===')' && !spaced)){
        const st2=factorBack(s,k);
        if(st2>=0){ const f=s.slice(st2,k); if(!/^(cos|sin|tan)$/.test(f)){ st=st2; continue; } }
      }
      break;
    }
    return st;
  }
  // scan a factor starting at i (forward). returns end or -1
  function factorFwd(s,i){
    if(s[i]==='('){ let depth=0,j=i; for(; j<s.length; j++){ if(s[j]==='(') depth++; else if(s[j]===')'){ depth--; if(depth===0){ j++; break; } } } if(depth!==0) return -1; while(j<s.length && isSup(s[j])) j++; return j; }
    if(s[i]==='\u0001'){ let j=i+1; while(j<s.length && /\d/.test(s[j])) j++; return s[j]==='\u0001'? j+1 : -1; }
    if(/\d/.test(s[i])){ let j=i; while(j<s.length && /[\d.]/.test(s[j])) j++; while(j<s.length && isSup(s[j])) j++; return j; }
    if(isSymStart(s[i])){ let j=i; while(j<s.length && (isSymStart(s[j])||isSub(s[j]))) j++; while(j<s.length && isSup(s[j])) j++; return j; }
    return -1;
  }
  function skipFwdSpaces(s,i){ while(i<s.length && s[i]===' ') i++; return i; }
  function denEnd(s,p){
    let i=skipFwdSpaces(s,p+1);
    let e=factorFwd(s,i); if(e<0) return -1;
    // scientific notation: × 10⁻³ belongs to the number
    for(;;){
      let k=skipFwdSpaces(s,e);
      if(s[k]==='×'){
        let k2=skipFwdSpaces(s,k+1);
        if(s.startsWith('10',k2) && isSup(s[k2+2]||'')){ let j=k2+2; while(j<s.length && isSup(s[j])) j++; e=j; continue; }
      }
      break;
    }
    return e;
  }
  function stripParens(x){
    x=x.trim();
    if(x.startsWith('(') ){
      let depth=0;
      for(let j=0;j<x.length;j++){ if(x[j]==='(') depth++; else if(x[j]===')'){ depth--; if(depth===0){ if(j===x.length-1) return x.slice(1,-1).trim(); break; } } }
    }
    return x;
  }
  function convertMath(s){
    const holes=[];
    s=s.replace(UNIT, m=>{ holes.push(m); return '\u0001'+(holes.length-1)+'\u0001'; });
    let guard=0;
    while(s.includes('/') && guard++<50){
      const p=s.lastIndexOf('/');
      const ns=numStart(s,p), de=denEnd(s,p);
      if(ns<0 || de<0){ s=s.slice(0,p)+'\u0002'+s.slice(p+1); continue; }
      const num=s.slice(ns,p).trim(), den=s.slice(p+1,de).trim();
      const rep='\\dfrac{'+stripParens(num)+'}{'+stripParens(den)+'}';
      s=s.slice(0,ns)+rep+s.slice(de);
    }
    s=s.split('\u0002').join('/');
    s=s.replace(/\u0001(\d+)\u0001/g,(m,k)=>holes[+k]);
    return s;
  }
  const SUPMAP={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-'};
  const SUBMAP={'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9','ₐ':'a','ₑ':'e','ₕ':'h','ᵢ':'i','ⱼ':'j','ₖ':'k','ₗ':'l','ₘ':'m','ₙ':'n','ₒ':'o','ₚ':'p','ᵣ':'r','ₛ':'s','ₜ':'t','ᵤ':'u','ᵥ':'v','ₓ':'x'};
  const GREEK={'π':'\\pi','θ':'\\theta','ρ':'\\rho','η':'\\eta','γ':'\\gamma','Δ':'\\Delta'};
  function toTex(s0){
    const units=[];
    const s=s0.replace(UNIT, m=>{ units.push(m); return '\u0001'+(units.length-1)+'\u0001'; });
    let out='', i=0;
    while(i<s.length){
      const c=s[i];
      if(c==='\\'){ // copy a command and its brace groups verbatim
        let j=i+1; while(j<s.length && /[A-Za-z]/.test(s[j])) j++;
        out+=s.slice(i,j); i=j; continue;
      }
      if(/\d/.test(c)){ let j=i; while(j<s.length && /[\d.]/.test(s[j])) j++; out+=s.slice(i,j); i=j;
        if(i<s.length && isSup(s[i])){ let t=''; while(i<s.length && isSup(s[i])) t+=SUPMAP[s[i++]]; out+='^{'+t+'}'; }
        continue; }
      if(/[A-Za-z]/.test(c)){
        let j=i; while(j<s.length && /[A-Za-z]/.test(s[j])) j++;
        const w=s.slice(i,j); i=j;
        let sub='',sup='';
        for(;;){ if(i<s.length && isSub(s[i])){ while(i<s.length && isSub(s[i])) sub+=SUBMAP[s[i++]]; continue; } if(i<s.length && isSup(s[i])){ while(i<s.length && isSup(s[i])) sup+=SUPMAP[s[i++]]; continue; } break; }
        let b;
        if(/^(cos|sin|tan)$/.test(w)) b='\\'+w;
        else if(w.length>1 && w===w.toLowerCase()) b='\\text{'+w+'}';
        else if(w.length>1) b='\\text{'+w+'}';
        else b=w;
        if(sub) b+='_{'+(sub.length>1 && /^[a-z]+$/.test(sub) ? '\\mathrm{'+sub+'}' : sub)+'}';
        if(sup) b+='^{'+sup+'}';
        out+=b; continue;
      }
      if(c in GREEK){
        i++; let b=GREEK[c]; let sub='',sup='';
        for(;;){ if(i<s.length && isSub(s[i])){ while(i<s.length && isSub(s[i])) sub+=SUBMAP[s[i++]]; continue; } if(i<s.length && isSup(s[i])){ while(i<s.length && isSup(s[i])) sup+=SUPMAP[s[i++]]; continue; } break; }
        if(sub) b+='_{'+sub+'}'; if(sup) b+='^{'+sup+'}';
        out+=b+' '; continue;
      }
      if(isSup(c)){ let t=''; while(i<s.length && isSup(s[i])) t+=SUPMAP[s[i++]]; out+='^{'+t+'}'; continue; }
      if(c==='×'){ out+=' \\times '; i++; continue; }
      if(c==='·'){ out+=' \\cdot '; i++; continue; }
      if(c==='−'){ out+='-'; i++; continue; }
      if(c==='√'){ out+='\\sqrt'; i++; continue; }
      if(c==='…'){ out+='\\ldots'; i++; continue; }
      out+=c; i++;
    }
    out=out.replace(/\s+/g,' ').trim();
  // spaces between words are dropped in math mode: keep prose words together in one \text{}
  for (let m=0; m<5; m++) out=out.replace(/\\text\{([^}]*)\} (?:\\text\{([^}]*)\}|([A-Za-z]+))/g, (mm,a,t,w)=> t!=null ? '\\text{'+a+' '+t+'}' : (/^(cm|mm|m|kg|g|s|dyne|volts|time)$/.test(w) ? mm : '\\text{'+a+' '+w+'}'));
    out=out.replace(/\u0001(\d+)\u0001/g,(m,k)=>'\\text{'+units[+k]+'}');
    // \\sqrt(...) -> \\sqrt{...}
    let r='', j=0;
    while(j<out.length){
      const at=out.indexOf('\\sqrt(', j);
      if(at<0){ r+=out.slice(j); break; }
      r+=out.slice(j,at)+'\\sqrt{';
      let depth=0, k=at+5;
      for(; k<out.length; k++){ if(out[k]==='(') depth++; else if(out[k]===')'){ depth--; if(depth===0) break; } }
      r+=out.slice(at+6,k)+'}'; j=k+1;
    }
    return r;
  }
  function convertGen(s){
    if(typeof s!=='string' || !s.includes('/')) return s;
    const parts=s.split(/(\\\([\s\S]*?\\\))/);
    return parts.map((part,i)=>{
      if(i%2) return part;
      if(!part.includes('/')) return part;
      const c=convertMath(part);
      if(c===part) return part;
      return '\\('+toTex(c)+'\\)';
    }).join('');
  }
  (function () {
    const G = window.FinalsFormulaGen; if (!G) return;
    const keys = ['prVernierTR','prBlockDensity','prMicrometerTR','prSphereDensity','prHookeK','prPendulum','prStokes','prCRO','prSurfaceTension','prOhm','prSeriesParallel','prLens','prForceTable','coulomb'];
    const fix = v => Array.isArray(v) ? v.map(fix) : (v && typeof v === 'object') ? Object.keys(v).reduce((o,k) => { o[k] = fix(v[k]); return o; }, {}) : convertGen(v);
    keys.forEach(k => {
      const md = G.FORMULA_METADATA[k]; if (md && md.description) md.description = convertGen(md.description);
      const fn = G.QUESTION_GENERATORS[k]; if (!fn) return;
      G.QUESTION_GENERATORS[k] = function () {
        const q = fn.apply(this, arguments);
        // options are numeric results (with units); the question text never carries a formula fraction
        ['formulaHint','formulaEq','formulaPlugIn','formulaSteps','formulaWorked','explain'].forEach(f => { if (q[f] != null) q[f] = fix(q[f]); });
        return q;
      };
    });
  })();
})();

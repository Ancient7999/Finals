/* Medical Physics Practical — random calculation questions for each practical (formulas as in the
 * lab manual). Registered into window.FinalsFormulaGen with its helpers; no trailing zeros
 * (fmtSci trims them). Keys start with "pr" so they never mix with the chapter formulas. */
(function () {
  const F = window.FinalsFormulaGen; if (!F || !F.register) return;
  const { done, pick, randInt, mapLine, fmtSci, D2R } = F.helpers;
  const R = (n, d) => Number(n.toFixed(d));           // a reading as a student would write it
  const reg = (key, name, description, variants, fn) => F.register(key, { name, description, variants }, fn);

  /* P1 vernier caliper: TR = MSR + VSR × L.C (L.C = 0.01 cm); V = l b h; ρ = m / V */
  reg('prVernierTR', 'Vernier total reading', 'TR = MSR + (VSR × L.C)', ['TR'], () => {
    const msr = R(randInt(10, 60) / 10, 1), vsr = randInt(1, 9), tr = R(msr + vsr * 0.01, 2);
    return done('prVernierTR', 0, 'A vernier caliper (L.C = 0.01 cm) shows MSR = ' + fmtSci(msr) + ' cm and VSR = ' + vsr + ' div. What is the total reading?',
      'TR = MSR + (VSR × L.C)', [mapLine(fmtSci(msr) + ' cm', 'MSR'), mapLine(vsr + ' div', 'VSR'), mapLine('0.01 cm', 'L.C')], fmtSci(msr) + ' + (' + vsr + ' × 0.01)', tr, 'cm', 4, [msr + vsr * 0.1, msr + vsr, msr + vsr * 0.001]);
  });
  reg('prBlockDensity', 'Volume and density of a block', 'V = l b h · ρ = m / V', ['V', 'ρ'], () => {
    const l = R(randInt(25, 60) / 10, 2), b = R(randInt(15, 40) / 10, 2), h = R(randInt(8, 25) / 10, 2), V = l * b * h, rho = pick([2.7, 7.8, 8.9, 1.2, 0.9]), m = R(rho * V, 1);
    if (randInt(0, 1) === 0) return done('prBlockDensity', 0, 'A block measures l = ' + fmtSci(l) + ' cm, b = ' + fmtSci(b) + ' cm and h = ' + fmtSci(h) + ' cm. What is its volume?',
      'V = l b h', [mapLine(fmtSci(l) + ' cm', 'l'), mapLine(fmtSci(b) + ' cm', 'b'), mapLine(fmtSci(h) + ' cm', 'h')], fmtSci(l) + ' × ' + fmtSci(b) + ' × ' + fmtSci(h), V, 'cm³', 4, [l + b + h, l * b, 2 * (l * b + b * h + l * h)]);
    const v = R(V, 2);
    return done('prBlockDensity', 1, 'A block of volume ' + fmtSci(v) + ' cm³ has a mass of ' + fmtSci(m) + ' g. What is its density?',
      'ρ = m / V', [mapLine(fmtSci(m) + ' g', 'm'), mapLine(fmtSci(v) + ' cm³', 'V')], fmtSci(m) + ' / ' + fmtSci(v), m / v, 'g/cm³', 3, [v / m, m * v / 100]);
  });
  /* P2 micrometer: TR = PSR + (HSR × L.C) (L.C = 0.01 mm); V = (4/3)π(d/2)³ */
  reg('prMicrometerTR', 'Micrometer total reading', 'd = PSR + (HSR × L.C)', ['d'], () => {
    const psr = randInt(4, 20) + pick([0, 0.5]), hsr = randInt(1, 49), d = R(psr + hsr * 0.01, 2);
    return done('prMicrometerTR', 0, 'A micrometer (L.C = 0.01 mm) shows PSR = ' + fmtSci(psr) + ' mm and HSR = ' + hsr + ' div. What is the diameter?',
      'd = PSR + (HSR × L.C)', [mapLine(fmtSci(psr) + ' mm', 'PSR'), mapLine(hsr + ' div', 'HSR'), mapLine('0.01 mm', 'L.C')], fmtSci(psr) + ' + (' + hsr + ' × 0.01)', d, 'mm', 4, [psr + hsr * 0.1, psr + hsr * 0.001, hsr * 0.01 + 0.5]);
  });
  reg('prSphereDensity', 'Volume and density of a sphere', 'V = (4/3) π (d/2)³ · ρ = m / V', ['V', 'ρ'], () => {
    const d = R(randInt(80, 250) / 100, 2), V = 4 / 3 * Math.PI * Math.pow(d / 2, 3), rho = pick([7.86, 2.7, 8.5, 2.5]), m = R(rho * V, 2);
    if (randInt(0, 1) === 0) return done('prSphereDensity', 0, 'A sphere has a mean diameter of ' + fmtSci(d) + ' cm. What is its volume?',
      'V = (4/3) π (d/2)³', [mapLine(fmtSci(d) + ' cm', 'd')], '(4/3) × π × (' + fmtSci(d) + ' / 2)³', V, 'cm³', 3, [4 / 3 * Math.PI * Math.pow(d, 3), Math.PI * d * d, 4 / 3 * Math.PI * d * d / 4]);
    const v = R(V, 3);
    return done('prSphereDensity', 1, 'A ball of volume ' + fmtSci(v) + ' cm³ has a mass of ' + fmtSci(m) + ' g. What is its density?',
      'ρ = m / V', [mapLine(fmtSci(m) + ' g', 'm'), mapLine(fmtSci(v) + ' cm³', 'V')], fmtSci(m) + ' / ' + fmtSci(v), m / v, 'g/cm³', 3, [v / m, m * v]);
  });
  /* P3 Hooke's law: K = g / S, S = slope of extension (cm) against load (g), g = 980 cm/s² */
  reg('prHookeK', 'Spring constant from the slope', 'K = g · (1 / S)', ['K'], () => {
    const K = pick([2e4, 2.5e4, 3e4, 4e4, 4.9e4, 5e4, 9.8e4]), S = 980 / K;
    return done('prHookeK', 0, 'The extension–load graph of a spring has slope S = ' + fmtSci(S, 3) + ' cm/g. What is the spring constant? (g = 980 cm/s²)',
      'K = g / S', [mapLine('980 cm/s²', 'g'), mapLine(fmtSci(S, 3) + ' cm/g', 'S')], '980 / ' + fmtSci(S, 3), 980 / R(S, 6), 'dyne/cm', 3, [S * 980, 1 / S, 9.8 / S]);
  });
  /* P4 simple pendulum: T = t₁₀ / 10; g = 4π² / S, S = slope of T² against L */
  reg('prPendulum', 'g from a simple pendulum', 'T = t₁₀ / 10 · g = 4π² / S', ['T', 'g'], () => {
    const L = pick([20, 40, 60, 80, 100]), T = 2 * Math.PI * Math.sqrt(L / 980), t10 = R(T * 10, 1);
    if (randInt(0, 1) === 0) return done('prPendulum', 0, 'A pendulum of length ' + L + ' cm makes 10 oscillations in ' + fmtSci(t10) + ' s. What are T and T²? Give T².',
      'T² = (t₁₀ / 10)²', [mapLine(fmtSci(t10) + ' s', 't₁₀')], '(' + fmtSci(t10) + ' / 10)²', Math.pow(t10 / 10, 2), 's²', 3, [t10 / 10, t10 * t10 / 10, Math.pow(t10 / 10, 2) * 2]);
    const S = pick([0.004, 0.00403, 0.0041, 0.00395, 0.0039]);
    return done('prPendulum', 1, 'The T² against L graph has slope S = ' + fmtSci(S, 3) + ' s²/cm. What is g?',
      'g = 4π² / S', [mapLine(fmtSci(S, 3) + ' s²/cm', 'S')], '4π² / ' + fmtSci(S, 3), 4 * Math.PI * Math.PI / S, 'cm/s²', 4, [2 * Math.PI / S, 4 * Math.PI / S, S * 4 * Math.PI * Math.PI * 1e5]);
  });
  /* P5 viscosity (Stokes): v = D / t; η = (2/9)(ρs − ρL) g / S, S = slope of v against r² */
  reg('prStokes', 'Viscosity by Stokes\u2019 method', 'v = D / t · η = (2/9)(ρs − ρL) g / S', ['v', 'η'], () => {
    if (randInt(0, 1) === 0) { const D = pick([20, 25, 30]), t = R(randInt(250, 650) / 100, 2);
      return done('prStokes', 0, 'A ball takes ' + fmtSci(t) + ' s to fall between marks ' + D + ' cm apart. What is its terminal velocity?', 'v = D / t', [mapLine(D + ' cm', 'D'), mapLine(fmtSci(t) + ' s', 't')], D + ' / ' + fmtSci(t), D / t, 'cm/s', 3, [D * t, t / D]); }
    const S = pick([100, 110, 120, 125, 130]), rs = 7.86, rl = 1.26, eta = 2 / 9 * (rs - rl) * 980 / S;
    return done('prStokes', 1, 'For steel balls (ρs = 7.86 g/cm³) in glycerin (ρL = 1.26 g/cm³) the v–r² slope is S = ' + S + ' cm⁻¹ s⁻¹. What is η? (g = 980 cm/s²)',
      'η = (2/9)(ρs − ρL) g / S', [mapLine('7.86 g/cm³', 'ρs'), mapLine('1.26 g/cm³', 'ρL'), mapLine('980 cm/s²', 'g'), mapLine(S + ' cm⁻¹ s⁻¹', 'S')], '(2/9) × (7.86 − 1.26) × 980 / ' + S, eta, 'P', 4, [2 / 9 * (rs + rl) * 980 / S, (rs - rl) * 980 / S, 2 / 9 * (rs - rl) * S / 980]);
  });
  /* P6 CRO: Vpp = Y × V/div; A = Vpp / 2; T = X × time/div; f = 1 / T */
  reg('prCRO', 'CRO amplitude, period and frequency', 'V_PP = Y × volts/div · A = V_PP / 2 · T = X × time/div · f = 1 / T', ['A', 'T', 'f'], () => {
    const v = randInt(0, 2), Y = pick([2, 3, 4, 5, 6]), vd = pick([0.5, 1, 2, 5]), X = pick([2, 4, 5, 8]), td = pick([0.5, 1, 2, 5]);
    if (v === 0) return done('prCRO', 0, 'A wave spans Y = ' + Y + ' div peak to peak at ' + vd + ' V/div. What is its amplitude?', 'A = (Y × volts/div) / 2', [mapLine(Y + ' div', 'Y'), mapLine(vd + ' V/div', 'volts/div')], '(' + Y + ' × ' + vd + ') / 2', Y * vd / 2, 'V', 3, [Y * vd, Y / vd, Y * vd / 4]);
    if (v === 1) return done('prCRO', 1, 'One cycle spans X = ' + X + ' div at ' + td + ' ms/div. What is the period?', 'T = X × time/div', [mapLine(X + ' div', 'X'), mapLine(td + ' ms/div', 'time/div')], X + ' × ' + td, X * td, 'ms', 3, [X / td, X * td / 2]);
    const T = X * td / 1000;
    return done('prCRO', 2, 'One cycle spans X = ' + X + ' div at ' + td + ' ms/div. What is the frequency?', 'f = 1 / (X × time/div)', [mapLine(X + ' div', 'X'), mapLine(td + ' ms/div', 'time/div')], '1 / (' + X + ' × ' + td + ' × 10⁻³ s)', 1 / T, 'Hz', 3, [1000 / X, T, 1 / (X * td)]);
  });
  /* P7B gamma absorption: I = I_AV − I_BG; ln(I₀ / I) = μ x */
  reg('prGamma', 'Absorption coefficient of lead', 'I = I_AV − I_BG · ln(I₀ / I) = μ x', ['I', 'μ'], () => {
    const bg = randInt(15, 40), I0 = randInt(18, 30) * 50, mu = pick([0.5, 0.6, 0.7, 0.8]), x = pick([0.5, 1, 1.5, 2]), I = Math.round(I0 * Math.exp(-mu * x));
    if (randInt(0, 1) === 0) return done('prGamma', 0, 'Behind ' + x + ' cm of lead the mean count is ' + (I + bg) + ' C/min; the background is ' + bg + ' C/min. What is the corrected count I?', 'I = I_AV − I_BG', [mapLine((I + bg) + ' C/min', 'I_AV'), mapLine(bg + ' C/min', 'I_BG')], (I + bg) + ' − ' + bg, I, 'C/min', 4, [I + 2 * bg, (I + bg) / bg]);
    return done('prGamma', 1, 'Corrected counts fall from I₀ = ' + I0 + ' C/min to I = ' + I + ' C/min behind ' + x + ' cm of lead. What is μ?', 'μ = ln(I₀ / I) / x', [mapLine(I0 + ' C/min', 'I₀'), mapLine(I + ' C/min', 'I'), mapLine(x + ' cm', 'x')], 'ln(' + I0 + ' / ' + I + ') / ' + x, Math.log(I0 / I) / x, 'cm⁻¹', 3, [Math.log(I0 / I) * x, (I0 / I) / x, Math.log10(I0 / I) / x]);
  });
  /* P8 surface tension: γ = h r ρ g / (2 cos θ) */
  reg('prSurfaceTension', 'Surface tension by capillary rise', 'γ = h r ρ g / (2 cos θ)', ['γ'], () => {
    const h = R(randInt(30, 70) / 10, 1), r = pick([0.02, 0.025, 0.03, 0.04]), rho = 1, th = 0, g = h * r * rho * 980 / (2 * Math.cos(th * D2R));
    return done('prSurfaceTension', 0, 'Water (ρ = 1 g/cm³, θ = 0°) rises h = ' + fmtSci(h) + ' cm in a capillary of radius ' + r + ' cm. What is its surface tension? (g = 980 cm/s²)',
      'γ = h r ρ g / (2 cos θ)', [mapLine(fmtSci(h) + ' cm', 'h'), mapLine(r + ' cm', 'r'), mapLine('1 g/cm³', 'ρ'), mapLine('980 cm/s²', 'g'), mapLine('0°', 'θ')], fmtSci(h) + ' × ' + r + ' × 1 × 980 / (2 × cos 0°)', g, 'dyne/cm', 3, [g * 2, h * r * 980, g / 10]);
  });
  /* P9 Ohm's law: R = V / I; R = 1 / S (S = slope of I against V) */
  reg('prOhm', 'Resistance from V, I and the slope', 'R = V / I · R = 1 / S', ['R = V/I', 'R = 1/S'], () => {
    const Rv = pick([47, 100, 150, 220, 330, 470]);
    if (randInt(0, 1) === 0) { const V = pick([2, 4, 6, 8, 10]); const I = V / Rv;
      return done('prOhm', 0, 'With ' + V + ' V across it, a resistor carries ' + fmtSci(I * 1000, 3) + ' mA. What is its resistance?', 'R = V / I', [mapLine(V + ' V', 'V'), mapLine(fmtSci(I * 1000, 3) + ' mA = ' + fmtSci(I, 3) + ' A', 'I')], V + ' / ' + fmtSci(I, 3), V / R(I, 6), 'Ω', 3, [I / V, V * I * 1000, V / (I * 1000)]); }
    const S = 1 / Rv;
    return done('prOhm', 1, 'The I–V graph of a resistor has slope S = ' + fmtSci(S, 3) + ' A/V. What is its resistance?', 'R = 1 / S', [mapLine(fmtSci(S, 3) + ' A/V', 'S')], '1 / ' + fmtSci(S, 3), 1 / R(S, 8), 'Ω', 3, [S, S * 1000, 10 / S]);
  });
  /* P10A resistors: Rs = R₁ + R₂; 1/Rp = 1/R₁ + 1/R₂ */
  reg('prSeriesParallel', 'Resistors in series and parallel', 'Rs = R₁ + R₂ · 1/Rp = 1/R₁ + 1/R₂', ['Rs', 'Rp', 'Rs = V/I'], () => {
    const v = randInt(0, 2), R1 = pick([100, 150, 220, 330, 470]), R2 = pick([100, 220, 330, 470, 680]);
    if (v === 0) return done('prSeriesParallel', 0, 'Resistors of ' + R1 + ' Ω and ' + R2 + ' Ω are joined in series. What is the theoretical equivalent resistance?', 'Rs = R₁ + R₂', [mapLine(R1 + ' Ω', 'R₁'), mapLine(R2 + ' Ω', 'R₂')], R1 + ' + ' + R2, R1 + R2, 'Ω', 4, [R1 * R2 / (R1 + R2), Math.abs(R1 - R2) || R1 / 2, R1 * R2 / 100]);
    if (v === 1) return done('prSeriesParallel', 1, 'Resistors of ' + R1 + ' Ω and ' + R2 + ' Ω are joined in parallel. What is the theoretical equivalent resistance?', 'Rp = R₁ R₂ / (R₁ + R₂)', [mapLine(R1 + ' Ω', 'R₁'), mapLine(R2 + ' Ω', 'R₂')], R1 + ' × ' + R2 + ' / (' + R1 + ' + ' + R2 + ')', R1 * R2 / (R1 + R2), 'Ω', 4, [R1 + R2, (R1 + R2) / 2, 1 / R1 + 1 / R2]);
    const V = pick([2, 4, 6, 8]), I = V / (R1 + R2);
    return done('prSeriesParallel', 2, 'Across a series pair the voltmeter reads ' + V + ' V and the ammeter ' + fmtSci(I * 1000, 3) + ' mA. What is the experimental Rs?', 'Rs = V / I', [mapLine(V + ' V', 'V'), mapLine(fmtSci(I, 3) + ' A', 'I')], V + ' / ' + fmtSci(I, 3), V / R(I, 6), 'Ω', 3, [V * I, V / (I * 1000)]);
  });
  /* P10B Boyle's law: P V = constant (P ∝ 1/V) */
  reg('prBoyle', "Boyle's law", 'P₁ V₁ = P₂ V₂ (P ∝ 1/V)', ['V₂', 'P₂'], () => {
    const P1 = pick([1, 1.2, 1.5, 2]), V1 = pick([30, 36, 40, 45, 48]), P2 = pick([1.5, 2, 2.4, 3]), V2 = P1 * V1 / P2;
    if (randInt(0, 1) === 0) return done('prBoyle', 0, 'Trapped air occupies ' + V1 + ' cm³ at ' + P1 + ' atm. At constant temperature, what is its volume at ' + P2 + ' atm?', 'V₂ = P₁ V₁ / P₂', [mapLine(P1 + ' atm', 'P₁'), mapLine(V1 + ' cm³', 'V₁'), mapLine(P2 + ' atm', 'P₂')], P1 + ' × ' + V1 + ' / ' + P2, V2, 'cm³', 3, [P2 * V1 / P1, V1 * P1 * P2, V1 - P2]);
    const v2 = R(V2, 2);
    return done('prBoyle', 1, 'Air at ' + P1 + ' atm and ' + V1 + ' cm³ is compressed to ' + fmtSci(v2) + ' cm³ at constant temperature. What is the new pressure?', 'P₂ = P₁ V₁ / V₂', [mapLine(P1 + ' atm', 'P₁'), mapLine(V1 + ' cm³', 'V₁'), mapLine(fmtSci(v2) + ' cm³', 'V₂')], P1 + ' × ' + V1 + ' / ' + fmtSci(v2), P1 * V1 / v2, 'atm', 3, [P1 * v2 / V1, P1 + (V1 - v2) / 10]);
  });
  /* P11 convex lens: 1/F = 1/U + 1/V; P = 100 / F(cm) */
  reg('prLens', 'Focal length and power of a convex lens', '1/F = 1/U + 1/V · P = 100 / F (F in cm)', ['F', 'P'], () => {
    const f = pick([10, 12, 15, 20, 25]), u = f * pick([1.5, 2, 2.5, 3, 4, 5]), v = 1 / (1 / f - 1 / u);
    if (Math.abs(v * 10 - Math.round(v * 10)) > 1e-6) return F.QUESTION_GENERATORS.prLens();
    if (randInt(0, 1) === 0) return done('prLens', 0, 'On the optical bench a sharp image forms with U = ' + u + ' cm and V = ' + fmtSci(v) + ' cm. What is the focal length?', '1/F = 1/U + 1/V', [mapLine(u + ' cm', 'U'), mapLine(fmtSci(v) + ' cm', 'V')], '1 / (1/' + u + ' + 1/' + fmtSci(v) + ')', f, 'cm', 3, [u + v, Math.abs(u - v) || 2 * f, (u + v) / 2]);
    return done('prLens', 1, 'A convex lens has a focal length of ' + f + ' cm. What is its power?', 'P = 100 / F (F in cm)', [mapLine(f + ' cm', 'F')], '100 / ' + f, 100 / f, 'D', 3, [f / 100, 1 / f, 10 / f]);
  });
  /* P12 force table: F = m g; F_R = √(F₁² + F₂² + 2 F₁ F₂ cos θ) */
  reg('prForceTable', 'Resultant on the force table', 'F = m g · F_R = √(F₁² + F₂² + 2 F₁ F₂ cos θ)', ['F = mg', 'F_R'], () => {
    const m1 = pick([0.1, 0.15, 0.2, 0.25]), m2 = pick([0.1, 0.2, 0.3]), th = pick([30, 45, 60, 90, 120]);
    const F1 = m1 * 9.8, F2 = m2 * 9.8, FR = Math.sqrt(F1 * F1 + F2 * F2 + 2 * F1 * F2 * Math.cos(th * D2R));
    if (randInt(0, 1) === 0) return done('prForceTable', 0, 'A hanger carries a total mass of ' + m1 + ' kg. What force does its string apply? (g = 9.8 m/s²)', 'F = m g', [mapLine(m1 + ' kg', 'm'), mapLine('9.8 m/s²', 'g')], m1 + ' × 9.8', F1, 'N', 3, [m1 / 9.8, m1 * 1000 * 9.8, m1 * 9.8 * 2]);
    return done('prForceTable', 1, 'Forces F₁ = ' + fmtSci(F1) + ' N and F₂ = ' + fmtSci(F2) + ' N act at θ = ' + th + '° to each other. What is the resultant?', 'F_R = √(F₁² + F₂² + 2 F₁ F₂ cos θ)', [mapLine(fmtSci(F1) + ' N', 'F₁'), mapLine(fmtSci(F2) + ' N', 'F₂'), mapLine(th + '°', 'θ')], '√(' + fmtSci(F1) + '² + ' + fmtSci(F2) + '² + 2 × ' + fmtSci(F1) + ' × ' + fmtSci(F2) + ' × cos ' + th + '°)', FR, 'N', 3, [F1 + F2, Math.abs(F1 - F2) || F1 / 2, Math.sqrt(F1 * F1 + F2 * F2)]);
  });
})();

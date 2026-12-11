# Chapter 2 — Fluids at Rest

---

## 1. Overview & learning map

### What this chapter covers

Foundational **hydrostatics**: fluids that are not flowing. Density describes how much mass sits in a volume; pressure rises with depth; atmosphere sets a baseline; manometers and barometers measure pressure with liquid columns; Pascal explains hydraulic machines; Archimedes explains floating and apparent weight.

### Topics map

<div class="md-html"><table><thead><tr><th>Topic</th><th>Core idea</th></tr></thead><tbody><tr><td>Fluids</td><td>Flow; continuously deform under shear</td></tr><tr><td>Density ρ</td><td>m / V</td></tr><tr><td>Specific gravity</td><td>ρ / ρ<sub>water</sub>, no units</td></tr><tr><td>Pressure</td><td>F/A; at depth P = ρgh</td></tr><tr><td>Atmospheric pressure</td><td>≈ 1.013 × 10⁵ Pa</td></tr><tr><td>Barometer</td><td>Torricelli; 76 cm Hg</td></tr><tr><td>Manometer</td><td>U-tube; P<sub>abs</sub> = P<sub>atm</sub> + ρgΔh</td></tr><tr><td>Absolute vs gauge</td><td>P<sub>abs</sub> = P<sub>atm</sub> + P<sub>gauge</sub></td></tr><tr><td>Pascal</td><td>Confined fluid transmits ΔP equally</td></tr><tr><td>Buoyancy</td><td>F<sub>B</sub> = weight of fluid displaced</td></tr></tbody></table></div>

**Study tip:** Formulas are simple — connect each one to the **picture**: a column of fluid, a U-tube, pistons or a submerged object.

---

## 2. Fluids

- Liquids and gases are called **fluids** because they **flow** from higher to lower pressure.
- A fluid is a substance that **continuously deforms under shear stress**. Solids, unlike fluids, can resist static shear.

**Medical fluids:** the liquids blood, lymph and plasma; the gases O₂, CO₂ and air in the respiratory system.

---

## 3. Density & specific gravity

### Density

```
ρ = m / V
SI unit: kg/m³
Lab unit: g/cm³
Conversion: (g/cm³) × 1000 = kg/m³
Example: 1 g/cm³ = 1000 kg/m³   ← water
```

```example
Given m = 2.7 kg, V = 1 × 10⁻³ m³
ρ = 2.7 / (1 × 10⁻³) = 2700 kg/m³
```

**How density is made:** m is mass, how much matter; V is volume, how much space. Density is mass divided by volume — how tightly matter is packed. Same mass in a smaller volume means higher density.

### Specific gravity

<div class="fx-box"><div class="fx-row"><span class="fx-formula" data-fx="Specific gravity = ρ_{substance} / ρ_{water}">Specific gravity <span class="fx-op">=</span> <span class="fx-frac"><span class="fx-num">ρ<sub>substance</sub></span><span class="fx-den">ρ<sub>water</sub></span></span></span></div></div>

<div class="fx-example"><span class="fx-example-head">Example</span><span class="fx-ex-line">Given ρ<sub>substance</sub> = 2700 kg/m³, ρ<sub>water</sub> = 1000 kg/m³</span><span class="fx-ex-line">SG = 2700 / 1000 = 2.7, no units</span></div>

**How specific gravity is made:** divide the substance’s density by water’s density. Both have the same units, so they cancel — SG is a pure number. Water: ρ = 1000 kg/m³ = 1 g/cm³ → SG = 1 by definition. SG = 2 means “twice as dense as water.”

### Worked examples

**Density of a wooden block**  
Dimensions 2.50 cm × 4.00 cm × 6.00 cm; mass 30.0 g.  
V = 60.0 cm³ → ρ = 30/60 = 0.500 g/cm³ = 500 kg/m³.

**Mass from density**  
Plastic 5 cm × 4 cm × 8 cm; ρ = 0.30 g/cm³.  
V = 160 cm³ → m = ρV = 48.0 g.

**Metal block**  
3 × 4 × 5 cm; m = 300 g → V = 60 cm³ → ρ = 5.0 g/cm³ = 5000 kg/m³ → SG = 5.0.

---

## 4. Pressure — definition & behaviour in a static fluid

### Definition

```
P = Force / Area
SI unit: pascal (Pa) = N/m²
```

```example
Given F = 600 N on A = 0.03 m²
P = 600 / 0.03 = 2 × 10⁴ Pa
```

**How pressure is made:** Force is the push, in newtons; Area is the surface that push spreads over (m²). Pressure = force ÷ area — same force on a smaller patch means higher pressure.

### Direction & depth behaviour

- At a given depth in a **static** fluid, pressure acts **equally in all directions**. If it did not, the fluid would flow.
- Force of the fluid on a submerged surface is **perpendicular** to that surface.
- Pressure **increases with depth**.

### Pressure at depth h

Pressure at depth h below the free surface is due to the weight of the liquid above:

```
P = F/A = (mg)/A = (ρ V g)/A = ρ g h
ΔP = ρ g Δh
```

```example
Given water ρ = 1000 kg/m³, h = 2 m, g = 9.8 m/s²
P = 1000 × 9.8 × 2 = 19 600 Pa
```

**How P = ρgh is assembled, step by step:**
1. Pressure is force over area: P = F/A.
2. The force at depth is the weight of the liquid column above: F = mg.
3. Mass of that column is density × volume: m = ρV, so F = ρVg.
4. For a vertical column, V = A × h, so F/A = ρ(Ah)g / A = ρgh.
5. Symbols: ρ = fluid density, g = gravity, h = depth below the free surface.

**How ΔP = ρgΔh is made:** this is a separate variant. When depth changes by Δh, not necessarily from the free surface, the *pressure difference* between two levels is ρg times that height difference. Same building blocks, but Δh replaces h when you compare two depths.

Here P often means the **gauge** contribution from the liquid column; see absolute vs gauge below.

### Gauge pressure at depth

<div class="fx-box"><div class="fx-row"><span class="fx-formula" data-fx="P_{G} = ρ g h"><i>P</i><sub><i>G</i></sub> <span class="fx-op">=</span> ρ <i>g</i> <i>h</i></span></div></div>

<div class="md-html"><p><strong>How gauge pressure at depth is made:</strong> this is the same ρgh product, but named P<sub>G</sub> to stress that it is the <em>extra</em> pressure from the liquid column alone — relative to the atmosphere at the free surface, not including atmospheric pressure. ρ, g, and h mean the same as above.</p></div>

### Worked examples

**Force from room pressure**  
P = 1.05 × 10⁵ Pa on a table 1.5 m × 2 m → A = 3 m² → F = PA = 3.15 × 10⁵ N.

**Diver depth from gauge**  
<div class="md-html"><p>P<sub>G</sub> = 1.96 × 10⁵ Pa; fresh water ρ = 1000 kg/m³.  </p></div>
<div class="md-html"><p>h = P<sub>G</sub>/(ρg) = 1.96×10⁵/(1000×9.8) = 20.0 m.</p></div>

**Ocean at 800 m**  
<div class="md-html"><p>ρ = 1000 kg/m³; h = 800 m; P<sub>atm</sub> = 1.013 × 10⁵ Pa.  </p></div>
<div class="md-html"><p>P<sub>G</sub> = ρgh = 1000×9.8×800 = 7.84 × 10⁶ Pa.  </p></div>
<div class="md-html"><p>P<sub>abs</sub> = P<sub>atm</sub> + P<sub>G</sub> = 1.013×10⁵ + 7.84×10⁶ ≈ 7.94 × 10⁶ Pa.</p></div>

---

## 5. Atmospheric pressure

At sea level:

```
1 atm = 1.013 × 10⁵ N/m² = 1.013 × 10⁵ Pa
1 bar = 1.00 × 10⁵ N/m²
1 atm ≈ 760 torr = 760 mmHg ≈ 14.7 lb/in²
```

Standard atmospheric pressure is just over 1 bar.  
Atmosphere does not crush us because body fluids/cells maintain an **internal pressure** that balances it.

### Clinical conversion

Approximate: **1 mmHg ≈ 133.3 Pa**.  
Systolic 135 mmHg → ≈ 135 × 133.3 ≈ 1.80 × 10⁴ Pa.

Blood pressures in mmHg look "small" because mmHg is a large unit relative to the pascal; clinically we still report in mmHg, the sphygmomanometer scale.

---

## 6. Torricelli's barometer

- Torricelli's mercury **barometer** measures atmospheric pressure.
- Height of Hg column ≈ **76 cm** at 1 atm. The column is supported by the atmosphere acting on the open mercury reservoir.
- Pressure often quoted in **mmHg** or inches of Hg.
- **Sphygmomanometer** uses the same mercury-column idea to measure blood pressure.

### Why Mercury Is Used Instead of Water

Any liquid can work, but denser liquids need shorter columns.

<div class="fx-box"><div class="fx-row"><span class="fx-title">For water</span><span class="fx-formula" data-fx="h = P_{atm} / (ρ g) = (1.013×10⁵) / (1000 × 9.8) ≈ 10.33 m"><i>h</i> <span class="fx-op">=</span> <span class="fx-frac"><span class="fx-num"><i>P</i><sub>atm</sub></span><span class="fx-den">ρ <i>g</i></span></span> <span class="fx-op">=</span> <span class="fx-frac"><span class="fx-num">1.013×10⁵</span><span class="fx-den">(1000 × 9.8) ≈ 10.33 m</span></span></span></div></div>

**How this height is made:** rearrange P = ρgh to h = P/(ρg). Plug in atmospheric pressure, water’s density, and g — that is how tall a water column must be to match 1 atm. A water barometer would be > 10 m tall. Mercury is about 13.6 times denser than water, so it needs only ~0.76 m.

---

## 7. Open-tube manometer & absolute vs gauge

### Open-tube manometer

- **U-shaped** tube partly filled with liquid.
- Used to measure **gas pressure in a container**.
- One limb connected to the gas; the other open to atmosphere.
- Height difference Δh between levels relates the pressures.

### Equilibrium

At the same height in a continuous static fluid, pressures match. For the absolute pressure of the gas:

<div class="fx-box"><div class="fx-row"><span class="fx-formula" data-fx="P_{abs} = P_{atm} + ρ g Δh"><i>P</i><sub>abs</sub> <span class="fx-op">=</span> <i>P</i><sub>atm</sub> + ρ <i>g</i> Δ<i>h</i></span></div><div class="fx-row"><span class="fx-formula" data-fx="P_{gauge} = ρ g Δh"><i>P</i><sub>gauge</sub> <span class="fx-op">=</span> ρ <i>g</i> Δ<i>h</i></span></div><div class="fx-row"><span class="fx-formula" data-fx="P_{abs} = P_{atm} + P_{gauge}"><i>P</i><sub>abs</sub> <span class="fx-op">=</span> <i>P</i><sub>atm</sub> + <i>P</i><sub>gauge</sub></span></div></div>

<div class="fx-example"><span class="fx-example-head">Example</span><span class="fx-ex-line">Given P<sub>atm</sub> = 1.013 × 10⁵ Pa, water Δh = 0.5 m</span><span class="fx-ex-line">P<sub>gauge</sub> = 1000 × 9.8 × 0.5 = 4900 Pa</span><span class="fx-ex-line">P<sub>abs</sub> = 101 300 + 4900 = 106 200 Pa ≈ 1.06 × 10⁵ Pa</span></div>

**How each variant is made:** keep them separate.
<div class="md-html"><ul><li><strong>P<sub>gauge</sub> = ρ g Δh:</strong> the manometer’s height difference Δh tells you how much the gas pressure exceeds, or falls short of, the open-limb atmosphere. Multiply density × g × that height difference.</li><li><strong>P<sub>abs</sub> = P<sub>atm</sub> + ρ g Δh:</strong> absolute pressure of the gas is atmosphere plus that gauge contribution — you add the two because the open limb already sits at P<sub>atm</sub>, and the liquid column accounts for the rest.</li><li><strong>P<sub>abs</sub> = P<sub>atm</sub> + P<sub>gauge</sub>:</strong> same idea without writing ρgΔh — absolute always means “atmosphere plus whatever the gauge reads.”</li></ul></div>

<div class="md-html"><table><thead><tr><th>Term</th><th>Meaning</th></tr></thead><tbody><tr><td><strong>Gauge pressure</strong></td><td>Extra pressure from the fluid column / relative to atmosphere</td></tr><tr><td><strong>Absolute pressure</strong></td><td>Includes atmospheric pressure</td></tr><tr><td>If P<sub>gauge</sub> = 0</td><td>P<sub>abs</sub> = P<sub>atm</sub></td></tr></tbody></table></div>

### Worked examples

**Lake absolute pressure**  
<div class="md-html"><p>h = 20 m; ρ = 1000; g = 9.8; P<sub>atm</sub> = 1.013×10⁵ Pa.  </p></div>
<div class="md-html"><p>P<sub>G</sub> = 1.96×10⁵ Pa; P<sub>abs</sub> = 2.973×10⁵ Pa.</p></div>

**Seawater 250 m**  
<div class="md-html"><p>ρ = 1025 kg/m³ → P<sub>G</sub> ≈ 2.51×10⁶ Pa; P<sub>abs</sub> ≈ 2.61×10⁶ Pa.</p></div>

---

## 8. Pascal's principle

### Statement

If an external pressure is applied to a **confined** fluid, the pressure at **every point** in the fluid increases by that amount.

<div class="fx-box"><div class="fx-row"><span class="fx-formula" data-fx="P_{in} = P_{out}"><i>P</i><sub>in</sub> <span class="fx-op">=</span> <i>P</i><sub>out</sub></span></div><div class="fx-row"><span class="fx-formula" data-fx="Fᵢₙ / Aᵢₙ = Fₒᵤₜ / Aₒᵤₜ"><span class="fx-frac"><span class="fx-num"><i>F</i>ᵢₙ</span><span class="fx-den"><i>A</i>ᵢₙ</span></span> <span class="fx-op">=</span> <span class="fx-frac"><span class="fx-num"><i>F</i>ₒᵤₜ</span><span class="fx-den"><i>A</i>ₒᵤₜ</span></span></span></div></div>

```example
Given Fᵢₙ = 100 N, Aᵢₙ = 0.01 m², Aₒᵤₜ = 0.5 m²
Fₒᵤₜ = Fᵢₙ × Aₒᵤₜ / Aᵢₙ = 100 × 0.5 / 0.01 = 5000 N
```

**How each Pascal form is made:**
<div class="md-html"><ul><li><strong>P<sub>in</sub> = P<sub>out</sub>:</strong> a confined fluid transmits an applied pressure change equally, so pressure at the input piston equals pressure at the output piston.</li><li><strong>Fᵢₙ / Aᵢₙ = Fₒᵤₜ / Aₒᵤₜ:</strong> write each pressure as force ÷ area. Same P on both sides means the forces scale with their areas. Small force on a small piston → same pressure → large force on a large piston.</li></ul></div>

### Applications

- Hydraulic lifts  
- Dentist chair  
- Hydraulic brakes  
- Hydraulic presses  

### Dentist Chair Example

Press small pedal piston → pressure transmits uniformly through the liquid → large piston raises the chair.

### Worked examples

**Hydraulic lift**  
Aₒᵤₜ = 0.20 m²; Aᵢₙ = 0.02 m²; lift 1800 N.  
Fᵢₙ = Fₒᵤₜ × (Aᵢₙ/Aₒᵤₜ) = 1800 × (0.02/0.20) = **180 N**.

**Another lift**  
Aₒᵤₜ = 0.40 m²; Aᵢₙ = 0.02 m²; load 2400 N → Fᵢₙ = 120 N, a 20× advantage.

**Press**  
Aᵢₙ = 0.025 m²; Aₒᵤₜ = 1.5 m²; Fᵢₙ = 200 N → Fₒᵤₜ = 12,000 N (60×).

---

## 9. Buoyancy & Archimedes' principle

### Why buoyancy exists

<div class="md-html"><p>A submerged object feels higher pressure on its <strong>bottom</strong> than on its <strong>top</strong>, because pressure increases with depth. Net force is <strong>upward</strong> — the <strong>buoyant force</strong> F<sub>B</sub>.</p></div>

### Archimedes' principle

<div class="fx-box"><div class="fx-row"><span class="fx-formula" data-fx="F_{B} = weight of the fluid displaced by the object"><i>F</i><sub><i>B</i></sub> <span class="fx-op">=</span> weight of the fluid displaced by the object</span><span class="fx-legend"><span class="fx-chip"><span class="fx-chip-sym"><i>F</i><sub><i>B</i></sub></span> m<sub>fluid</sub> g = ρ<sub>fluid</sub> × V<sub>displaced</sub> × g</span></span></div></div>

<div class="fx-example"><span class="fx-example-head">Example</span><span class="fx-ex-line">Given V<sub>displaced</sub> = 2 × 10⁻³ m³ of water, ρ<sub>fluid</sub> = 1000 kg/m³</span><span class="fx-ex-line">F<sub>B</sub> = 1000 × 2 × 10⁻³ × 9.8 = 19.6 N</span></div>

**How buoyancy is assembled:**
<div class="md-html"><ul><li>Words first: buoyant force equals the <strong>weight of the fluid displaced</strong>, not the weight of the object.</li><li>Weight is mass × g, so F<sub>B</sub> = m<sub>fluid</sub> g.</li><li>Mass of displaced fluid is density × displaced volume: m<sub>fluid</sub> = ρ<sub>fluid</sub> × V<sub>displaced</sub>.</li><li>Combine: F<sub>B</sub> = ρ<sub>fluid</sub> × V<sub>displaced</sub> × g.</li></ul></div>

### Apparent weight

<div class="fx-box"><div class="fx-row"><span class="fx-formula" data-fx="Apparent weight = Actual weight − F_{B}">Apparent weight <span class="fx-op">=</span> Actual weight − <i>F</i><sub><i>B</i></sub></span></div></div>

<div class="fx-example"><span class="fx-example-head">Example</span><span class="fx-ex-line">Given actual weight 50 N, F<sub>B</sub> = 19.6 N</span><span class="fx-ex-line">Apparent weight = 50 − 19.6 = 30.4 N</span></div>

<div class="md-html"><p><strong>How apparent weight is made:</strong> actual weight pulls down; buoyant force pushes up. What a scale or your hand feels underwater is the difference: W − F<sub>B</sub>. Subtracting F<sub>B</sub> from weight is why submerged objects feel lighter.</p></div>

<div class="md-html"><ul><li>If F<sub>B</sub> &gt; weight → object rises or floats, displacing fluid until equilibrium.  </li><li>If F<sub>B</sub> &lt; weight → object sinks, but still feels lighter by F<sub>B</sub>.  </li><li>If equal → neutrally buoyant.</li></ul></div>

### Worked example

Fully submerged box V = 0.40 m³ in fresh water ρ = 1000 kg/m³.  
<div class="md-html"><p>F<sub>B</sub> = ρVg = 1000 × 0.40 × 9.8 = <strong>3920 N</strong>.</p></div>

### Absolute pressure on a swimmer

<div class="md-html"><p>10 m below fresh water surface; P<sub>atm</sub> = 1.013×10⁵ Pa.  </p></div>
<div class="md-html"><p>P<sub>G</sub> = ρgh = 1000×9.8×10 = 9.80×10⁴ Pa.  </p></div>
<div class="md-html"><p>P<sub>abs</sub> = P<sub>atm</sub> + P<sub>G</sub> ≈ 1.99×10⁵ Pa.</p></div>

---

## 10. Clinical / medical links

| Physics | Medicine |
|---------|----------|
| Pressure units mmHg | Sphygmomanometer / BP reporting |
| Gauge vs absolute | Clinical BP is gauge-like, measured relative to atmosphere |
| Pascal | Hydraulic systems in equipment such as chairs, lifts and brakes |
| Buoyancy | Immersion, body composition / underwater weighing concepts |
| Density of blood / tissues | Context for later flow and imaging physics |

---

## 11. Formula sheet — Chapter 2

<div class="fx-box"><div class="fx-row"><span class="fx-formula" data-fx="ρ = m / V">ρ <span class="fx-op">=</span> <span class="fx-frac"><span class="fx-num"><i>m</i></span><span class="fx-den">V</span></span></span><span class="fx-note">mass ÷ volume</span></div><div class="fx-row"><span class="fx-formula" data-fx="SG = ρ / ρ_{water}"><i>SG</i> <span class="fx-op">=</span> <span class="fx-frac"><span class="fx-num">ρ</span><span class="fx-den">ρ<sub>water</sub></span></span></span><span class="fx-note">density ÷ water’s density, a pure number</span></div><div class="fx-row"><span class="fx-formula" data-fx="P = F / A"><i>P</i> <span class="fx-op">=</span> <span class="fx-frac"><span class="fx-num"><i>F</i></span><span class="fx-den"><i>A</i></span></span></span><span class="fx-note">force ÷ area</span></div><div class="fx-row"><span class="fx-formula" data-fx="P_{G} at depth h = ρ g h"><i>P</i><sub><i>G</i></sub> at depth <i>h</i> <span class="fx-op">=</span> ρ <i>g</i> <i>h</i></span><span class="fx-note">liquid-column gauge only</span></div><div class="fx-row"><span class="fx-formula" data-fx="ΔP = ρ g Δh">Δ<i>P</i> <span class="fx-op">=</span> ρ <i>g</i> Δ<i>h</i></span><span class="fx-note">pressure difference for height change Δh</span></div><div class="fx-row"><span class="fx-formula" data-fx="1 atm = 1.013 × 10⁵ Pa = 760 mmHg ≈ 760 torr">1 atm <span class="fx-op">=</span> 1.013 × 10⁵ Pa <span class="fx-op">=</span> 760 mmHg ≈ 760 torr</span></div><div class="fx-row fx-text"><span class="fx-plain">≈ 1 mmHg ≈ 133.3 Pa</span></div><div class="fx-row"><span class="fx-formula" data-fx="P_{abs} = P_{atm} + P_{gauge}"><i>P</i><sub>abs</sub> <span class="fx-op">=</span> <i>P</i><sub>atm</sub> + <i>P</i><sub>gauge</sub></span><span class="fx-note">absolute = atmosphere + gauge</span></div><div class="fx-row"><span class="fx-title">Manometer</span><span class="fx-formula" data-fx="P_{abs} = P_{atm} + ρ g Δh"><i>P</i><sub>abs</sub> <span class="fx-op">=</span> <i>P</i><sub>atm</sub> + ρ <i>g</i> Δ<i>h</i></span><span class="fx-note">open U-tube form of the same idea</span></div><div class="fx-row"><span class="fx-title">Pascal</span><span class="fx-formula" data-fx="Fᵢₙ/Aᵢₙ = Fₒᵤₜ/Aₒᵤₜ"><i>F</i>ᵢₙ/<i>A</i>ᵢₙ <span class="fx-op">=</span> <i>F</i>ₒᵤₜ/<i>A</i>ₒᵤₜ</span><span class="fx-note">equal pressures → forces scale with area</span></div><div class="fx-row"><span class="fx-formula" data-fx="F_{B} = ρ_{fluid} V_{displaced} g"><i>F</i><sub><i>B</i></sub> <span class="fx-op">=</span> ρ<sub>fluid</sub> V<sub>displaced</sub> <i>g</i></span><span class="fx-note">weight of displaced fluid</span></div><div class="fx-row"><span class="fx-formula" data-fx="Apparent weight = W − F_{B}">Apparent weight <span class="fx-op">=</span> W − <i>F</i><sub><i>B</i></sub></span><span class="fx-note">true weight minus buoyancy</span></div><div class="fx-row fx-text"><span class="fx-plain">Water barometer height ≈ 10.33 m; Hg ≈ 0.76 m</span></div></div>

### Key Points to Remember
- Pressure increases with depth.  
- Gauge pressure does not include atmospheric pressure; absolute pressure does.  
- In a confined fluid, Pascal's principle multiplies force by the ratio of the piston areas.  
- The buoyant force equals the weight of the **displaced** fluid, not the weight of the object.  

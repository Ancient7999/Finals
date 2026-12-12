# Practical 5 · Viscosity (Stokes' Method)

## Aim
To determine the coefficient of viscosity of glycerin by Stokes' method.

## Key ideas
- Viscosity is a measure of a fluid's resistance to flow.
- Mark two distant points X and Y on the cylinder; the distance between them is D.
- Drop spheres of different radii and time each one from X to Y, so \( v = \dfrac{D}{t} \).
- Plot r² (x-axis) against v (y-axis); the slope is s.
- Unit of viscosity: **poise** in CGS (Pa·s in SI, 1 Pa·s = 10 poise).

## Formula
\[ \eta = \dfrac{2}{9}(\rho_s - \rho_L)\,g \times \dfrac{1}{s} \]
ρₛ = density of the sphere, ρₗ = density of the liquid, g = 980 cm/s².

## Solved observation (D = 35.5 cm)

| Ball | r (cm) | r² (cm²) | t (s) | v (cm/s) |
|---|---|---|---|---|
| 1 | 0.1 | 0.01 | 1.29 | 27.52 |
| 2 | 0.225 | 0.0501 | 0.94 | 37.77 |
| 3 | 0.325 | 0.106 | 0.67 | 53 |

## Calculation
\[ s = \dfrac{y_2 - y_1}{x_2 - x_1} = \dfrac{53 - 27.52}{0.106 - 0.01} = 265.417 \]
ρₛ = 7.86 g/cm³, ρₗ = 1.26 g/cm³
\[ \eta = \dfrac{2}{9}(7.86 - 1.26) \times 980 \times \dfrac{1}{265.417} = 5.415\ \text{poise} \]

<div class="optics-diagram" role="img" aria-label="Graph of terminal velocity against radius squared">
<svg viewBox="0 0 580 380" xmlns="http://www.w3.org/2000/svg" width="100%" style="height:auto;display:block;max-width:660px;margin:0.4rem auto">
<line x1="70.0" y1="22.0" x2="70.0" y2="322.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="70.0" y="340.0" text-anchor="middle" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">0</text>
<line x1="151.0" y1="22.0" x2="151.0" y2="322.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="151.0" y="340.0" text-anchor="middle" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">0.02</text>
<line x1="232.0" y1="22.0" x2="232.0" y2="322.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="232.0" y="340.0" text-anchor="middle" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">0.04</text>
<line x1="313.0" y1="22.0" x2="313.0" y2="322.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="313.0" y="340.0" text-anchor="middle" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">0.06</text>
<line x1="394.0" y1="22.0" x2="394.0" y2="322.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="394.0" y="340.0" text-anchor="middle" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">0.08</text>
<line x1="475.0" y1="22.0" x2="475.0" y2="322.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="475.0" y="340.0" text-anchor="middle" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">0.1</text>
<line x1="556.0" y1="22.0" x2="556.0" y2="322.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="556.0" y="340.0" text-anchor="middle" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">0.12</text>
<line x1="70.0" y1="322.0" x2="556.0" y2="322.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="62.0" y="326.0" text-anchor="end" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">0</text>
<line x1="70.0" y1="272.0" x2="556.0" y2="272.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="62.0" y="276.0" text-anchor="end" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">10</text>
<line x1="70.0" y1="222.0" x2="556.0" y2="222.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="62.0" y="226.0" text-anchor="end" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">20</text>
<line x1="70.0" y1="172.0" x2="556.0" y2="172.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="62.0" y="176.0" text-anchor="end" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">30</text>
<line x1="70.0" y1="122.0" x2="556.0" y2="122.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="62.0" y="126.0" text-anchor="end" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">40</text>
<line x1="70.0" y1="72.0" x2="556.0" y2="72.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="62.0" y="76.0" text-anchor="end" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">50</text>
<line x1="70.0" y1="22.0" x2="556.0" y2="22.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="62.0" y="26.0" text-anchor="end" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">60</text>
<line x1="70.0" y1="322.0" x2="562.0" y2="322.0" stroke="var(--col-text-main)" stroke-width="1.6"/>
<polygon points="564.0,322.0 556.6,325.1 556.6,318.9" fill="var(--col-text-main)"/>
<line x1="70.0" y1="322.0" x2="70.0" y2="16.0" stroke="var(--col-text-main)" stroke-width="1.6"/>
<polygon points="70.0,14.0 73.1,21.4 66.9,21.4" fill="var(--col-text-main)"/>
<text x="313.0" y="368.0" text-anchor="middle" font-family="Outfit,sans-serif" font-size="13" font-weight="600" style="fill:var(--col-text-main)">r² (cm²)</text>
<text x="18.0" y="172.0" text-anchor="middle" font-family="Outfit,sans-serif" font-size="13" font-weight="600" style="fill:var(--col-text-main)" transform="rotate(-90 18 172.0)">Velocity v (cm/s)</text>
<line x1="70.0" y1="197.7" x2="547.9" y2="41.1" stroke="var(--accent-0)" stroke-width="2.2"/>
<circle cx="110.5" cy="184.4" r="5" fill="var(--accent-1)" stroke="var(--col-bg-card, #0b1020)" stroke-width="1.5"/>
<circle cx="272.9" cy="133.1" r="5" fill="var(--accent-1)" stroke="var(--col-bg-card, #0b1020)" stroke-width="1.5"/>
<circle cx="499.3" cy="57.0" r="5" fill="var(--accent-1)" stroke="var(--col-bg-card, #0b1020)" stroke-width="1.5"/>
<line x1="110.5" y1="184.4" x2="499.3" y2="184.4" stroke="var(--accent-2)" stroke-width="1.6" stroke-dasharray="5 4"/>
<line x1="499.3" y1="184.4" x2="499.3" y2="57.0" stroke="var(--accent-2)" stroke-width="1.6" stroke-dasharray="5 4"/>
<text x="304.9" y="200.4" text-anchor="middle" font-family="Space Mono,monospace" font-size="11" style="fill:var(--accent-2)">Δr² = 0.096 cm²</text>
<text x="507.3" y="124.7" text-anchor="start" font-family="Space Mono,monospace" font-size="11" style="fill:var(--accent-2)">Δv = 25.48 cm/s</text>
<rect x="84.0" y="26.0" width="240" height="72" rx="8" fill="rgba(var(--accent-4-rgb),0.1)" stroke="var(--accent-4)" stroke-width="1.2"/>
<text x="96.0" y="48.0" text-anchor="start" font-family="Outfit,sans-serif" font-size="12.5" font-weight="600" style="fill:var(--accent-4)">slope s = 265.417</text>
<text x="96.0" y="68.0" text-anchor="start" font-family="Outfit,sans-serif" font-size="12.5" style="fill:var(--col-text-main)">into Stokes’ formula:</text>
<text x="96.0" y="88.0" text-anchor="start" font-family="Outfit,sans-serif" font-size="12.5" style="fill:var(--col-text-main)">η = 5.415 poise</text>
</svg>
</div>

*Velocity v against r²: the bigger spheres fall faster, along a straight line. The slope s goes into Stokes' formula for η.*

## Result
Coefficient of viscosity of the given liquid = **5.415 poise**.

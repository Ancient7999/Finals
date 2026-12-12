# Practical 9 · Ohm's Law

## Aim
To verify Ohm's law and find the resistance of a resistor.

## Ohm's law
At constant temperature, the current through a conductor is directly proportional to the voltage across it.
\[ V = IR \qquad R = \dfrac{V}{I} \]

## Key ideas
- The **ammeter** is in series and reads the current I.
- The **voltmeter** is across the resistor and reads the voltage V.
- Plot V (x-axis) against I (y-axis); a straight line verifies Ohm's law.
\[ S = \dfrac{y_2 - y_1}{x_2 - x_1} \qquad R = \dfrac{1}{S} \]

## Solved observation

| Supply (V) | V (volt) | I (A) | R = V ÷ I (Ω) |
|---|---|---|---|
| 2 | 2.4 | 0.02 | 120 |
| 4 | 4.13 | 0.04 | 103.25 |
| 6 | 6.02 | 0.06 | 100.33 |
| 10 | 9.68 | 0.1 | 96.8 |

\[ R_E = \dfrac{120 + 103.25 + 100.33 + 96.8}{4} = \dfrac{420.38}{4} = 105.095\ \Omega \]

## Graphical calculation
\[ S = \dfrac{0.06 - 0.02}{6.02 - 2.4} = 0.01105 \qquad R_G = \dfrac{1}{0.01105} = 90.5\ \Omega \]

<div class="optics-diagram" role="img" aria-label="Graph of current against voltage for the resistor">
<svg viewBox="0 0 580 380" xmlns="http://www.w3.org/2000/svg" width="100%" style="height:auto;display:block;max-width:660px;margin:0.4rem auto">
<line x1="70.0" y1="22.0" x2="70.0" y2="322.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="70.0" y="340.0" text-anchor="middle" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">0</text>
<line x1="167.2" y1="22.0" x2="167.2" y2="322.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="167.2" y="340.0" text-anchor="middle" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">2</text>
<line x1="264.4" y1="22.0" x2="264.4" y2="322.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="264.4" y="340.0" text-anchor="middle" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">4</text>
<line x1="361.6" y1="22.0" x2="361.6" y2="322.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="361.6" y="340.0" text-anchor="middle" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">6</text>
<line x1="458.8" y1="22.0" x2="458.8" y2="322.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="458.8" y="340.0" text-anchor="middle" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">8</text>
<line x1="556.0" y1="22.0" x2="556.0" y2="322.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="556.0" y="340.0" text-anchor="middle" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">10</text>
<line x1="70.0" y1="322.0" x2="556.0" y2="322.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="62.0" y="326.0" text-anchor="end" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">0</text>
<line x1="70.0" y1="272.0" x2="556.0" y2="272.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="62.0" y="276.0" text-anchor="end" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">0.02</text>
<line x1="70.0" y1="222.0" x2="556.0" y2="222.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="62.0" y="226.0" text-anchor="end" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">0.04</text>
<line x1="70.0" y1="172.0" x2="556.0" y2="172.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="62.0" y="176.0" text-anchor="end" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">0.06</text>
<line x1="70.0" y1="122.0" x2="556.0" y2="122.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="62.0" y="126.0" text-anchor="end" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">0.08</text>
<line x1="70.0" y1="72.0" x2="556.0" y2="72.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="62.0" y="76.0" text-anchor="end" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">0.1</text>
<line x1="70.0" y1="22.0" x2="556.0" y2="22.0" stroke="var(--col-text-muted)" stroke-width="1" stroke-opacity="0.22"/>
<text x="62.0" y="26.0" text-anchor="end" font-family="Space Mono,monospace" font-size="11" style="fill:var(--col-text-muted)">0.12</text>
<line x1="70.0" y1="322.0" x2="562.0" y2="322.0" stroke="var(--col-text-main)" stroke-width="1.6"/>
<polygon points="564.0,322.0 556.6,325.1 556.6,318.9" fill="var(--col-text-main)"/>
<line x1="70.0" y1="322.0" x2="70.0" y2="16.0" stroke="var(--col-text-main)" stroke-width="1.6"/>
<polygon points="70.0,14.0 73.1,21.4 66.9,21.4" fill="var(--col-text-main)"/>
<text x="313.0" y="368.0" text-anchor="middle" font-family="Outfit,sans-serif" font-size="13" font-weight="600" style="fill:var(--col-text-main)">Voltage V (volt)</text>
<text x="18.0" y="172.0" text-anchor="middle" font-family="Outfit,sans-serif" font-size="13" font-weight="600" style="fill:var(--col-text-main)" transform="rotate(-90 18 172.0)">Current I (A)</text>
<line x1="118.6" y1="309.2" x2="556.0" y2="63.0" stroke="var(--accent-0)" stroke-width="2.2"/>
<circle cx="186.6" cy="272.0" r="5" fill="var(--accent-1)" stroke="var(--col-bg-card, #0b1020)" stroke-width="1.5"/>
<circle cx="270.7" cy="222.0" r="5" fill="var(--accent-1)" stroke="var(--col-bg-card, #0b1020)" stroke-width="1.5"/>
<circle cx="362.6" cy="172.0" r="5" fill="var(--accent-1)" stroke="var(--col-bg-card, #0b1020)" stroke-width="1.5"/>
<circle cx="540.4" cy="72.0" r="5" fill="var(--accent-1)" stroke="var(--col-bg-card, #0b1020)" stroke-width="1.5"/>
<line x1="186.6" y1="272.0" x2="362.6" y2="272.0" stroke="var(--accent-2)" stroke-width="1.6" stroke-dasharray="5 4"/>
<line x1="362.6" y1="272.0" x2="362.6" y2="172.0" stroke="var(--accent-2)" stroke-width="1.6" stroke-dasharray="5 4"/>
<text x="274.6" y="288.0" text-anchor="middle" font-family="Space Mono,monospace" font-size="11" style="fill:var(--accent-2)">ΔV = 3.62 V</text>
<text x="370.6" y="226.0" text-anchor="start" font-family="Space Mono,monospace" font-size="11" style="fill:var(--accent-2)">ΔI = 0.04 A</text>
<rect x="84.0" y="26.0" width="220" height="72" rx="8" fill="rgba(var(--accent-4-rgb),0.1)" stroke="var(--accent-4)" stroke-width="1.2"/>
<text x="96.0" y="48.0" text-anchor="start" font-family="Outfit,sans-serif" font-size="12.5" font-weight="600" style="fill:var(--accent-4)">S = ΔI ÷ ΔV = 0.01105</text>
<text x="96.0" y="68.0" text-anchor="start" font-family="Outfit,sans-serif" font-size="12.5" style="fill:var(--col-text-main)">R<tspan baseline-shift="sub" font-size="9">G</tspan> = 1 ÷ S = 90.5 Ω</text>
<text x="96.0" y="88.0" text-anchor="start" font-family="Outfit,sans-serif" font-size="12.5" style="fill:var(--col-text-main)">R<tspan baseline-shift="sub" font-size="9">E</tspan> = 105.095 Ω</text>
</svg>
</div>

*Current I against voltage V: a straight line, so Ohm's law is verified. The resistance is the reciprocal of the slope.*

## Result
- Theoretical resistance Rₜ = **100 Ω**
- Experimental resistance R<sub>E</sub> = **105.095 Ω**
- Graphical resistance R<sub>G</sub> = **90.5 Ω**

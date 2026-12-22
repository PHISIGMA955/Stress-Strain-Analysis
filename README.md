# EMT 5203: 2D stress and strain rosette analysis

Client-side HTML/CSS/JS. No build step, backend or personal data.

## Features

Stress transformation with live Mohr's circle (draggable A′) and rotated element; rectangular and delta rosettes; unit conversion; four preset inputs.

## Assumptions

Plane stress (σz = 0), homogeneous isotropic linear elastic material, small strains. Gauge transverse sensitivity and temperature effects are not corrected. τmax and γmax are **in-plane** values; if σ1 and σ2 have the same sign, the absolute maximum shear is out of plane.

## Sign conventions

- Tension +, compression −.
- τxy + acts on the +x face toward +y (and on the +y face toward +x).
- θ is CCW from +x, in degrees.
- Mohr's circle: σ right, τ **downward**. A = (σx, τxy), B = (σy, −τxy). CCW θ on the element is CCW 2θ on the circle.

## Equations

    σx' = (σx+σy)/2 + (σx−σy)/2·cos2θ + τxy·sin2θ
    σy' = (σx+σy)/2 − (σx−σy)/2·cos2θ − τxy·sin2θ
    τx'y' = −(σx−σy)/2·sin2θ + τxy·cos2θ
    R = √(((σx−σy)/2)² + τxy²),  σ1,2 = σavg ± R,  τmax = R
    θp1 = ½·atan2(τxy, (σx−σy)/2),  θp2 = θp1 ± 90°,  θs = θp1 − 45°
    εθ = εx·cos²θ + εy·sin²θ + γxy·sinθ·cosθ
    Rectangular: εx=εa, εy=εc, γxy=2εb−εa−εc
    Delta: εx=εa, εy=(2(εb+εc)−εa)/3, γxy=2(εb−εc)/√3
    ε1,2 = (εx+εy)/2 ± √(((εx−εy)/2)² + (γxy/2)²),  γmax = ε1−ε2
    σ1 = E(ε1+νε2)/(1−ν²),  σ2 = E(ε2+νε1)/(1−ν²)
    σx = E(εx+νεy)/(1−ν²),  σy = E(εy+νεx)/(1−ν²),  τxy = Gγxy,  G = E/(2(1+ν))

## Validation

Hand calculations round every step to 4 decimal places. The application keeps full precision and displays up to 4 decimal places, so the last digits can differ slightly. All differences are below 0.1 %. Strains are in με and stresses in MPa. To repeat a case, choose its entry in the side menu; `node tests/validate.js` runs all four.

### Case 1: plane stresses

Inputs: σx = 104, σy = −59, τxy = −42 MPa, θ = 27°.

1. σavg = (104 + (−59))/2 = 22.5
2. h = (σx − σy)/2 = (104 − (−59))/2 = 81.5
3. R = √(h² + τxy²) = √(6642.25 + 1764) = 91.6856
4. σ1 = 22.5 + 91.6856 = 114.1856; σ2 = 22.5 − 91.6856 = −69.1856; τmax = 91.6856
5. θp1 = ½ tan⁻¹((−42)/81.5) = ½ tan⁻¹(−0.5153) = ½ × (−27.2621) = −13.6311° (h > 0, so no quadrant correction)
6. cos 54° = 0.5878; sin 54° = 0.809
7. σx' = σavg + h cos 2θ + τxy sin 2θ = 22.5 + 47.9057 + (−33.978) = 36.4277
8. σy' = σavg − h cos 2θ − τxy sin 2θ = 22.5 − 47.9057 − (−33.978) = 8.5723
9. τx'y' = −h sin 2θ + τxy cos 2θ = −65.9335 + (−24.6876) = −90.6211

| Quantity    | Hand (expected) | Application (computed) | Difference (%) |
| ----------- | --------------- | ---------------------- | -------------- |
| σ1 (MPa)    | 114.1856        | 114.1856               | 0.0000         |
| σ2 (MPa)    | −69.1856        | −69.1856               | 0.0000         |
| τmax (MPa)  | 91.6856         | 91.6856                | 0.0000         |
| θp1 (°)     | −13.6311        | −13.6319               | 0.0057         |
| σx' (MPa)   | 36.4277         | 36.4258                | 0.0053         |
| σy' (MPa)   | 8.5723          | 8.5742                 | 0.0223         |
| τx'y' (MPa) | −90.6211        | −90.6219               | 0.0008         |

### Case 2: negative pure shear

Inputs: σx = 0, σy = 0, τxy = −72 MPa, θ = 18°.

1. σavg = (0 + 0)/2 = 0
2. h = (σx − σy)/2 = (0 − 0)/2 = 0
3. R = √(h² + τxy²) = √(0 + 5184) = 72
4. σ1 = 0 + 72 = 72; σ2 = 0 − 72 = −72; τmax = 72
5. h = 0 and τxy < 0, so 2θp1 = −90° and θp1 = −45°
6. cos 36° = 0.809; sin 36° = 0.5878
7. σx' = σavg + h cos 2θ + τxy sin 2θ = 0 + 0 + (−42.3216) = −42.3216
8. σy' = σavg − h cos 2θ − τxy sin 2θ = 0 − 0 − (−42.3216) = 42.3216
9. τx'y' = −h sin 2θ + τxy cos 2θ = −0 + (−58.248) = −58.248

| Quantity    | Hand (expected) | Application (computed) | Difference (%) |
| ----------- | --------------- | ---------------------- | -------------- |
| σ1 (MPa)    | 72              | 72                     | 0.0000         |
| σ2 (MPa)    | −72             | −72                    | 0.0000         |
| τmax (MPa)  | 72              | 72                     | 0.0000         |
| θp1 (°)     | −45             | −45                    | 0.0000         |
| σx' (MPa)   | −42.3216        | −42.3205               | 0.0025         |
| σy' (MPa)   | 42.3216         | 42.3205                | 0.0025         |
| τx'y' (MPa) | −58.248         | −58.2492               | 0.0021         |

### Case 3: rectangular rosette

Inputs: εa = 459, εb = −161, εc = 233 με, E = 119 GPa = 119000 MPa, ν = 0.29.

1. εx = εa = 459; εy = εc = 233
2. γxy = 2εb − εa − εc = 2(−161) − 459 − 233 = −1014
3. εavg = (εx + εy)/2 = 346; h = (εx − εy)/2 = 113; γxy/2 = −507
4. R = √(h² + (γxy/2)²) = √(12769 + 257049) = 519.4401
5. ε1 = 346 + 519.4401 = 865.4401; ε2 = 346 − 519.4401 = −173.4401
6. θp1 = ½ tan⁻¹((−507)/113) = ½ tan⁻¹(−4.4867) = ½ × (−77.4352) = −38.7176° (h > 0, so no quadrant correction)
7. 1 − ν² = 1 − 0.0841 = 0.9159; E/(1 − ν²) = 119000/0.9159 = 129926.8479 MPa
8. σ1 = 129926.8479 × (865.4401 + (−50.2976)) × 10⁻⁶ = 129926.8479 × 815.1425 × 10⁻⁶ = 105.9089 MPa
9. σ2 = 129926.8479 × ((−173.4401) + 250.9776) × 10⁻⁶ = 129926.8479 × 77.5375 × 10⁻⁶ = 10.0742 MPa
10. τmax = (σ1 − σ2)/2 = 47.9174 MPa

| Quantity   | Hand (expected) | Application (computed) | Difference (%) |
| ---------- | --------------- | ---------------------- | -------------- |
| γxy (με)   | −1014           | −1014                  | 0.0000         |
| ε1 (με)    | 865.4401        | 865.4401               | 0.0000         |
| ε2 (με)    | −173.4401       | −173.4401              | 0.0000         |
| θp1 (°)    | −38.7176        | −38.7177               | 0.0001         |
| σ1 (MPa)   | 105.9089        | 105.9089               | 0.0000         |
| σ2 (MPa)   | 10.0742         | 10.0742                | 0.0001         |
| τmax (MPa) | 47.9174         | 47.9173                | 0.0001         |

### Case 4: delta rosette

Inputs: εa = 522, εb = −161, εc = 122 με, E = 72 GPa = 72000 MPa, ν = 0.34.

1. εx = εa = 522; εy = (2((−161) + 122) − 522)/3 = −200
2. √3 = 1.7321; γxy = 2((−161) − 122)/1.7321 = −326.771
3. εavg = (εx + εy)/2 = 161; h = (εx − εy)/2 = 361; γxy/2 = −163.3855
4. R = √(h² + (γxy/2)²) = √(130321 + 26694.8216) = 396.2522
5. ε1 = 161 + 396.2522 = 557.2522; ε2 = 161 − 396.2522 = −235.2522
6. θp1 = ½ tan⁻¹((−163.3855)/361) = ½ tan⁻¹(−0.4526) = ½ × (−24.3515) = −12.1758° (h > 0, so no quadrant correction)
7. 1 − ν² = 1 − 0.1156 = 0.8844; E/(1 − ν²) = 72000/0.8844 = 81411.1262 MPa
8. σ1 = 81411.1262 × (557.2522 + (−79.9857)) × 10⁻⁶ = 81411.1262 × 477.2665 × 10⁻⁶ = 38.8548 MPa
9. σ2 = 81411.1262 × ((−235.2522) + 189.4657) × 10⁻⁶ = 81411.1262 × (−45.7865) × 10⁻⁶ = −3.7275 MPa
10. τmax = (σ1 − σ2)/2 = 21.2912 MPa

| Quantity   | Hand (expected) | Application (computed) | Difference (%) |
| ---------- | --------------- | ---------------------- | -------------- |
| γxy (με)   | −326.771        | −326.7803              | 0.0028         |
| ε1 (με)    | 557.2522        | 557.2541               | 0.0003         |
| ε2 (με)    | −235.2522       | −235.2541              | 0.0008         |
| θp1 (°)    | −12.1758        | −12.1759               | 0.0004         |
| σ1 (MPa)   | 38.8548         | 38.8549                | 0.0003         |
| σ2 (MPa)   | −3.7275         | −3.7276                | 0.0035         |
| τmax (MPa) | 21.2912         | 21.2913                | 0.0003         |

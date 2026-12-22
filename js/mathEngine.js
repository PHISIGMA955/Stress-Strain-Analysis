// Pure functions, no DOM. Angles in degrees, CCW positive from +x.
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
export const toPa = { MPa: 1e6, kPa: 1e3, Pa: 1, psi: 6894.757293 };
export const ANGLES = { rect: [0, 45, 90], delta: [0, 60, 120] };

// Stress transformation:
// sx' = avg + h cos2θ + τ sin2θ,  sy' = avg - h cos2θ - τ sin2θ,  τ' = -h sin2θ + τ cos2θ
export function transform(sx, sy, txy, theta) {
  const avg = (sx + sy) / 2, h = (sx - sy) / 2;
  const c = Math.cos(rad(2 * theta)), s = Math.sin(rad(2 * theta));
  return { sx: avg + h * c + txy * s, sy: avg - h * c - txy * s, txy: -h * s + txy * c };
}

// R = sqrt(h² + τ²), σ1,2 = avg ± R, tan2θp = τ / h (atan2 keeps the quadrant)
export function principal(sx, sy, txy) {
  const avg = (sx + sy) / 2, h = (sx - sy) / 2, R = Math.hypot(h, txy);
  const hydro = R <= 1e-9 * Math.max(1, Math.abs(avg)); // circle is a point
  const p1 = hydro ? null : deg(Math.atan2(txy, h)) / 2;
  return {
    avg, R: hydro ? 0 : R, s1: avg + R, s2: avg - R, tmax: hydro ? 0 : R, hydro,
    p1, p2: hydro ? null : (p1 > 0 ? p1 - 90 : p1 + 90),
    ts: hydro ? null : (p1 - 45 <= -90 ? p1 + 135 : p1 - 45) // plane where τx'y' = +R
  };
}

// General law: εθ = εx cos²θ + εy sin²θ + γxy sinθ cosθ
export function strainAt(ex, ey, g, theta) {
  const c = Math.cos(rad(theta)), s = Math.sin(rad(theta));
  return ex * c * c + ey * s * s + g * s * c;
}

// Strains in microstrain, E in MPa; stresses returned in MPa. Plane stress (σz = 0).
export function rosette(type, ea, eb, ec, E, nu) {
  if (![ea, eb, ec, E, nu].every(Number.isFinite)) throw new Error('Fill in every field with a number.');
  if (!(E > 0)) throw new Error('E must be greater than zero.');
  if (nu < 0 || nu >= 0.5) throw new Error('Poisson’s ratio must satisfy 0 ≤ ν < 0.5.');
  if (!ANGLES[type]) throw new Error('Unknown rosette type.');
  const ex = ea;
  const ey = type === 'rect' ? ec : (2 * (eb + ec) - ea) / 3;
  const gxy = type === 'rect' ? 2 * eb - ea - ec : 2 * (eb - ec) / Math.sqrt(3);
  // Cross-check: recover the three readings from εx, εy, γxy
  const residual = Math.max(...ANGLES[type].map((a, i) => Math.abs(strainAt(ex, ey, gxy, a) - [ea, eb, ec][i])));
  // Principal strains use tensor shear γ/2
  const p = principal(ex, ey, gxy / 2);
  const k = E / (1 - nu * nu) * 1e-6, G = E / (2 * (1 + nu)); // Hooke's law
  const s1 = k * (p.s1 + nu * p.s2), s2 = k * (p.s2 + nu * p.s1);
  return {
    ex, ey, gxy, e1: p.s1, e2: p.s2, p1: p.p1, p2: p.p2, gmax: p.s1 - p.s2, residual,
    s1, s2, sx: k * (ex + nu * ey), sy: k * (ey + nu * ex), txy: G * gxy * 1e-6, tmax: (s1 - s2) / 2
  };
}

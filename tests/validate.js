// Compares mathEngine with independent hand calculations (4 d.p. at each step, see README.md).
import { principal, transform, rosette } from '../js/mathEngine.js';
import { CASES } from '../js/presets.js';

// Hand values rounded to 4 decimal places at every step.
const HAND = [
  {"s1": 114.1856, "s2": -69.1856, "tmax": 91.6856, "p1": -13.6311, "sxr": 36.4277, "syr": 8.5723, "txyr": -90.6211},
  {"s1": 72.0, "s2": -72.0, "tmax": 72.0, "p1": -45.0, "sxr": -42.3216, "syr": 42.3216, "txyr": -58.248},
  {"gxy": -1014.0, "e1": 865.4401, "e2": -173.4401, "p1": -38.7176, "s1": 105.9089, "s2": 10.0742, "tmax": 47.9174},
  {"gxy": -326.771, "e1": 557.2522, "e2": -235.2522, "p1": -12.1758, "s1": 38.8548, "s2": -3.7275, "tmax": 21.2912}
];

let failed = 0;
CASES.forEach((c, n) => {
  const i = c.in;
  let got;
  if (c.kind === 'stress') {
    const t = transform(i.sx, i.sy, i.txy, i.theta);
    got = { ...principal(i.sx, i.sy, i.txy), sxr: t.sx, syr: t.sy, txyr: t.txy };
  } else got = rosette(c.kind, i.ea, i.eb, i.ec, i.E * 1000, i.nu);
  console.log(`\nCase ${n + 1}: ${c.name}`);
  for (const [key, exp] of Object.entries(HAND[n])) {
    const abs = Math.abs(got[key] - exp);
    const ok = exp === 0 ? abs < 1e-3 : abs / Math.abs(exp) < 1e-3; // within 0.1 %, allows for 4 d.p. hand rounding
    if (!ok) failed++;
    console.log(`  ${ok ? 'PASS' : 'FAIL'} ${key.padEnd(5)} hand ${exp.toFixed(4)}  app ${got[key].toFixed(4)}  abs ${abs.toExponential(1)}`);
  }
});
console.log(failed ? `\n${failed} FAILED` : '\nAll checks passed');
process.exitCode = failed ? 1 : 0;

import { line, text, defs, fmt } from './svg.js';
export function drawElement(svg, theta, t, unit) {
  const C = 230, h = 70, a = theta * Math.PI / 180;
  // local element coords (u along x′, v along y′) -> screen
  const P = (u, v) => [C + u * Math.cos(a) - v * Math.sin(a), C - u * Math.sin(a) - v * Math.cos(a)];
  const arrow = (p, q, cls) => line(...P(...p), ...P(...q), cls, true);
  const tol = 1e-9 * Math.max(1, Math.abs(t.sx), Math.abs(t.sy), Math.abs(t.txy)); // relative, for any unit
  const zero = v => Math.abs(v) <= tol;
  let out = defs() + line(C, C, 440, C, 'axis', true) + line(C, C, C, 20, 'axis', true) + text(448, C + 4, 'x') + text(C, 14, 'y');
  out += `<polygon points="${[[h, h], [-h, h], [-h, -h], [h, -h]].map(c => P(...c)).join(' ')}" class="block"/>`;
  out += line(C, C, ...P(h + 70, 0), 'ref') + text(...P(h + 82, 0), 'x′') + line(C, C, ...P(0, h + 70), 'ref') + text(...P(0, h + 82), 'y′');
  for (const n of [1, -1]) {
    for (const [val, f] of [[t.sx, (u) => [n * u, 0]], [t.sy, (u) => [0, n * u]]]) {
      if (zero(val)) continue; // tension points outward, compression inward
      const [from, to] = val > 0 ? [h + 4, h + 52] : [h + 52, h + 4];
      out += arrow(f(from), f(to), val > 0 ? 'tension' : 'comp');
    }
    if (!zero(t.txy)) {
      const d = Math.sign(t.txy) * n * 40;
      out += arrow([n * (h + 10), -d], [n * (h + 10), d], 'shear'); // x′ faces
      out += arrow([-d, n * (h + 10)], [d, n * (h + 10)], 'shear'); // y′ faces
    }
  }
  if (theta) out += `<path d="M${C + 36} ${C}A36 36 0 ${Math.abs(theta) > 180 ? 1 : 0} ${theta > 0 ? 0 : 1} ${C + 36 * Math.cos(a)} ${C - 36 * Math.sin(a)}" class="rot"/>`;
  out += text(C, 450, `θ = ${fmt(theta)}°   τx′y′ = ${fmt(t.txy)} ${unit}`) + text(C, 469, `σx′ = ${fmt(t.sx)}   σy′ = ${fmt(t.sy)} ${unit}`);
  svg.innerHTML = out;
}

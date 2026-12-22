import { line, text, dot, defs, fmt } from './svg.js';
// Axes: σ positive right, τ positive DOWN, so CCW θ on the element is CCW 2θ here.
export function drawMohr(svg, { sx, sy, txy, theta }, p, t, unit) {
  const lo = Math.min(0, p.s2), hi = Math.max(0, p.s1);
  const span = Math.max(hi - lo, 2 * p.R) || 1;
  const k = 300 / span, mid = (lo + hi) / 2;
  const X = s => 250 + (s - mid) * k, Y = v => 230 + v * k;
  const raw = span / 6, mag = 10 ** Math.floor(Math.log10(raw));
  const step = mag * [1, 2, 5, 10].find(m => m * mag >= raw);
  let out = defs();
  for (let i = -10; i <= 10; i++) {
    const s = (Math.round(mid / step) + i) * step, v = i * step;
    if (X(s) > 20 && X(s) < 480) out += line(X(s), 20, X(s), 440, 'grid') + text(X(s), 455, fmt(s), 'tick');
    if (Y(v) > 20 && Y(v) < 440) out += line(20, Y(v), 480, Y(v), 'grid') + text(22, Y(v) - 3, fmt(v), 'tick start');
  }
  out += line(20, Y(0), 480, Y(0), 'axis', true) + line(X(0), 20, X(0), 440, 'axis', true);
  out += text(455, Y(0) + 18, `σ (${unit})`) + text(X(0) + 40, 435, `τ↓ (${unit})`);
  const C = [X(p.avg), Y(0)], A = [X(sx), Y(txy)], A2 = [X(t.sx), Y(t.txy)];
  out += `<circle cx="${C[0]}" cy="${C[1]}" r="${p.R * k}" class="circle"/>`;
  out += line(...A, X(sy), Y(-txy), 'ref') + line(...A2, X(t.sy), Y(-t.txy), 'rot');
  const arc = (from, to, r, cls) => { // visual angles, CCW positive
    const d = ((to - from) % 360 + 360) % 360;
    const q = a => `${C[0] + r * Math.cos(a * Math.PI / 180)} ${C[1] - r * Math.sin(a * Math.PI / 180)}`;
    return `<path d="M${q(from)}A${r} ${r} 0 ${d > 180 ? 1 : 0} 0 ${q(to)}" class="${cls}"/>`;
  };
  if (!p.hydro) {
    const a0 = Math.atan2(-txy, (sx - sy) / 2) * 180 / Math.PI, two = ((2 * theta) % 360 + 360) % 360;
    if (two) out += arc(a0, a0 + two, 34, 'rot') + text(C[0], C[1] - 42, `2θ = ${fmt(two)}°`, 'halo');
    const tp = 2 * p.p1; // from line CA to the σ1 axis
    if (tp) out += arc(tp > 0 ? a0 : 0, tp > 0 ? 0 : a0, 22, 'ref') + text(C[0], C[1] + 36, `2θp = ${fmt(tp)}°`, 'halo');
  }
  const mark = (pt, label, cls, dy = -8) => dot(...pt, cls) + text(pt[0], pt[1] + dy, label, 'halo');
  out += mark(C, 'C', '', 18) + mark([X(p.s1), Y(0)], `σ1 ${fmt(p.s1)}`, '') + mark([X(p.s2), Y(0)], `σ2 ${fmt(p.s2)}`, '');
  out += mark([C[0], Y(p.R)], `+τmax ${fmt(p.R)}`, '', 18) + mark([C[0], Y(-p.R)], '−τmax', '');
  out += mark(A, 'A', 'refdot') + mark([X(sy), Y(-txy)], 'B', 'refdot') + mark([X(t.sy), Y(-t.txy)], 'B′', 'rotdot');
  out += dot(...A2, 'rotdot drag', 9) + text(A2[0], A2[1] - 14, 'A′', 'halo');
  svg.innerHTML = out;
  svg.mohr = { cx: C[0], cy: C[1], a0: Math.atan2(-txy, (sx - sy) / 2) };
}
// Drag A′ (mouse or touch) to set θ
export function enableDrag(svg, getTheta, setTheta) {
  let on = false;
  const move = e => {
    if (!on) return;
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const { cx, cy, a0 } = svg.mohr;
    let th = (Math.atan2(cy - q.y, q.x - cx) - a0) * 90 / Math.PI;
    th += 180 * Math.round((getTheta() - th) / 180);
    setTheta(Math.max(-180, Math.min(180, Math.round(th * 10) / 10)));
  };
  svg.addEventListener('pointerdown', e => {
    if (e.target.classList.contains('drag')) { on = true; svg.setPointerCapture(e.pointerId); }
  });
  svg.addEventListener('pointermove', move);
  for (const n of ['pointerup', 'pointercancel']) svg.addEventListener(n, () => on = false);
}

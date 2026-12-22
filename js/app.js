import { transform, principal, rosette, toPa, ANGLES } from './mathEngine.js';
import { drawMohr, enableDrag } from './mohrRenderer.js';
import { drawElement } from './elementRenderer.js';
import { drawRosette } from './rosetteRenderer.js';
import { CASES } from './presets.js';
import { htmlSub } from './subscript.js';
import { fmt } from './svg.js';

const $ = id => document.getElementById(id);
const keys = ['sx', 'sy', 'txy', 'theta'];
const num = id => $(id).value.trim() === '' ? NaN : Number($(id).value);
let unit = 'MPa', eUnit = 'GPa', last = null;
const rows = list => list.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('');

function setRanges() {
  const lim = 200e6 / toPa[unit];
  for (const k of keys.slice(0, 3)) Object.assign($(k + 'R'), { min: -lim, max: lim, step: lim / 2000 });
}
function updateStress() {
  const v = Object.fromEntries(keys.map(k => [k, num(k)]));
  const bad = !Object.values(v).every(Number.isFinite) || Math.abs(v.theta) > 180;
  $('sErr').textContent = bad ? 'Enter a number in every field, with θ from −180° to 180°. Results show the last valid input.' : '';
  if (bad) return;
  keys.forEach(k => $(k + 'R').value = v[k]);
  const p = principal(v.sx, v.sy, v.txy), t = transform(v.sx, v.sy, v.txy, v.theta);
  const u = x => `${fmt(x)} ${unit}`, ang = x => x === null ? 'indeterminate' : fmt(x) + '°';
  $('sOut').innerHTML = rows([['Average normal stress σavg', u(p.avg)], ['Mohr’s circle radius R', u(p.R)], ['Major principal stress σ1', u(p.s1)], ['Minor principal stress σ2', u(p.s2)],
    ['Principal directions θp1 / θp2', `${ang(p.p1)} / ${ang(p.p2)}`], ['Maximum in-plane shear τmax', u(p.tmax)], ['Max shear plane θs', ang(p.ts)],
    ['Selected plane: normal σx′', u(t.sx)], ['Perpendicular plane: normal σy′', u(t.sy)], ['Selected plane: shear τx′y′', u(t.txy)],
    ['Invariant: σx+σy | σ1+σ2 | σx′+σy′', `${fmt(v.sx + v.sy)} | ${fmt(p.s1 + p.s2)} | ${fmt(t.sx + t.sy)}`]]);
  htmlSub($('sOut'));
  $('hydro').hidden = !p.hydro;
  drawMohr($('mohr'), v, p, t, unit);
  drawElement($('element'), v.theta, t, unit);
}
function updateRosette() {
  const type = $('type').value;
  drawRosette($('rose'), ANGLES[type]);
  try {
    const nu = num('nu');
    const r = rosette(type, num('ea'), num('eb'), num('ec'), num('E') * (eUnit === 'GPa' ? 1000 : 1), nu);
    last = r;
    const me = x => `${fmt(x)} με`, s = x => `${fmt(x * 1e6 / toPa[unit])} ${unit}`, ang = x => x === null ? 'indeterminate' : fmt(x) + '°';
    $('rErr').textContent = nu > 0.45 ? 'Warning: ν above 0.45 is unusual for structural isotropic materials.' : '';
    $('rOut').innerHTML = rows([['εx', me(r.ex)], ['εy', me(r.ey)], ['γxy', me(r.gxy)], ['ε1', me(r.e1)], ['ε2', me(r.e2)],
      ['θp1 / θp2', `${ang(r.p1)} / ${ang(r.p2)}`], ['γmax', me(r.gmax)], ['σ1', s(r.s1)], ['σ2', s(r.s2)],
      ['σx', s(r.sx)], ['σy', s(r.sy)], ['τxy', s(r.txy)], ['τmax in-plane', s(r.tmax)], ['Gauge reading back-check error', r.residual.toExponential(1) + ' με']]);
  } catch (e) {
    last = null; $('rErr').textContent = e.message; $('rOut').innerHTML = '';
  }
  htmlSub($('rOut'));
  $('send').disabled = !last;
}
function show(tab) {
  document.querySelectorAll('main section').forEach(s => s.hidden = s.id !== tab);
  document.querySelectorAll('.presets').forEach(d => d.hidden = d.dataset.for !== tab);
  document.querySelectorAll('nav button[data-tab]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.tab === tab); b.setAttribute('aria-expanded', b.dataset.tab === tab); });
}
function setStress(v) { keys.forEach(k => $(k).value = v[k]); updateStress(); }
function load(c) {
  if (c.kind === 'stress') {
    unit = $('unit').value = 'MPa'; setRanges(); setStress(c.in); show('stress'); updateRosette();
  } else {
    $('type').value = c.kind; eUnit = $('eUnit').value = 'GPa';
    for (const [k, v] of Object.entries(c.in)) $(k).value = v;
    updateRosette(); show('strain');
  }
}

for (const k of keys) {
  $(k).addEventListener('input', updateStress);
  $(k + 'R').addEventListener('input', e => { $(k).value = Number(Number(e.target.value).toFixed(3)); updateStress(); });
}
$('unit').addEventListener('change', e => { // converts values, keeping the same physical state
  const f = toPa[unit] / toPa[e.target.value];
  unit = e.target.value; setRanges();
  keys.slice(0, 3).forEach(k => { if ($(k).value !== '') $(k).value = Number((num(k) * f).toPrecision(10)); });
  updateStress(); updateRosette();
});
$('eUnit').addEventListener('change', e => {
  if ($('E').value !== '') $('E').value = num('E') * (e.target.value === 'MPa' ? 1000 : 0.001);
  eUnit = e.target.value; updateRosette();
});
for (const id of ['type', 'ea', 'eb', 'ec', 'E', 'nu']) $(id).addEventListener('input', updateRosette);
$('send').addEventListener('click', () => {
  const f = 1e6 / toPa[unit];
  setStress({ sx: +(last.sx * f).toFixed(6), sy: +(last.sy * f).toFixed(6), txy: +(last.txy * f).toFixed(6), theta: 0 });
  show('stress');
});
document.querySelectorAll('nav button[data-tab]').forEach(b => b.addEventListener('click', () => {
  const menu = document.querySelector(`.presets[data-for="${b.dataset.tab}"]`);
  if (b.getAttribute('aria-pressed') !== 'true') return show(b.dataset.tab);
  menu.hidden = !menu.hidden; // second click closes or reopens the drop-down
  b.setAttribute('aria-expanded', !menu.hidden);
}));
CASES.forEach(c => {
  const b = document.createElement('button');
  b.textContent = c.name; b.addEventListener('click', () => load(c)); $(c.kind === 'stress' ? 'stressPresets' : 'strainPresets').append(b);
});
htmlSub(document.querySelector('main'));
// Drop-down entries for the theory tab: they scroll to a heading
function jump(label, target, sub) {
  const b = document.createElement('button');
  b.textContent = label;
  if (sub) b.className = 'sub';
  b.addEventListener('click', () => { show('theory'); target.scrollIntoView({ behavior: 'smooth' }); });
  $('theoryMenu').append(b);
}
jump('Theory', $('theory').querySelector('h2'));
$('theory').querySelectorAll('h3').forEach(h => jump(h.textContent, h, true));

// Highlight the chosen preset until a value is edited
const presetButtons = document.querySelectorAll('.presets button');
const mark = chosen => presetButtons.forEach(b => b.setAttribute('aria-pressed', b === chosen));
presetButtons.forEach(b => b.addEventListener('click', () => mark(b)));
document.querySelector('main').addEventListener('input', () => mark(null));
enableDrag($('mohr'), () => num('theta'), th => { $('theta').value = th; updateStress(); });
setRanges(); updateStress(); updateRosette(); show('stress');

// Title bar trail: tab, chosen preset, and the part of the page scrolled to
function trail() {
  const sec = document.querySelector('main section:not([hidden])');
  const edge = $('bar').offsetHeight + 60;
  let here = '';
  for (const el of sec.querySelectorAll('[data-title], figcaption, h2, h3')) {
    if (el.getBoundingClientRect().top <= edge) {
      here = el.dataset.title || el.textContent;
    }
  }
  const tab = document.querySelector(`nav button[data-tab="${sec.id}"]`).textContent;
  const preset = sec.id === 'theory' ? null : document.querySelector(`.presets[data-for="${sec.id}"] [aria-pressed=true]`);
  $('crumb').textContent = [tab, preset?.textContent, here].filter(Boolean).join(' › ');
}
// The side menu and headings sit just below the title bar, whatever its height
new ResizeObserver(() => document.documentElement.style.setProperty('--bar', $('bar').offsetHeight + 'px')).observe($('bar'));
window.addEventListener('scroll', trail, { passive: true });
document.addEventListener('click', trail);
trail();

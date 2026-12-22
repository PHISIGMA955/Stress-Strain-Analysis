import { line, text } from './svg.js';

// One foil gauge centred at (x, y); its sensitive axis is deg CCW from +x
function gauge(x, y, deg) {
  let g = `<g transform="translate(${x} ${y}) rotate(${-deg})"><rect x="-35" y="-20" width="70" height="40" class="gauge"/>`;
  for (const v of [-12, -6, 0, 6, 12]) g += line(-28, v, 19, v, 'foil');
  for (const v of [-12, 12]) g += line(21, v, 65, v, 'foil') + line(21, v - 4, 21, v + 4, 'foil'); // lead wires
  return g + '</g>';
}

// 45° rosette: a, b, c fan out from one origin
function rectangular() {
  let out = line(80, 220, 160, 220, 'foil') + line(260, 220, 320, 220, 'foil') + text(332, 225, 'x', 'label');
  out += line(80, 220, 136, 164, 'foil') + line(80, 220, 80, 140, 'foil');
  out += '<path d="M130 220A50 50 0 0 0 115.4 184.6" class="foil" marker-start="url(#ah)" marker-end="url(#ah)"/>';
  out += '<path d="M115.4 184.6A50 50 0 0 0 80 170" class="foil" marker-start="url(#ah)" marker-end="url(#ah)"/>';
  out += text(146, 200, '45°') + text(108, 160, '45°');
  out += gauge(195, 220, 0) + gauge(161, 139, 45) + gauge(80, 105, 90);
  out += text(195, 258, 'a', 'label') + text(196, 164, 'b', 'label') + text(116, 110, 'c', 'label');
  return out + text(300, 100, '45° strain rosette', 'caption');
}

// Delta rosette: gauges on the sides of an equilateral triangle (0°, 60°, 120°)
function delta() {
  let out = '<path d="M70 245H330L200 19.8Z" class="foil"/>';
  out += '<path d="M100 245A30 30 0 0 0 85 219" class="foil"/><path d="M300 245A30 30 0 0 1 315 219" class="foil"/>';
  out += gauge(200, 245, 0) + gauge(135, 132.4, 60) + gauge(265, 132.4, 120);
  out += text(200, 281, 'a', 'label') + text(91, 122, 'b', 'label') + text(309, 122, 'c', 'label');
  out += text(113, 229, '60°') + text(287, 229, '60°');
  return out + text(200, 302, 'Delta (60°) strain rosette', 'caption');
}

export function drawRosette(svg, angles) {
  svg.innerHTML = (angles[1] === 45 ? rectangular() : delta());
}

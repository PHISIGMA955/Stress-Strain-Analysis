import { svgSub } from './subscript.js';
export const line = (x1, y1, x2, y2, cls = '', arrow = false) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}" ${arrow ? 'marker-end="url(#ah)"' : ''}/>`;
export const text = (x, y, s, cls = '') => `<text x="${x}" y="${y}" class="${cls}">${svgSub(s)}</text>`;
export const dot = (x, y, cls = '', r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`;
export const defs = () => ''; // arrowhead is defined once in index.html
export const fmt = v => v === null ? 'undefined' : (Math.abs(v) < 5e-7 ? 0 : v).toLocaleString('en-US', { maximumFractionDigits: 4 });

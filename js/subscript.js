// Turns σx, ε1, τmax etc. into true subscripts
const RE = /([σετγθ])(x′y′|x′|y′|max|avg|xy|p1|p2|1,2|x|y|a|b|c|1|2|s|p|θ)/g;
export const svgSub = s => String(s).replace(RE, '$1<tspan dy="4" font-size="75%">$2</tspan><tspan dy="-4">\u200b</tspan>');
export function htmlSub(root) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [];
  while (walk.nextNode()) nodes.push(walk.currentNode);
  for (const n of nodes) {
    if (n.parentElement.closest('option, sub') || !n.data.match(RE)) continue;
    const safe = n.data.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    n.replaceWith(document.createRange().createContextualFragment(safe.replace(RE, '$1<sub>$2</sub>')));
  }
}

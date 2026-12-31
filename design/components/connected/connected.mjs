// The guides that this one is linked with most, right after the article. The list is the content. The lines are a picture of it.
// links: [{href, title, summary}], strongest first. Three, four or six of them, so the boxes always stand evenly round the node.
export function connected(links, {escape}) {
  const shown = links.slice(0, links.length >= 6 ? 6 : links.length >= 4 ? 4 : 3), rows = Math.ceil(shown.length / 2);
  if (links.length < 3) return '';
  const lone = shown.length % 2;
  // Two columns with the lines between them. A lone last box stands in the middle of its side.
  const place = i => ({left: i % 2 === 0, y: lone && i % 2 ? 50 : (Math.floor(i / 2) + .5) / rows * 100});
  const lines = shown.map((_, i) => { const {left, y} = place(i); return `<path data-to="${i}" pathLength="1" d="${route(left, y)}"/>`; }).join('');
  const ends = shown.map((_, i) => { const {left, y} = place(i); return `<path class="end" data-to="${i}" d="M${left ? 9 : 91} ${y}h0"/>`; }).join('');
  return `<nav class="connected" aria-labelledby="connected"><h2 id="connected">Connected guides</h2><div class="around rows-${rows}">
<svg class="lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">${lines}${ends}<path class="hub" d="M50 50h0"/></svg>
<ul>${shown.map(({href, title, summary}, i) => `<li class="${place(i).left ? 'left' : 'right'}${lone && i % 2 ? ' lone' : ''}"><a class="box" data-near data-to="${i}" href="${href}"><strong>${title}</strong>${summary ? `<span>${escape(summary)}</span>` : ''}</a></li>`).join('')}</ul></div></nav>`;
}
// From the node in the middle to a point just short of a box. This is the one place that says how a line looks between guides.
const route = (left, y) => `M50 50L${left ? 32 : 68} ${y}H${left ? 9 : 91}`;

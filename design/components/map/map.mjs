import {icon} from '../icon/icon.mjs';
// Every guide on one page, by group and section, with one plain line each. It draws what guideMap() in docs.mjs returns.
// route is the way for a newcomer, a few guides in order. Nothing is locked: it only says where to begin.
export function map(groups, {root, escape, route = []}) {
  const total = groups.reduce((sum, group) => sum + group.sections.reduce((n, section) => n + section.guides.length, 0), 0);
  const count = group => group.sections.reduce((n, section) => n + section.guides.length, 0);
  const way = route.length ? `<nav class="route" aria-labelledby="route"><p id="route">Your first game</p><ol>${route.map(guide =>
    `<li><a href="${root}docs/${guide.id}/"><i class="node"></i>${guide.title}</a><span>${escape(guide.summary)}</span></li>`).join('')}</ol></nav>` : '';
  return way + `<div class="narrow-down"><label>${icon('search')}<input type="search" placeholder="Narrow down ${total} guides" aria-label="Narrow down the guides" autocomplete="off" spellcheck="false"></label>
<nav aria-label="Groups">${groups.map(group => `<a href="#${group.id}">${group.name} <small>${count(group)}</small></a>`).join('')}</nav><p class="unseen" role="status"></p></div>` +
    groups.map(group => `<section class="group"><h2 id="${group.id}">${group.name}</h2><div class="map">${group.sections.map(section =>
      `<section>${section.name ? `<h3>${section.name}</h3>` : ''}<ul class="wire">${section.guides.map(guide =>
        `<li><a href="${root}docs/${guide.id}/"><i class="node"></i>${guide.title}</a>${guide.summary ? `<span>${escape(guide.summary)}</span>` : ''}</li>`).join('')}</ul></section>`).join('')}</div></section>`).join('') +
    `<p class="nothing" hidden>No guide has these words. Search looks inside the guides too.</p>`;
}

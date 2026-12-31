import {icon} from '../icon/icon.mjs';
// Something to open, shown by a real frame of it.
export const card = ([href, src, alt, name, line, kind], i = 0) =>
  `<a href="${href}" class="card box dark" data-near data-synapse${i ? '' : ' data-enter="top 18%"'}><img src="${src}" loading="lazy" class="inside" width="1280" height="720" alt="${alt}"><span class="about"><strong class="display">${name}</strong>${line} <em>${kind}</em></span><i class="sign" aria-hidden="true">${icon('play')}</i></a>`;
export const cards = rows => `<div class="cards">
${rows.map(card).join('\n')}
</div>`;

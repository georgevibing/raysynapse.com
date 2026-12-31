// The parts of a frame, as cells of one grid. rows are [name, line, address, picture, picture without it].
// Every picture is a real frame. Where there are two, the second is there first and the light brings the other.
const picture = (src, name) => `<img class="${name}" src="${src}" width="800" height="450" loading="lazy" alt="">`;
export const features = (rows, {enter = 'top 82%'} = {}) => `<div class="features box" data-synapse data-enter="${enter}"><dl>
${rows.map(([name, line, href, on, off]) => `<div class="feature" data-near><dt class="display">${on ? `<span class="sight">${off ? picture(off, 'off') : ''}${picture(on, 'on')}</span>` : ''}<a href="${href}">${name}</a></dt><dd>${line}</dd></div>`).join('\n')}
</dl></div>`;

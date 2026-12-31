import {logo} from '../icon/icon.mjs';
import {copy} from '../copy/copy.mjs';
// Radio buttons, so the choice works with the keyboard and without the script. One way alone is not a choice.
const tabs = (kind, group, rows) => `<div class="tabs ${kind}" style="--n:${rows.length}">${rows.map(([name, mark, body], i) =>
  (rows.length > 1 ? `<label><input type="radio" name="${group}" autocomplete="off"${i ? '' : ' checked'}>${logo(mark)}${name}</label>` : `<span class="only">${logo(mark)}${name}</span>`) +
  `<div class="tab">${body}</div>`).join('')}</div>`;
const command = (name, lines, guide, href) => `<div class="command box" data-near><pre tabindex="0" role="group" aria-label="Command${lines.length > 1 ? 's' : ''} for ${name}"><code>${lines.map(line => `<span class="ln">${line}</span>`).join('')}</code></pre>
${copy(`the ${name} command${lines.length > 1 ? 's' : ''}`)}</div>
<a class="more" href="${href}">${guide}</a>`;
// One box with the command to copy. installs is a list of [language, logo, ways], a way is [name, logo, commands, guide, address].
export const install = installs => `<div class="install" role="group" aria-label="Install RaySynapse">
${tabs('langs', 'language', installs.map(([language, mark, ways]) => [language, mark,
  tabs('ways', mark, ways.map(([name, sign, lines, guide, href]) => [name, sign, command(name, lines, guide, href)]))]))}
</div>`;

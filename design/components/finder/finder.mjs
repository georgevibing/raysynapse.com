import {icon} from '../icon/icon.mjs';
// Search over every guide and section. The script fills the list. Focus stays in the field and the arrows move the choice.
export const finder = root => `<dialog id="finder" aria-label="Search the guides" data-root="${root}">
<div class="ask">${icon('search')}<input role="combobox" type="text" inputmode="search" enterkeyhint="go" aria-expanded="false" aria-controls="found" aria-autocomplete="list" aria-label="Search the guides" placeholder="Search guides and sections" autocomplete="off" autocapitalize="off" spellcheck="false" autofocus><button class="circle" type="button" aria-label="Close search">${icon('close')}</button></div>
<div id="found" role="listbox" aria-label="Guides and sections"></div>
<div class="none" hidden><p></p><p>Try a shorter word, or open <a class="link" href="${root}docs/">all guides</a> or the <a class="link" href="${root}docs/api/">API reference</a>.</p></div>
<p class="keys" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> choose</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span></p>
<p class="unseen" role="status"></p></dialog>`;

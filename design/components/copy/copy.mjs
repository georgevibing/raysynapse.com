import {icon} from '../icon/icon.mjs';
// what is read aloud, such as "the npm command". The words change to Copied and say so to a screen reader.
export const copy = what => `<button class="copy" type="button" aria-label="Copy ${what}">${icon('copy')}${icon('check')}<span aria-live="polite">Copy</span></button>`;

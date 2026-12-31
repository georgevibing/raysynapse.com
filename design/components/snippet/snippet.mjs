import {copy} from '../copy/copy.mjs';
import {highlight, languages} from './highlight.mjs';
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const commands = new Set(['sh', 'bash', 'shell', 'powershell', 'ps1', 'bat', 'cmd']);
// info is what stands after the fence: a language and, if the guide gives one, a file name such as "cpp game.cpp".
export function snippet(text, info = '') {
  const [language = '', file = ''] = info.trim().split(/\s+/), lines = text.split('\n').length, name = languages[language] ?? '';
  const what = commands.has(language) ? (lines > 1 ? 'the commands' : 'the command') : file ? file : name && name !== 'Text' ? `the ${name} code` : 'the text';
  const code = `<pre class="fades"><code class="code${language ? ` language-${escape(language)}` : ''}">${highlight(text, language)}</code></pre>`;
  if (lines === 1 && !file) return `<div class="snippet one box">${code}${copy(what)}</div>`;
  return `<div class="snippet box"><div class="head"><span>${name || 'Text'}</span>${file ? `<span class="file">${escape(file)}</span>` : ''}${copy(escape(what))}</div>${code}</div>`;
}

// The same step for two systems, written as two blocks with nothing between them, becomes one block with a choice.
// This runs over the tokens of a guide, so the Markdown copy and the search keep both blocks as they were written.
const unix = new Set(['sh', 'bash', 'shell']), windows = new Set(['powershell', 'ps1', 'bat', 'cmd']);
const language = token => token?.type === 'code' ? (token.lang ?? '').trim().split(/\s+/)[0] : '';
export function pair(tokens) {
  for (let at = 0; at < tokens.length; at++) {
    const next = tokens[at + 1]?.type === 'space' ? at + 2 : at + 1, a = language(tokens[at]), b = language(tokens[next]);
    if (!(unix.has(a) && windows.has(b) || windows.has(a) && unix.has(b))) continue;
    const both = tokens.slice(at, next + 1).filter(token => token.type === 'code');
    tokens.splice(at, next + 1 - at, {type: 'code', raw: both.map(token => token.raw).join('\n\n'), text: '', twins: unix.has(a) ? both : both.reverse()});
  }
  return tokens;
}
// Radio buttons give the arrow keys and the name of the choice for free. Without the script both blocks stand below each other.
let count = 0;
export function twins([mac, pc]) {
  const name = `system-${++count}`, choice = (value, label, on) => `<label><input type="radio" name="${name}" value="${value}"${on ? ' checked' : ''}>${label}</label>`;
  return `<div class="twins"><fieldset><legend class="unseen">Commands for</legend>${choice('unix', 'macOS and Linux', true)}${choice('windows', 'Windows')}</fieldset>`
    + `<div class="unix">${snippet(mac.text, mac.lang)}</div><div class="windows">${snippet(pc.text, pc.lang)}</div></div>`;
}

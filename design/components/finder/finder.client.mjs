import {prepare, rank} from './rank.mjs';
const mac = /Mac|iPhone|iPad/.test(navigator.platform);
// What most readers come for, shown before a word is typed.
const first = ['start', 'starter', 'features', 'choose', 'api', 'examples', 'agents'];

// leave runs just before a result opens another page. rows stands in for the index of the site, for a story or a test.
export function finder({leave = () => {}, rows} = {}) {
  const dialog = document.querySelector('#finder'), opener = document.querySelector('#search');
  if (!dialog || !opener) return;
  const input = dialog.querySelector('input'), list = dialog.querySelector('#found'), none = dialog.querySelector('.none'), said = dialog.querySelector('[role=status]');
  const root = new URL(dialog.dataset.root, location.href), keys = opener.querySelector('kbd');
  if (keys) keys.textContent = mac ? '⌘K' : 'Ctrl K';
  opener.setAttribute('aria-keyshortcuts', mac ? 'Meta+K' : 'Control+K');
  let index, loading, options = [], at = -1, spoken;

  const make = (tag, properties = {}, ...children) => { const element = Object.assign(document.createElement(tag), properties); element.append(...children); return element; };
  const node = () => make('i', {className: 'node'});
  // Marks every place where a word of the search stands in a text.
  function marked(text, terms) {
    const low = text.toLowerCase(), parts = [], cuts = [];
    for (const term of terms) for (let from = low.indexOf(term); from >= 0; from = low.indexOf(term, from + term.length)) cuts.push([from, from + term.length]);
    cuts.sort((a, b) => a[0] - b[0]);
    let end = 0;
    for (const [from, to] of cuts) {
      if (to <= end) continue;
      const start = Math.max(from, end);
      parts.push(text.slice(end, start), make('mark', {textContent: text.slice(start, to)}));
      end = to;
    }
    return [...parts, text.slice(end)];
  }
  function choose(next, show = true) {
    options[at]?.setAttribute('aria-selected', 'false');
    at = options.length ? (next + options.length) % options.length : -1;
    const option = options[at];
    if (option) { option.setAttribute('aria-selected', 'true'); input.setAttribute('aria-activedescendant', option.id); if (show) option.scrollIntoView({block: 'nearest'}); }
    else input.removeAttribute('aria-activedescendant');
  }
  function option(address, kind, ...children) {
    const link = make('a', {href: new URL(address, root).href, id: 'found-' + options.length, className: kind, tabIndex: -1}, node(), make('span', {}, ...children));
    link.setAttribute('role', 'option');
    link.setAttribute('aria-selected', 'false');
    options.push(link);
    return link;
  }
  function draw() {
    if (!index) return;
    const text = input.value.trim(), rows = [];
    options = [];
    let answer = {count: 0, terms: []};
    if (!text) {
      for (const id of first) {
        const page = index.pages.find(page => page.path === `docs/${id}/`);
        if (page) rows.push(option(page.path, 'page', page.title, make('small', {textContent: page.group})));
      }
    } else {
      answer = rank(index, text);
      for (const {page, named, sections} of answer.groups) {
        const group = make('div'), label = 'group-' + rows.length;
        group.setAttribute('role', 'group');
        group.setAttribute('aria-labelledby', label);
        const where = make('small', {textContent: page.group});
        if (named) { const link = option(page.path, 'page', ...marked(page.title, answer.terms), where); link.querySelector('span').id = label; group.append(link); }
        else group.append(make('p', {id: label}, node(), make('span', {}, page.title, where)));
        for (const section of sections) group.append(option(section.address, 'section', ...marked(section.title, answer.terms)));
        rows.push(group);
      }
    }
    list.replaceChildren(...rows);
    list.scrollTop = 0;
    const empty = Boolean(text) && !answer.count;
    list.hidden = empty;
    none.hidden = !empty;
    if (empty) none.firstElementChild.textContent = `Nothing is called “${text}”.`;
    input.setAttribute('aria-expanded', String(options.length > 0));
    choose(options.length ? 0 : -1, false);
    // Say the number once the typing pauses. The list itself never waits.
    clearTimeout(spoken);
    spoken = setTimeout(() => { said.textContent = !text ? '' : empty ? 'No results' : (answer.meant ? `Showing ${answer.meant}. ` : '') + `${answer.count} result${answer.count === 1 ? '' : 's'}`; }, 400);
  }
  function load() {
    const found = () => fetch(new URL('search.json', root)).then(response => { if (!response.ok) throw new Error(response.status); return response.json(); });
    return loading ??= (rows ? Promise.resolve(rows) : found()).then(all => { index = prepare(all); draw(); })
      .catch(() => { loading = undefined; list.hidden = true; none.hidden = false; none.firstElementChild.textContent = 'Search could not load.'; });
  }
  function open(byKeyboard) {
    if (dialog.open) return;
    // A key press wants the field now. Only a click sees it arrive.
    dialog.classList.toggle('now', byKeyboard);
    dialog.showModal();
    input.select();
    load();
  }
  opener.addEventListener('click', event => open(event.detail === 0));
  opener.addEventListener('pointerenter', load, {once: true});
  dialog.querySelector('.ask button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  input.addEventListener('input', draw);
  list.addEventListener('pointermove', event => {
    const next = options.indexOf(event.target.closest('[role=option]'));
    if (next >= 0 && next !== at) choose(next, false);
  });
  list.addEventListener('click', event => { if (event.target.closest('a') && !event.metaKey && !event.ctrlKey) { leave(); dialog.close(); } });
  document.addEventListener('keydown', event => {
    if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey) {
      event.preventDefault();
      if (dialog.open) dialog.close(); else open(true);
    }
  });
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    const move = {ArrowDown: 1, ArrowUp: -1}[event.key];
    if (move) { event.preventDefault(); choose(at + move); }
    // Home and End belong to the text, as long as there is text to move in.
    else if ((event.key === 'Home' || event.key === 'End') && (!input.value || event.ctrlKey)) { event.preventDefault(); choose(event.key === 'Home' ? 0 : options.length - 1); }
    else if (event.key === 'Enter' && options[at]) {
      event.preventDefault();
      const to = options[at].href;
      if (event.metaKey || event.ctrlKey) return void window.open(to, '_blank', 'noopener');
      leave();
      dialog.close();
      location.assign(to);
    }
  });
}

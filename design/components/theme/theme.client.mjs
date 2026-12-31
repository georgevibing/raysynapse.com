import {still} from '../box/box.client.mjs';
const root = document.documentElement, night = matchMedia('(prefers-color-scheme: dark)');
export const isDark = () => (root.dataset.theme ?? (night.matches ? 'dark' : 'light')) === 'dark';
// The choice stays on the device. Choosing what the system already asks for forgets it again.
function keep(theme) {
  const own = theme !== (night.matches ? 'dark' : 'light');
  if (own) root.dataset.theme = theme; else delete root.dataset.theme;
  try { if (own) localStorage.setItem('theme', theme); else localStorage.removeItem('theme'); } catch { /* A private window may refuse. The page still changes. */ }
}
export function theme() {
  const switches = [...document.querySelectorAll('.theme')];
  const show = () => {
    for (const button of switches) { button.hidden = false; button.setAttribute('aria-pressed', isDark()); }
    dispatchEvent(new CustomEvent('themechange', {detail: {dark: isDark()}}));
  };
  for (const button of switches) button.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark', change = () => { keep(next); show(); };
    if (still.matches || !document.startViewTransition) return change();
    const r = button.getBoundingClientRect();
    root.style.setProperty('--from', `${r.left + r.width / 2}px ${r.top + r.height / 2}px`);
    root.classList.add('switching');
    document.startViewTransition(change).finished.finally(() => root.classList.remove('switching'));
  });
  night.addEventListener('change', show);
  addEventListener('storage', event => {
    if (event.key !== 'theme') return;
    if (event.newValue === 'light' || event.newValue === 'dark') root.dataset.theme = event.newValue; else delete root.dataset.theme;
    show();
  });
  show();
}

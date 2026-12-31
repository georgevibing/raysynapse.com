// Lights the part of the list that is on the screen. The lit line is one element that is moved and stretched, so scrolling lays nothing out.
const narrow = matchMedia('(max-width: 1180px)');
export function contents() {
  const nav = document.querySelector('.contents'), article = document.querySelector('article');
  if (!nav || !article) return;
  const fold = nav.querySelector('details'), shown = nav.querySelector('.shown');
  const parts = [...nav.querySelectorAll('a')].map(link => ({link, heading: document.getElementById(decodeURIComponent(link.hash.slice(1)))})).filter(part => part.heading);
  if (!parts.length) return;
  let waiting = false, current, from = -1, to = -1;
  function measure() {
    for (const part of parts) { part.top = part.heading.getBoundingClientRect().top + scrollY; part.at = part.link.offsetTop + part.link.offsetHeight / 2; }
    from = to = -1;
    follow();
  }
  function follow() {
    waiting = false;
    const line = scrollY + 132, end = scrollY + innerHeight - 40, bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    let first = Math.max(0, parts.findLastIndex(part => part.top <= line)), last = Math.max(first, parts.findLastIndex(part => part.top < end));
    // At the very end a short last section cannot reach the line, so the lowest one counts.
    if (bottom && last === parts.length - 1 && parts[first].top < scrollY + 60) first = Math.max(first, parts.findIndex(part => part.top > scrollY + 60));
    if (first === from && last === to) return;
    from = first; to = last;
    const length = Math.max(8, parts[last].at - parts[first].at);
    shown.style.transform = `translateY(${parts[first].at - (length === 8 ? 4 : 0)}px) scaleY(${length / 100})`;
    parts.forEach(({link}, i) => link.firstElementChild.classList.toggle('on', i >= first && i <= last));
    if (current === parts[first].link) return;
    current?.removeAttribute('aria-current');
    current = parts[first].link;
    current.setAttribute('aria-current', 'true');
    if (narrow.matches) return;
    const y = current.offsetTop;
    if (y < nav.scrollTop + 40 || y > nav.scrollTop + nav.clientHeight - 60) nav.scrollTop = y - nav.clientHeight / 2;
  }
  addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(follow); } }, {passive: true});
  // Pictures arrive and windows change, and every place below them moves.
  new ResizeObserver(measure).observe(article);
  addEventListener('resize', measure);
  narrow.addEventListener('change', () => { fold.open = !narrow.matches; measure(); });
  fold.addEventListener('toggle', measure);
  nav.addEventListener('click', event => { if (narrow.matches && event.target.closest('a')) fold.open = false; });
}

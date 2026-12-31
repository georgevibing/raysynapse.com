// A heading's link still goes to the heading. It also puts the full address on the clipboard and says so.
export function article(root = document) {
  const said = document.createElement('span');
  said.className = 'unseen';
  said.setAttribute('role', 'status');
  document.body.append(said);
  root.addEventListener('click', async event => {
    const link = event.target.closest?.('a.hash');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    try { await navigator.clipboard.writeText(link.href); } catch { return; }
    said.textContent = said.textContent === 'Link copied' ? 'Link copied again' : 'Link copied';
    link.classList.add('done');
    clearTimeout(link.back);
    link.back = setTimeout(() => link.classList.remove('done'), 1600);
  });
}

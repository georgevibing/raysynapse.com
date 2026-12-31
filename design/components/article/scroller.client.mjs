// Something that scrolls sideways takes the focus and carries a name. When it fits, it is plain content again,
// so a reader with a keyboard never stops at a block that has nothing to scroll.
// All sizes are read before anything is written: one record has five hundred tables, and this keeps it to one layout.
export function scrollers(elements, role, label, changed) {
  const sizes = new ResizeObserver(entries => {
    for (const [element, wide, note] of entries.map(({target}) => { const wide = target.scrollWidth > target.clientWidth + 1; return [target, wide, changed?.(target, wide)]; })) {
      if (wide) { element.tabIndex = 0; element.setAttribute('role', role); element.setAttribute('aria-label', label(element)); }
      else for (const name of ['tabindex', 'role', 'aria-label']) element.removeAttribute(name);
      note?.();
    }
  });
  for (const element of elements) sizes.observe(element);
}

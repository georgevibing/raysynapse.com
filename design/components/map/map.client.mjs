// Narrows the map to the guides that carry every word typed. Without the script the whole map is simply there.
export function map() {
  const box = document.querySelector('.narrow-down');
  if (!box) return;
  const input = box.querySelector('input'), said = box.querySelector('[role=status]'), nothing = document.querySelector('.nothing');
  const groups = [...document.querySelectorAll('.group')].map(group => ({element: group, link: box.querySelector(`a[href="#${group.querySelector('h2').id}"]`),
    sections: [...group.querySelectorAll('.map>section')].map(section => ({element: section, rows: [...section.querySelectorAll('li')].map(row => ({element: row,
      text: [row.textContent, section.querySelector('h3')?.textContent, group.querySelector('h2').textContent].join(' ').toLowerCase()}))}))}));
  const total = groups.flatMap(group => group.sections.flatMap(section => section.rows)).length;
  let spoken;
  input.addEventListener('input', () => {
    const terms = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let left = 0;
    for (const group of groups) {
      let inGroup = 0;
      for (const section of group.sections) {
        let inSection = 0;
        for (const row of section.rows) { const fits = terms.every(term => row.text.includes(term)); row.element.hidden = !fits; if (fits) inSection++; }
        section.element.hidden = !inSection;
        inGroup += inSection;
      }
      group.element.hidden = !inGroup;
      group.link.querySelector('small').textContent = inGroup;
      group.link.classList.toggle('empty', !inGroup);
      left += inGroup;
    }
    nothing.hidden = left > 0;
    clearTimeout(spoken);
    spoken = setTimeout(() => { said.textContent = terms.length ? `${left} of ${total} guides` : ''; }, 400);
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape' && input.value) { event.preventDefault(); input.value = ''; input.dispatchEvent(new Event('input')); }
    if (event.key === 'Enter' && input.value) document.querySelector('.map li:not([hidden]) a')?.click();
  });
}

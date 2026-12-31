// What is on this page. toc: [[anchor, label, depth]]. types is true for an API page, whose smaller entries are names in code.
// The names on one page share a namespace, so the list leaves it out.
export function contents(toc, {types = false} = {}) {
  if (toc.length < 2) return '';
  return `<nav class="contents" aria-label="On this page"><p>On this page</p><details open><summary>On this page</summary><div class="wire"><b class="shown"></b>${toc.map(([anchor, label, depth]) =>
    `<a${depth === 3 ? ` class="sub${types ? ' type' : ''}"` : ''} href="#${anchor}"><i class="node"></i>${types && depth === 3 ? label.replace(/^(?:\w+::)+(?=\w)/, '') : label}</a>`).join('')}</div></details></nav>
<script>if(matchMedia('(max-width:1180px)').matches)document.querySelector('.contents details').open=false</script>`;
}

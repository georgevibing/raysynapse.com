// The list beside every guide. Only the group you are in is open.
// groups: [{name, open, rows: [{href, label, section, here}]}], all: {href, here}
export function sidebar(groups, all) {
  const node = here => `<i class="node${here ? ' on' : ''}"></i>`;
  let html = `<a class="all" href="${all.href}"${all.here ? ' aria-current="page"' : ''}>${node(all.here)}All guides</a>`;
  for (const {name, open, rows} of groups) {
    html += `<details${open ? ' open' : ''}><summary>${name}</summary><div class="wire">` + rows.map(({href, label, section, here}, i) =>
      (section && section !== rows[i - 1]?.section ? `<p>${section}</p>` : '') + `<a href="${href}"${here ? ' aria-current="page"' : ''}>${node(here)}${label}</a>`).join('') + '</div></details>';
  }
  return html;
}
// Runs right after the list, before it is drawn. The page before this one left the list's place in its own entry of the
// tab's history, so the list stands where it stood. Without that, the current guide is brought into view.
export const keepPlace = `<script>{const n=document.getElementById('chapters'),h=n.clientHeight,a=n.querySelector('[aria-current]');let s;try{s=navigation.activation?.from?.getState()?.list}catch{}
if(h&&s){n.querySelectorAll('details').forEach((d,i)=>{if(s.open[i])d.open=true});n.scrollTop=s.top}
if(h&&a){const t=a.getBoundingClientRect().top-n.getBoundingClientRect().top;if(t<48||t>h-72)n.scrollTop+=t-h/2}}</script>`;

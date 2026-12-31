// Small helpers for the stories. The site itself never loads them.
// about() is the text above a story: what it is, when to use it and when to leave it.
export const about = (what, use = [], leave = []) => ({docs: {description: {component: [what,
  use.length && '**Use it**\n' + use.map(line => '- ' + line).join('\n'), leave.length && '**Leave it**\n' + leave.map(line => '- ' + line).join('\n')].filter(Boolean).join('\n\n')}}});
export const says = text => ({docs: {description: {story: text}}});
// Turns markup into one element and hands it to a function that makes it work.
export function live(html, work) {
  const element = document.createElement('div');
  element.innerHTML = html;
  // Wait until Storybook has put it in the page, because most parts measure themselves.
  if (work) requestAnimationFrame(() => element.isConnected && work(element));
  return element;
}
export const sheet = rules => `<style>.st{font-size:var(--t-small);color:var(--quiet)}.st b{color:var(--ink);font-weight:560}.st code{font-size:.92em;color:var(--ink)}
.st table{border-collapse:collapse;width:100%}.st :is(th,td){text-align:left;padding:10px 14px 10px 0;border-bottom:1px solid var(--line);vertical-align:middle}.st th{font-weight:560;color:var(--ink)}
.st .dials{display:flex;flex-wrap:wrap;align-items:center;gap:12px 28px;margin-top:20px}.st .dials label{display:flex;align-items:center;gap:12px}.st output{font-family:var(--mono);font-size:13px;color:var(--ink);min-width:5.5em}
${rules}</style>`;

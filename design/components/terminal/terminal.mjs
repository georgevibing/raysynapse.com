// A command and what it answers. Mark up the answer with u for names and em for values.
// data-tie on a part of the answer lets words elsewhere point at it: see terminal.client.mjs.
export const terminal = ({command, lines, label, caption, enter = 'left 50%'}) => `<figure class="term" aria-label="${label}">
<div class="box raised" data-near data-synapse data-enter="${enter}"><pre class="inside" tabindex="0"><code><b data-tie="frames"><i>$ </i><span class="typed">${command}</span></b>${lines.map((line, i) => `<span class="ln" style="--i:${i}">${line}</span>`).join('')}</code></pre></div>
<figcaption>${caption}</figcaption>
</figure>`;

import {copy} from '../copy/copy.mjs';
// The commands that start a project, large enough to read from across the room.
export const commands = (lines, {what = 'the commands', enter = 'top 50%'} = {}) => `<div class="commands box raised" data-near data-synapse data-enter="${enter}">
<pre class="inside" tabindex="0"><code>${lines.map((line, i) => `<span class="ln" style="--i:${i}">${line}</span>`).join('')}</code></pre>
${copy(what)}
</div>`;

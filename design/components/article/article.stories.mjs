import {about, live, says} from '../../foundations/story.mjs';
import {highlight} from '../snippet/highlight.mjs';
import {article} from './article.client.mjs';
import {heading} from './heading.mjs';

const work = html => live(`<article>${html}</article>`, article);
export default {title: 'Guides/Article', parameters: about(
  'What a guide is written in. The column holds about seventy characters. Headings go from light and wide to heavy and narrow, so a level shows before its size does.',
  ['Underline every link in a sentence. The line carries the light and the words stay ink.', 'Use the sign beside a heading to share it. It copies the address and still goes there.'],
  ['Do not set a paragraph in the quiet colour. Only the line under the title is.', 'Do not flash the place a link leads to. One cell beside the heading is enough.'])};
export const Reading = {render: () => work(`${heading(1, 'a-fog', 'Fog and light shafts')}<p class="lede">Air you can see, with beams through it.</p>
<p>Fill a street with low mist or let sunlight through a gap in a roof. <strong>Fog is off</strong> until you ask for it. Set <code>fx.fog.extinction</code> each frame, or read <a href="#a-cost">what it costs</a>.</p>
${heading(2, 'a-on', 'Turn it on', 'Turn it on')}<ul><li>Pick a cell size.<ul><li>Eight pixels for a still camera.</li><li>Sixteen for a fast one.</li></ul></li><li>Press <kbd>F7</kbd> to compare.</li></ul>
${heading(3, 'a-beam', 'Light a beam', 'Light a beam')}<ol><li>Place a light.</li><li>Raise its strength.</li></ol>${heading(4, 'a-small', 'A smaller step', 'A smaller step')}<p>Text under the smallest heading.</p><hr>
${heading(2, 'a-cost', 'Cost', 'Cost')}<p>About half a millisecond.</p>`)};
export const Message = {name: 'What a program says', parameters: says('The guides quote errors and messages. They stand apart like words on a screen.'),
  render: () => work('<blockquote><p>The graphics card stopped: one piece of work took longer than Windows allows. It was working on: Fog.</p></blockquote>')};
export const Members = {name: 'API members', parameters: says('The declaration leads. What it is for hangs below it.'),
  render: () => work(`<ul class="members">${[['enum class engine::gpu::PageFilter { soft, compact, hard }', 'Edge filter for shadow pages, from best looking to cheapest.'], ['bool draw(const Scene& scene, float seconds = 0.f)', 'Draws one frame.']].map(([code, text]) => `<li><code class="code">${highlight(code, 'cpp')}</code> <span class="says">${text}</span></li>`).join('')}</ul>`)};

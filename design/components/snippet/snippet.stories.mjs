import {about, live, says} from '../../foundations/story.mjs';
import {copies} from '../copy/copy.client.mjs';
import {snippet, twins} from './snippet.mjs';
import {snippets} from './snippet.client.mjs';

const work = html => live(`<div style="max-width:700px">${html}</div>`, root => { snippets(root); copies(root); });
const cpp = `#include <engine/stage.hpp>

// The fog is thin here, so the far wall still reads.
void frame(engine::stage::Stage& stage, float seconds) {
    auto fx = engine::gpu::Effects{};
    fx.fog.extinction = .01f;
    stage.advance(seconds);
}`;
export default {title: 'Guides/Snippet', parameters: about(
  'Code as a reader copies it. Names are ink, structure steps back, and light marks only the values you would change.',
  ['Name the language after the fence. A file name may follow it: `cpp game.cpp`.', 'One line needs no head. The copy button stands beside it.', 'Put a shell block and a PowerShell block directly below each other to get one block with a choice.'],
  ['Do not colour code by hand. The build marks it up.', 'Do not break a long line for the page. It scrolls, and the edge fades where there is more.']),
  args: {code: cpp, info: 'cpp'}, argTypes: {code: {control: 'text'}, info: {control: 'text', description: 'What stands after the fence.'}}};
export const Playground = {render: ({code, info}) => work(snippet(code, info))};
export const OneCommand = {name: 'One command', render: () => work(snippet('./dev new ../my-game', 'sh'))};
export const FileName = {name: 'With a file name', render: () => work(snippet('add_executable(game main.cpp)\ntarget_link_libraries(game PRIVATE engine::stage)', 'cmake CMakeLists.txt'))};
export const LongLine = {name: 'A long line', parameters: says('It scrolls inside its box, takes the focus and says so. A block that fits is plain text and is never a stop for the Tab key.'),
  render: () => work(snippet('float3 materialColor(MaterialInput i, MaterialSurface s, float3 view, float3 light, float3 ambient, float shadow, float occlusion) {\n    return s.albedo * light * shadow;\n}', 'hlsl'))};
export const TwoSystems = {name: 'Two systems', parameters: says('It opens on the system of the reader. One choice changes every block on the page. Without the script both blocks are there.'),
  render: () => work(twins([{text: 'git clone https://example.com/game\n./dev check --all', lang: 'sh'}, {text: 'git clone https://example.com/game\n.\\dev.cmd check --all', lang: 'powershell'}]))};
export const Languages = {render: () => work([
  ['const renderer = await createRenderer({canvas, quality: \'auto\'});\nrenderer.start();', 'ts'], ['{\n  "name": "game",\n  "version": "0.1.0"\n}', 'json'],
  ['$env:DISTRICT = "dusk"\n.\\dev.cmd run district', 'powershell'], ['-    q.fogTile = 0;\n+    q.fogTile = 8;', 'diff']].map(([code, info]) => snippet(code, info)).join(''))};

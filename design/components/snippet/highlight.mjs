// Marks up code while the site is built. It is small on purpose: a guide needs calm code, not a full parser.
// Whatever a rule does not know stays plain, and the text that comes out is exactly the text that went in.
//
// Classes: c comment, s string, n number or literal, k keyword or command, t type, f function,
// o option, flag or variable, v key, p prompt, m punctuation, i inserted line, d deleted line.

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const words = list => new RegExp(`(?:${list.trim().split(/\s+/).join('|')})\\b`, 'y');
const punctuation = ['m', /[{}()[\];,]+/y];
const number = ['n', /(?:0[xX][\da-fA-F']+|0[bB][01']+|(?:\d[\d']*\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)(?:[a-zA-Z]\w*)?/y];
const name = [null, /[A-Za-z_$][\w$]*/y];
const quoted = ['s', /"(?:\\[^]|[^"\\\n])*"|'(?:\\[^]|[^'\\\n])*'/y];
const slashed = ['c', /\/\/[^\n]*|\/\*[^]*?\*\//y];
const hashed = ['c', /#[^\n]*/y];
const call = ['f', /[A-Za-z_$][\w$]*(?=\s*\()/y];
const upper = ['t', /[A-Z][\w$]*/y];

const cpp = [slashed,
  ['k', /#\s*(?:include|define|undef|if|ifdef|ifndef|elif|else|endif|pragma|error|embed)\b/y],
  ['s', /(?<=#\s*(?:include|embed)\s*)<[^>\n]+>/y],
  ['s', /R"([^\s()\\]{0,16})\([^]*?\)\1"/y], quoted, number,
  ['n', words('true false nullptr')],
  ['k', words(`alignas alignof asm break case catch class co_await co_return co_yield concept const const_cast consteval constexpr constinit continue decltype default
    delete do dynamic_cast else enum explicit export extern final for friend goto if import inline module mutable namespace new noexcept operator override private protected public
    reinterpret_cast requires return sizeof static static_assert static_cast struct switch template this thread_local throw try typedef typeid typename union using virtual volatile while`)],
  ['t', words('auto bool char char8_t char16_t char32_t double float int long short signed unsigned void wchar_t (?:u?int(?:8|16|32|64|ptr)|size|ptrdiff)_t')],
  call, upper, name, punctuation];
const shader = [slashed, ['k', /#\s*\w+/y], quoted, number, ['n', words('true false')],
  ['k', words(`associatedtype break case cbuffer const continue default discard do else enum extension export extern fn for func groupshared if import in inout interface let namespace
    nointerpolation out override precise property register return static struct switch this typedef uniform var where while`)],
  ['s', /(?<=\[)shader(?=\()/y], ['t', /(?:float|half|int|uint|bool|double|min16float)(?:[1-4](?:x[1-4])?)?\b|void\b|vec[234][fiuh]?\b|mat[234]x[234][fh]?\b|[fiu](?:16|32)\b|ptr\b|array\b/y],
  ['o', /@\w+/y], call, upper, name, punctuation];
const script = [slashed, ['s', /`(?:\\[^]|[^`\\])*`/y], quoted, number, ['n', words('true false null undefined NaN Infinity')],
  ['k', words(`abstract as async await break case catch class const continue declare default delete do else enum export extends finally for from function get if implements import in
    instanceof interface keyof let namespace new of private protected public readonly return satisfies set static super switch this throw try type typeof var void while yield`)],
  ['t', words('any bigint boolean never number object string symbol unknown')], call, upper, name, punctuation];
const json = [slashed, ['v', /"(?:\\.|[^"\\\n])*"(?=\s*:)/y], ['s', /"(?:\\.|[^"\\\n])*"/y], ['n', /-?\d[\d.eE+-]*|\b(?:true|false|null)\b/y], punctuation];
const cmake = [hashed, ['s', /"(?:\\[^]|[^"\\])*"/y], ['o', /\$(?:ENV)?\{[^}\n]*\}|\$<[^\s>]*>/y],
  ['k', /(?:if|elseif|else|endif|foreach|endforeach|while|endwhile|function|endfunction|macro|endmacro|return|include)(?=\s*\()/iy], call,
  ['n', /(?:ON|OFF|TRUE|FALSE)\b/y], [null, /[\w./:+-]+/y], punctuation];

// Shells mark the command at the start of a line, after a pipe and after &&. A value or a path stays plain.
const shell = (continued, prompt, variable, literal) => [
  ['p', prompt], ['c', /(?<=^|[\s;])#[^\n]*/my], ['s', literal],
  ['v', /[A-Za-z_]\w*(?==\S)/y], ['o', variable],
  ['o', /(?<=\s)--?[A-Za-z][\w-]*(?::[A-Za-z]+)?/y],
  ['k', /(?<=\b(?:if|then|do|else|sudo|exec|time)\s+)[\w./~-]+/y],
  ['k', new RegExp(`(?<=(?:^|[|;(]|&&|\\|\\|)[ \\t]*(?:[A-Z_]+=\\S+ )*)(?<!${continued}\\n[ \\t]*)(?:&[ \\t]+)?[\\w./~\\\\-]+`, 'my')],
  [null, /[\w./:~\\@%+=,-]+/y], ['m', /[{}()[\];|&]+/y]];
const sh = shell('\\\\', /^\$(?= )/my, /\$(?:\{[^}\n]*\}|[\w@#?*]+)/y, /"(?:\\[^]|[^"\\])*"|'[^']*'/y);
const powershell = shell('`', /^PS[^>\n]*>(?= )/my, /\$(?:\{[^}\n]*\}|[\w:]+)/y, /@"\n[^]*?\n"@|"(?:`[^]|[^"`])*"|'[^']*'/y);
const bat = [['c', /^[ \t]*(?:rem\b|::)[^\n]*/imy], ...shell('\\^', /^[A-Z]:\\[^>\n]*>/my, /%[^%\s]+%/y, /"[^"\n]*"/y)];
const python = [hashed, ['s', /[rbfRBF]{0,2}(?:"""[^]*?"""|'''[^]*?''')/y], ['s', /[rbfRBF]{0,2}(?:"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')/y], number, ['n', words('True False None')],
  ['k', words('and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield')],
  ['o', /@[\w.]+/y], call, upper, name, punctuation];
const ini = [['c', /^[ \t]*[#;][^\n]*/my], ['k', /^\[[^\]\n]*\]/my], ['v', /^[ \t]*[\w.-]+(?=[ \t]*=)/my], ['s', /"[^"\n]*"/y], number, [null, /[\w./:+-]+/y]];
const diff = [['i', /^\+[^\n]*/my], ['d', /^-[^\n]*/my], ['c', /^(?:@@|diff |index )[^\n]*/my], [null, /^[^\n]+/my]];
const html = [['c', /<!--[^]*?-->/y], ['k', /<\/?[A-Za-z][\w-]*|(?<=[\w"'\s/-])\/?>/y], ['s', /(?<==\s*)(?:"[^"]*"|'[^']*')/y], ['v', /[\w:@-]+(?=\s*=\s*["'])/y], [null, /[^\s<>"'=]+/y]];

const rules = {cpp, 'c++': cpp, c: cpp, hpp: cpp, hlsl: shader, slang: shader, wgsl: shader, ts: script, typescript: script, js: script, mjs: script, javascript: script,
  json, jsonc: json, cmake, sh, bash: sh, shell: sh, powershell, ps1: powershell, bat, cmd: bat, python, py: python, ini, diff, html, xml: html};

// The name a reader sees over a block.
export const languages = {cpp: 'C++', 'c++': 'C++', c: 'C', hpp: 'C++', hlsl: 'HLSL', slang: 'Slang', wgsl: 'WGSL', ts: 'TypeScript', typescript: 'TypeScript', js: 'JavaScript', mjs: 'JavaScript',
  javascript: 'JavaScript', json: 'JSON', jsonc: 'JSON', cmake: 'CMake', sh: 'Shell', bash: 'Shell', shell: 'Shell', powershell: 'PowerShell', ps1: 'PowerShell', bat: 'Command Prompt', cmd: 'Command Prompt',
  python: 'Python', py: 'Python', ini: 'INI', diff: 'Changes', html: 'HTML', xml: 'XML', text: 'Text', bibtex: 'BibTeX'};

// The parts of a piece of code as [class or null, text]. Joined, the texts are the code.
export function parts(code, language) {
  const set = rules[language], out = [];
  const add = (kind, text) => { const last = out.at(-1); if (last && last[0] === kind) last[1] += text; else out.push([kind, text]); };
  if (!set) return code ? [[null, code]] : [];
  let at = 0;
  next: while (at < code.length) {
    for (const [kind, rule] of set) {
      rule.lastIndex = at;
      const found = rule.exec(code);
      if (!found?.[0]) continue;
      add(kind, found[0]);
      at += found[0].length;
      continue next;
    }
    add(null, code[at++]);
  }
  return out;
}
export const highlight = (code, language) => parts(code, language)
  .map(([kind, text]) => kind ? `<span class="${kind}">${escape(text)}</span>` : escape(text)).join('');

import {execFileSync} from "node:child_process";
import {copyFileSync, existsSync, readdirSync, readFileSync, mkdirSync, writeFileSync} from "node:fs";
import {posix as path} from "node:path";
import {Marked, Renderer} from "marked";
import {heading} from "./design/components/article/heading.mjs";
import {measure} from "./design/components/article/picture.mjs";
import {highlight} from "./design/components/snippet/highlight.mjs";
import {pair, snippet, twins} from "./design/components/snippet/snippet.mjs";
import {table} from "./design/components/table/table.mjs";
import {connected} from "./design/components/connected/connected.mjs";
import {contents} from "./design/components/contents/contents.mjs";
import {finder} from "./design/components/finder/finder.mjs";
import {map as drawMap} from "./design/components/map/map.mjs";
import {pager} from "./design/components/pager/pager.mjs";
import {keepPlace, sidebar} from "./design/components/sidebar/sidebar.mjs";
import {data, foot, head, header, icon, site, repo} from "./layout.mjs";
import {code, load, own} from "./paths.mjs";

// The map of the guides belongs to the renderer. The site adds its own page to it.
const {beginning, groups, hiddenGroups, pages: listed} = await load("docs/map.mjs");
const mine = "website/";
export const pages = listed.flatMap(page => page[1] === "security" ? [page,
  ["Project", "privacy", "Privacy", mine + "guides/privacy.md", "", "How optional homepage analytics works and what stays on your device."]] : [page]);
if (!pages.some(page => page[1] === "privacy")) throw new Error("docs/map.mjs has no page called security, which the privacy page follows.");
export {groups, hiddenGroups};
// Where a page or a picture is on this computer.
const at = file => file.startsWith(mine) ? own(file.slice(mine.length)) : code(file);
const clean = value => value.replace(/<[^>]+>/g,"").replaceAll("&amp;", "&").replaceAll("&gt;", ">").replaceAll("&lt;", "<").replaceAll("&quot;", '"').replaceAll("&#39;", "'");
const esc = value => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const route = id => id ? "docs/"+id+"/" : "docs/";

function builtRevision() {
 if (existsSync(code("tools/revision.txt"))) {
  const rev = readFileSync(code("tools/revision.txt"), "utf8").trim();
  if (/^[0-9a-f]{7,40}$/i.test(rev)) return rev;
 }
 try {
  const rev = execFileSync("git", ["-C", code(), "rev-parse", "HEAD"], {encoding: "utf8", stdio: ["ignore", "pipe", "ignore"]}).trim();
  if (/^[0-9a-f]{7,40}$/i.test(rev)) return rev;
 } catch {}
 return "main";
}

// Split Markdown into alternating prose vs fenced-code segments so multi-line links like
// `[forward\npass](../README.md)` are rewritten and validated as one unit while code blocks stay untouched (m-c).
function splitFencedSegments(markdown) {
 const lines = markdown.replace(/\r\n/g, "\n").split("\n");
 const segments = [];
 let fence = null;
 let buf = [];
 const flush = (code) => {
  if (buf.length) { segments.push({ code, text: buf.join("\n") }); buf = []; }
 };
 for (const line of lines) {
  const fm = /^\s*(`{3,}|~{3,})/.exec(line);
  if (fm) {
   const marker = fm[1][0];
   if (!fence) {
    flush(false);
    fence = { char: marker, len: fm[1].length };
    buf.push(line);
   } else if (fence.char === marker && fm[1].length >= fence.len && /^\s*(?:`{3,}|~{3,})\s*$/.test(line)) {
    buf.push(line);
    flush(true);
    fence = null;
   } else {
    buf.push(line);
   }
   continue;
  }
  buf.push(line);
 }
 flush(Boolean(fence));
 return segments;
}

// Find a CommonMark 6.1 closing backtick string of exact length `len` within `block`.
// Backslash escapes are not processed inside code spans.
function findClosingBackticks(block, from, len) {
 let i = from;
 while (i < block.length) {
  if (block[i] === "`") {
   const start = i;
   while (i < block.length && block[i] === "`") ++i;
   if (i - start === len) return start;
   continue;
  }
  ++i;
 }
 return -1;
}

function findClosingBracket(block, openBracket) {
 let depth = 0;
 let i = openBracket;
 while (i < block.length) {
  const ch = block[i];
  if (ch === "\\" && i + 1 < block.length) { i += 2; continue; }
  if (ch === "`") {
   const start = i;
   while (i < block.length && block[i] === "`") ++i;
   const len = i - start;
   const close = findClosingBackticks(block, i, len);
   if (close >= 0) i = close + len;
   continue;
  }
  if (ch === "[") { ++depth; ++i; continue; }
  if (ch === "]") {
   --depth;
   if (depth === 0) return i;
   ++i;
   continue;
  }
  ++i;
 }
 return -1;
}

function parseLinkDestination(block, openParen) {
 if (block[openParen] !== "(") return null;
 let i = openParen + 1;
 while (i < block.length && (block[i] === " " || block[i] === "\t")) ++i;
 if (i >= block.length || block[i] === "\n") return null;
 const hrefStart = i;
 let hrefEnd = i;
 if (block[i] === "<") {
  ++i;
  while (i < block.length && block[i] !== ">" && block[i] !== "\n") {
   if (block[i] === "\\" && i + 1 < block.length) i += 2;
   else ++i;
  }
  if (i >= block.length || block[i] !== ">") return null;
  hrefEnd = i + 1;
  i = hrefEnd;
 } else {
  let parens = 0;
  while (i < block.length && !/\s/.test(block[i])) {
   if (block[i] === "\\" && i + 1 < block.length) { i += 2; continue; }
   if (block[i] === "(") { ++parens; ++i; continue; }
   if (block[i] === ")") {
    if (parens === 0) break;
    --parens;
    ++i;
    continue;
   }
   ++i;
  }
  hrefEnd = i;
 }
 if (hrefEnd <= hrefStart) return null;
 while (i < block.length && block[i] !== ")" && block[i] !== "\n") {
  if (block[i] === "\\" && i + 1 < block.length) i += 2;
  else ++i;
 }
 if (i >= block.length || block[i] !== ")") return null;
 return { hrefStart, hrefEnd, closeParen: i };
}

// Walk one inline block (a paragraph or one GFM table cell) following CommonMark code spans (m-g):
// an unmatched backtick run is literal text, never hiding subsequent links.
function processInlineBlock(block, rewriteHref, collected) {
 let out = "";
 let i = 0;
 while (i < block.length) {
  const ch = block[i];
  if (ch === "\\" && i + 1 < block.length) {
   if (rewriteHref) out += block.slice(i, i + 2);
   i += 2;
   continue;
  }
  if (ch === "`") {
   const start = i;
   while (i < block.length && block[i] === "`") ++i;
   const len = i - start;
   const close = findClosingBackticks(block, i, len);
   const end = close >= 0 ? close + len : i;
   if (rewriteHref) out += block.slice(start, end);
   i = end;
   continue;
  }
  const bracketPos = ch === "[" ? i : (ch === "!" && block[i + 1] === "[" ? i + 1 : -1);
  if (bracketPos >= 0) {
   const closeBracket = findClosingBracket(block, bracketPos);
   if (closeBracket >= 0 && block[closeBracket + 1] === "(") {
    const dest = parseLinkDestination(block, closeBracket + 1);
    if (dest) {
     const href = block.slice(dest.hrefStart, dest.hrefEnd);
     if (collected) collected.push(href);
     if (rewriteHref) {
      out += block.slice(i, dest.hrefStart) + rewriteHref(href) + block.slice(dest.hrefEnd, dest.closeParen + 1);
     }
     i = dest.closeParen + 1;
     continue;
    }
   }
  }
  if (rewriteHref) out += ch;
  ++i;
 }
 return out;
}

// Split a GFM table row into cells on unescaped `|` while preserving delimiters losslessly.
function splitTableCells(row) {
 const parts = [];
 let start = 0;
 for (let i = 0; i < row.length; ++i) {
  if (row[i] === "\\" && i + 1 < row.length) { ++i; continue; }
  if (row[i] === "|") {
   parts.push({ cell: true, text: row.slice(start, i) });
   parts.push({ cell: false, text: "|" });
   start = i + 1;
  }
 }
 parts.push({ cell: true, text: row.slice(start) });
 return parts;
}

// Split non-fenced prose into paragraphs and GFM table rows so code spans cannot leak across
// blank lines or table cells, while multi-line paragraph links stay intact.
function processProseSegment(text, rewriteHref, collected) {
 const lines = text.split("\n");
 const outLines = [];
 let para = [];
 const flushPara = () => {
  if (!para.length) return;
  const block = para.join("\n");
  para = [];
  const processed = processInlineBlock(block, rewriteHref, collected);
  if (rewriteHref) {
   outLines.push(processed.replace(/^([ \t]{0,3}\[[^\]]+\]:[ \t]*)(\S+)(.*)$/gm,
    (full, prefix, href, rest) => `${prefix}${rewriteHref(href)}${rest}`));
  } else if (collected) {
   for (const refM of block.matchAll(/^[ \t]{0,3}\[[^\]]+\]:[ \t]*(\S+)/gm)) collected.push(refM[1]);
  }
 };
 for (const line of lines) {
  if (/^[ \t]*$/.test(line)) {
   flushPara();
   if (rewriteHref) outLines.push(line);
  } else if (/^[ \t]*\|/.test(line)) {
   flushPara();
   const cells = splitTableCells(line);
   const rebuilt = cells.map((p) => (p.cell ? processInlineBlock(p.text, rewriteHref, collected) : p.text)).join("");
   if (rewriteHref) outLines.push(rebuilt);
  } else {
   para.push(line);
  }
 }
 flushPara();
 return rewriteHref ? outLines.join("\n") : "";
}

// Rewrite Markdown links (including multi-line link labels) outside fenced code blocks and CommonMark code spans.
export function rewriteMarkdownLinks(markdown, rewriteHref) {
 return splitFencedSegments(markdown).map((seg) => (
  seg.code ? seg.text : processProseSegment(seg.text, rewriteHref, null)
 )).join("\n");
}

function makeMarkdownHrefRewriter(source, root, gameFrames, rev) {
 return (href) => {
  if (!href || /^(#|https?:|mailto:|data:)/i.test(href)) return href;
  const cleanRaw = href.replace(/^<|>$/g, "");
  const hashIdx = cleanRaw.indexOf("#");
  const filePart = hashIdx >= 0 ? cleanRaw.slice(0, hashIdx) : cleanRaw;
  const hash = hashIdx >= 0 ? cleanRaw.slice(hashIdx) : "";
  if (!filePart) return cleanRaw;
  const location = path.normalize(path.join(path.dirname(source), filePart)).replace(/^\/+/, "");
  if (gameFrames.has(location)) return root + gameFrames.get(location);
  if (location === "docs/rangefinder.png") return `${repo}/blob/${rev}/${location}`;
  if (/^docs\/(?:api|recipes)\/[^/]+\.md$/.test(location) && existsSync(at(location))) {
   return root + location + hash;
  }
  const page = pages.find(p => p[3] === location || p[3] === location + "/README.md");
  if (page) return root + route(page[1]) + "index.md" + hash;
  return `${repo}/blob/${rev}/${location}${hash}`;
 };
}

// Fail before writing any page so a partial site is never published.
function checkPages() {
 const problems = [];
 for (const column of [1, 2]) {
  const seen = new Set();
  for (const page of pages) {
   if (seen.has(page[column])) problems.push(`duplicate ${column === 1 ? "page id" : "title"} "${page[column]}" (${page[3]})`);
   seen.add(page[column]);
  }
 }
 for (const [, id, , source] of pages)
  if (!existsSync(at(source))) problems.push(`missing source ${source} for docs/${id}`);
 if (problems.length)
  throw new Error("Documentation navigation in docs/map.mjs is invalid:\n  " + problems.join("\n  ") +
   "\nAdd the missing files or remove their entries from pages.");
}

const visible = pages.filter(([group]) => !hiddenGroups.has(group));
// Text added to a guide when the site is built, so a list never goes stale.
function appended(id) {
 // The credits of the renderer are followed by those of the site: its fonts, logos and pictures.
 if (id === "notices") return "\n\n## This website\n" + readFileSync(own("NOTICES.md"), "utf8").split("\n").slice(1).join("\n").replace(/^## /gm, "### ")
  .replace(/\]\((?!https?:|#)([^)]+)\)/g, `](${repo}.com/blob/main/$1)`);
 if (id !== "records") return "";
 return "\n\n" + pages.filter(([group]) => group === "Engineering record").map(([, , label, file, , summary]) =>
  `- [${label}](${path.relative("docs", file)})${summary ? ". " + summary : ""}`).join("\n") + "\n";
}

const anchorOf = group => group.toLowerCase().replaceAll(" ", "-");

// Everything the site knows about how the guides hang together, read once from the map above and from the guides themselves:
// the groups with their sections and guides, and for each guide the others it is linked with and how often, in either direction.
export function guideMap() {
 const guides = new Map(pages.map(([group, id, title, source, section, summary]) => [id, {id, title, summary, group, section, source, links: new Map()}]));
 const from = new Map([...guides.values()].map(guide => [guide.source, guide]));
 for (const guide of guides.values()) for (const href of collectMarkdownLinks(readFileSync(at(guide.source), "utf8"))) {
  if (!href || /^(#|https?:|mailto:|data:)/i.test(href)) continue;
  const location = path.normalize(path.join(path.dirname(guide.source), href.replace(/^<|>$/g, "").split("#")[0]));
  const other = from.get(location) ?? from.get(location + "/README.md");
  if (!other || other === guide) continue;
  guide.links.set(other.id, (guide.links.get(other.id) ?? 0) + 1);
  other.links.set(guide.id, (other.links.get(guide.id) ?? 0) + 1);
 }
 return {guides, groups: groups.filter(name => !hiddenGroups.has(name)).map(name => {
  const own = [...guides.values()].filter(guide => guide.group === name);
  return {id: anchorOf(name), name, sections: [...new Set(own.map(guide => guide.section))].map(section => ({name: section, guides: own.filter(guide => guide.section === section)}))};
 })};
}
// The guides a page is tied to most. A guide that everything links to says little, so its links count for less.
const everywhere = new Set(["changes", "roadmap", "records"]);
export function strongest(id, {guides}, most = 6) {
 return [...guides.get(id).links].map(([other, count]) => [count / Math.sqrt(guides.get(other).links.size), guides.get(other)])
  .filter(([, guide]) => !everywhere.has(guide.id) && guide.group !== "Engineering record")
  .sort((a, b) => b[0] - a[0] || a[1].title.localeCompare(b[1].title)).slice(0, most).map(([, guide]) => guide);
}

// The list beside every guide. Only the group you are in is open.
function chapters(id, root) {
 const current = pages.find(page => page[1] === id)?.[0];
 return sidebar(groups.filter(group => !hiddenGroups.has(group)).map(group => ({name: group, open: group === current || (id === "" && group === "Start"),
  rows: pages.filter(page => page[0] === group).map(([, slug, label, , section]) => ({href: root + route(slug), label, section, here: slug === id}))})), {href: root + "docs/", here: id === ""});
}

function shell({title, description, root, id, body, toc = [], trail = [], source = "", after = "", wide = false, name = "Guides", group = ""}) {
 const url = site + route(id);
 // The next guide is fetched while the pointer rests on its link. Only the guides: a game starts when somebody opens it.
 const ahead = {prefetch: [{where: {and: [{href_matches: root + "docs/*"}, {not: {href_matches: "/*\\.md"}}]}, eagerness: "moderate"}]};
 // Each guide names its Markdown copy, and says what it is and where it sits.
 const extra = `<link rel="alternate" type="text/markdown" href="index.md" title="This page as Markdown">\n<script type="speculationrules">${JSON.stringify(ahead)}</script>\n` + data([
  {"@type": "TechArticle", "@id": url + "#page", headline: name, description, url, inLanguage: "en", image: site + "media/share.jpg",
   isPartOf: {"@type": "WebSite", "@id": site + "#site", name: "RaySynapse", url: site}, about: {"@type": "SoftwareSourceCode", "@id": site + "#code", name: "RaySynapse"}},
  {"@type": "BreadcrumbList", itemListElement: [["RaySynapse", site], ["Guides", site + "docs/"], ...(id ? [...(group ? [[group, site + "docs/#" + anchorOf(group)]] : []), [name, url]] : [])]
    .map(([label, item], i) => ({"@type": "ListItem", position: i + 1, name: label, item}))}]) + "\n";
 const part = id === "api" || id.startsWith("api-") ? "docs/api/" : group === "Examples" ? "docs/examples/" : "docs/";
 return head(title, root, "docs", description, {path: route(id), article: true, extra}) + `
${header(root, {guides: true, here: root + part})}
<div class="layout"><nav id="chapters" aria-label="Guides">${chapters(id, root)}</nav>${keepPlace}
<main id="main"${wide ? ' class="wide"' : ""}><div class="place">${trail.length ? `<nav class="trail" aria-label="Breadcrumb"><ol>${trail.map(step => `<li>${step}</li>`).join("")}</ol></nav>` : "<span></span>"}
<div class="tools"><button type="button" id="copy-page">${icon("copy")}<span>Copy page</span></button><a href="index.md">Markdown</a>${source ? `<a href="${source}">Source ${icon("external")}</a>` : ""}<span class="unseen" role="status"></span></div></div>
${contents(toc, {types: id.startsWith("api-")})}
<article>${body}</article>
${after}</main></div>
${foot(root)}
${finder(root)}
<script type="module" src="${root}docs.mjs"></script></body></html>`;
}

// docs/ is the map: every guide in the sidebar, by group and section, with one plain line each.
function map(output, known) {
 const root = "../";
 let markdown = "# RaySynapse guides\n\nStart with a game that runs. Then turn on what your scene needs.\n";
 for (const group of known.groups) {
  markdown += `\n## ${group.name}\n`;
  for (const section of group.sections)
   markdown += (section.name ? `\n### ${section.name}\n\n` : "\n") + section.guides.map(guide => `- [${guide.title}](${guide.id}/index.md)${guide.summary ? ": " + guide.summary : ""}`).join("\n") + "\n";
 }
 mkdirSync(output + "/docs", {recursive: true});
 writeFileSync(output + "/docs/index.html", shell({title: "Guides. RaySynapse", root, id: "", wide: true,
  body: `<h1>Guides</h1><p class="lede">Start with a game that runs. Then turn on what your scene needs.</p>`, after: drawMap(known.groups, {root, escape: esc, route: beginning.map(id => known.guides.get(id))}),
  description: "Every RaySynapse guide: start a game, turn on features, look up the API and open the examples."}));
 writeFileSync(output + "/docs/index.md", markdown);
}

export function docs(output) {
 checkPages();
 const rev = builtRevision();
 const gameFrames = new Map([
  ["examples/meridian/windows.png", "media/meridian-d3d12.png"],
  ["examples/meridian/web.png", "media/meridian-webgpu.png"],
  ["docs/indirect-sun-4x.png", "media/indirect-sun-4x.png"],
  ["examples/game/counter.png", "media/night-shift-counter.png"],
  ["examples/game/salute.png", "media/night-shift-salute.png"]
 ]);
 for (const [source, target] of gameFrames) copyFileSync(code(source), output + "/" + target);
 const index = [], records = [], known = guideMap();
 for (const [group,id,name,source,section] of pages) {
  const root = "../../";
  const relative = slug => root + route(slug);
  const hidden = hiddenGroups.has(group);
  const local = href => {
    if (href.startsWith(site)) return root + href.slice(site.length);
    if (!href || /^(#|https?:|mailto:)/.test(href)) return href;
    const [file, hash] = href.split("#");
    const location = path.normalize(path.join(path.dirname(source),file));
    const page = pages.find(p => p[3] === location || p[3] === location + "/README.md");
    if (gameFrames.has(location)) return root + gameFrames.get(location);
    if (location === "docs/rangefinder.png") return root + "media/viewer.webp";
    return (page ? relative(page[1]) : repo + "/blob/" + rev + "/" + location) + (hash ? "#" + hash : "");
  };
  // A picture in a guide is served by this site: an existing web copy, or the repository file itself.
  const picture = href => {
    const location = path.normalize(path.join(path.dirname(source), href.split("#")[0])).replaceAll("\\", "/");
    if (location.startsWith("docs/media/") && existsSync(own(location.slice(5)))) return root + location.slice(5);
    if (location === "examples/last-coal/hearth.png") return root + "media/last-coal.webp";
    if (gameFrames.has(location) || location === "docs/rangefinder.png" || !/\.(?:png|jpe?g|webp|svg|gif)$/.test(location) || !existsSync(at(location))) return local(href);
    const name = "media/guides/" + location.replaceAll("/", "-");
    mkdirSync(output + "/media/guides", {recursive: true});
    copyFileSync(at(location), output + "/" + name);
    return root + name;
  };
  // The page keeps the place of a picture before it arrives, so the text under it does not jump.
  const sized = html => html.replace(/<img src="([^"]*)"/, (all, src) => {
    const size = measure(output + "/" + src.replace(/^(?:\.\.\/)+/, ""));
    return `<img loading="lazy"${size ? ` width="${size[0]}" height="${size[1]}"` : ""} src="${src}"`;
  });
  const api = id.startsWith("api-");
  const parser = new Marked();
  const toc = [], seen = new Set();
  // The lines at the top of an API page are written one below the other.
  parser.use({breaks: api, renderer: {
    link(token) { return Renderer.prototype.link.call(this,{...token,href:local(token.href)}); },
    // The site asks no other server for anything, so a badge or a remote picture is left out.
    image(token) { return /^https?:/.test(token.href) && !token.href.startsWith(site) ? "" : sized(Renderer.prototype.image.call(this,{...token,href:picture(token.href)})); },
    heading({tokens,depth}) {
      const title = this.parser.parseInline(tokens);
      const label = clean(title);
      const slug = label.toLowerCase().replace(/[^a-z0-9 _-]/g,"").replaceAll(" ","-");
      let anchor = slug;
      for(let n=1;seen.has(anchor);n++) anchor=slug+"-"+n;
      seen.add(anchor);
      // An API page lists its types and a feature guide its tasks, so a reader can jump to one.
      if (depth===2 || (depth===3 && (id.startsWith("api-") || group === "Features"))) toc.push([anchor,esc(depth===3 ? label.split(" — ")[0] : label), depth]);
      if (depth<=3) (hidden && group !== "Recipes" ? records : index).push([name,label,route(id)+"#"+anchor]);
      // On an API page the type stands out from what it is for.
      return heading(depth, anchor, api && depth === 3 ? title.replace(/ — ([^]*)$/, ' <span class="says">— $1</span>') : title, label);
    },
    // An API page is lists of declarations. Each one is code first, then its explanation.
    list(token) {
      if (!api || !token.items.every(item => item.tokens[0]?.tokens?.[0]?.type === "codespan")) return Renderer.prototype.list.call(this, token);
      return `<ul class="members">` + token.items.map(item => {
        const inline = item.tokens[0].tokens, at = inline.findIndex(part => part.type === "text" && part.raw.includes(" — "));
        const show = parts => this.parser.parseInline(parts).replace(/<code>([^<]*)<\/code>/g, (all, code) => `<code class="code">${highlight(clean(code), "cpp")}</code>`);
        if (at < 0) return `<li>${show(inline)}${this.parser.parse(item.tokens.slice(1))}</li>`;
        const [before, ...after] = inline[at].raw.split(" — "), text = raw => ({type: "text", raw, text: raw, escaped: false});
        return `<li>${show([...inline.slice(0, at), text(before)])} <span class="says">${this.parser.parseInline([text(after.join(" — ")), ...inline.slice(at + 1)])}</span>${this.parser.parse(item.tokens.slice(1))}</li>`;
      }).join("") + "</ul>";
    },
    table(token) { return table(Renderer.prototype.table.call(this, token)); },
    // A browser may break a line after any hyphen. A short option or file name stays in one piece.
    codespan(token) { const html = Renderer.prototype.codespan.call(this, token); return !api && token.text.length < 29 && token.text.includes("-") ? html.replace("<code>", '<code class="whole">') : html; },
    code(token) { return token.twins ? twins(token.twins) : snippet(token.text, token.lang); }
  }});
  const rawMarkdown = readFileSync(at(source),"utf8") + appended(id);
  const summary = pages.find(page => page[1] === id)[5];
  // A feature guide opens with what the player gets, in the words of the map.
  // A line that only names an old address keeps the address and takes no room.
  parser.use({hooks: {processAllTokens: pair}});
  const body = parser.parse(rawMarkdown).replace(/<p>((?:\s|<a [^>]*><\/a>)*)<\/p>\n?/g, (all, anchors) => anchors.trim())
   .replace("</h1>", () => "</h1>" + (group === "Features" && summary ? `<p class="lede">${esc(summary)}</p>` : ""));
  const place = visible.findIndex(page => page[1] === id);
  const step = other => other && {href: relative(other[1]), label: other[2]};
  const near = id === "api" || api ? [] : strongest(id, known).map(guide => ({href: relative(guide.id), title: guide.title, summary: guide.summary}));
  const html = shell({title: name + ". RaySynapse guides", root, id, toc, body, name, group: hidden ? "" : group,
   // The line from the map, or else the page's own first sentence, kept short enough for a search result.
   description: summary || firstSummaryLine(rawMarkdown, "RaySynapse guide: " + name + ".").replace(/[`*_]/g, "").replace(/^(.{0,150})\s.*$/s, (all, start) => all.length > 158 ? start + "…" : all),
   trail: [`<a href="${root}docs/">Guides</a>`, hidden ? `<a href="${root}docs/${group === "Recipes" ? "recipes" : "records"}/">${group}</a>` : `<a href="${root}docs/#${anchorOf(group)}">${group}</a>`, ...(section ? [section] : [])],
   source: source.startsWith(mine) ? `${repo}.com/blob/main/${source.slice(mine.length)}` : `${repo}/blob/${rev}/${source}`,
   after: connected(near, {escape: esc}) + (place < 0 ? "" : pager(step(visible[place-1]), step(visible[place+1])))});
  mkdirSync(output+"/"+route(id),{recursive:true});
  writeFileSync(output+"/"+route(id)+"index.html",html);
  // Plain Markdown copy beside every HTML guide with rewritten links that resolve in the built site (I8).
  const rewrittenMd = rewriteMarkdownLinks(rawMarkdown, makeMarkdownHrefRewriter(source, root, gameFrames, rev));
  writeFileSync(output+"/"+route(id)+"index.md", rewrittenMd);
 }
 map(output, known);
 // Guides come first in a search. Logs and plans follow. The first row of a page also says where the page stands.
 const named = new Set();
 const rows = [...index, ...records].map(row => {
  const id = row[2].split("/")[1], guide = known.guides.get(id);
  return named.has(id) || !named.add(id) || !guide ? row : [...row, guide.section ? `${guide.group}, ${guide.section}` : guide.group];
 });
 writeFileSync(output+"/search.json", JSON.stringify(rows));
 writeLlmsArtifacts(output, gameFrames, rev);
 console.log("Generated",pages.length,"guides and",index.length + records.length,"search results");
}

function firstSummaryLine(markdown, fallback) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  let fence = null;
  for (const line of lines) {
    const fm = /^\s*(`{3,}|~{3,})/.exec(line);
    if (fm) {
      const ch = fm[1][0];
      if (!fence) fence = { ch, len: fm[1].length };
      else if (fence.ch === ch && fm[1].length >= fence.len) fence = null;
      continue;
    }
    if (fence) continue;
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("<!--") || trimmed.startsWith(">") ||
        trimmed.startsWith("Target:") || trimmed.startsWith("Headers:") || trimmed.startsWith("Note:") ||
        trimmed.startsWith("|") || trimmed.startsWith("- ") || trimmed.startsWith("* ") ||
        /^\d+\.\s/.test(trimmed) || trimmed.startsWith("![")) continue;
    const cleaned = trimmed
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\s+/g, " ")
      .trim();
    if (cleaned.length < 25 || /^Follow\s/i.test(cleaned)) continue;
    return cleaned.length <= 160 ? cleaned : cleaned.slice(0, 157).replace(/\s+\S*$/, "") + "...";
  }
  return fallback;
}

export function writeLlmsArtifacts(output, gameFrames = new Map(), rev = builtRevision()) {
  // Copy API digest and starter recipes Markdown files with rewritten links into out/site/docs/{api,recipes}/.
  for (const dir of ["docs/api", "docs/recipes"]) {
    if (!existsSync(code(dir))) continue;
    mkdirSync(output + "/" + dir, { recursive: true });
    for (const file of readdirSync(code(dir))) {
      if (!file.endsWith(".md")) continue;
      const src = dir + "/" + file;
      const raw = readFileSync(code(src), "utf8");
      const rewritten = rewriteMarkdownLinks(raw, makeMarkdownHrefRewriter(src, "../../", gameFrames, rev));
      writeFileSync(output + "/" + src, rewritten);
    }
  }

  const apiFiles = existsSync(code("docs/api"))
    ? readdirSync(code("docs/api")).filter((f) => f.endsWith(".md") && f !== "index.md").sort()
    : [];
  const recipeFiles = existsSync(code("docs/recipes"))
    ? readdirSync(code("docs/recipes")).filter((f) => f.endsWith(".md") && f !== "index.md").sort()
    : [];

  // llms-full.txt: complete header-generated API digest + all compiled recipes concatenated.
  const fullParts = [
    "# RaySynapse — Complete API Digest and Starter Recipes",
    "",
    "Generated from public C++23 headers and compiled starter recipes. Browser rendering is WebGPU-only.",
    "Read [the starter](docs/starter/index.md), [feature choices](docs/choose/index.md), [tier costs](docs/features/index.md) and [the glossary](docs/glossary/index.md).",
    "",
  ];
  if (existsSync(code("docs/api/index.md"))) {
    fullParts.push(readFileSync(code("docs/api/index.md"), "utf8").trimEnd(), "", "---", "");
  }
  for (const f of apiFiles) {
    fullParts.push(readFileSync(code("docs/api/" + f), "utf8").trimEnd(), "", "---", "");
  }
  if (existsSync(code("docs/recipes/index.md"))) {
    fullParts.push(readFileSync(code("docs/recipes/index.md"), "utf8").trimEnd(), "", "---", "");
  }
  for (const f of recipeFiles) {
    fullParts.push(readFileSync(code("docs/recipes/" + f), "utf8").trimEnd(), "", "---", "");
  }
  writeFileSync(output + "/llms-full.txt", fullParts.join("\n") + "\n");

  // llms-typescript.txt: all that somebody needs for a first game in TypeScript, in one short file.
  const short = ["docs/typescript.md", "docs/typescript-recipes.md", "docs/look.md"];
  writeFileSync(output + "/llms-typescript.txt", short.map(file => rewriteMarkdownLinks(readFileSync(code(file), "utf8"), href => {
    const target = makeMarkdownHrefRewriter(file, "", gameFrames, rev)(href);
    return /^(?:https?:|#|mailto:)/.test(target) ? target : new URL(target, site).href;
  }).trimEnd()).join("\n\n---\n\n") + "\n");

  // llms.txt: llmstxt.org layout (title, one-paragraph summary, core sections, and ## Optional for records).
  const llms = [
    "# RaySynapse",
    "",
    "> RaySynapse draws real-time 3D games on Windows with Direct3D 12 and in browsers with WebGPU. C++23 also supports selectable native Vulkan on Windows, Linux and Android, with current hardware coverage in the devices guide. The TypeScript package `raysynapse` uses browser WebGPU. Add `index.md` to any guide address for its Markdown copy.",
    "",
    "Good to know before you write code: lengths are metres, angles radians, colours linear light and +Y is up. Browsers draw with WebGPU only. Names change between alpha versions, so read the guide of the installed version. An npm install brings its own notes in `node_modules/raysynapse/AGENTS.md`, and a C++ game has them in its own `AGENTS.md`.",
    "",
    "## Start here",
    "- [A game in TypeScript, in one file](llms-typescript.txt): The guide, recipes with code and how to make it look good. Read this first for a browser game.",
    "- [Make it look good](docs/look/index.md): Ten steps and eight looks. For both languages.",
    "- [Make a game in C++](docs/starter/index.md): The starter for Windows and the browser.",
    "- [Build with an AI agent](docs/agents/index.md): The commands that build, play, look and check.",
    "- [Complete C++ API digest and recipes](llms-full.txt): Very large. Every C++ module and compiled recipe in one file.",
  ];
  const cpp = ["", "## API digest", "- [API digest index](docs/api/index.md): Module table, CMake targets, units and lookup commands."];
  for (const f of apiFiles) {
    const id = f.slice(0, -3);
    const md = readFileSync(code("docs/api/" + f), "utf8");
    const heading = /^#\s+(.+)$/m.exec(md)?.[1]?.trim() ?? id;
    cpp.push(`- [${heading}](docs/api/${f}): Public C++23 API digest for \`${id}\`.`);
  }
  cpp.push("", "## Starter recipes", "- [Starter recipes index](docs/recipes/index.md): Complete list of compiled starter recipes.");
  for (const f of recipeFiles) {
    const id = f.slice(0, -3);
    const md = readFileSync(code("docs/recipes/" + f), "utf8");
    const heading = /^#\s+(.+)$/m.exec(md)?.[1]?.trim() ?? id;
    const desc = firstSummaryLine(md, heading);
    cpp.push(`- [${heading}](docs/recipes/${f}): ${desc}`);
  }
  const guidesList = [];
  const optionalList = [];
  const referenceList = [];
  for (const [group, id, name, source] of pages) {
    if (id === "api" || id === "recipes" || id.startsWith("api-") || group === "Recipes") continue;
    const mdPath = route(id) + "index.md";
    const desc = pages.find(page => page[1] === id)[5] || firstSummaryLine(readFileSync(at(source), "utf8"), `${group}: ${name}`);
    const entry = `- [${name}](${mdPath}): ${desc}`;
    if (group === "Engineering record") optionalList.push(entry);
    else if (group === "Reference") referenceList.push(entry);
    else guidesList.push(entry);
  }
  llms.push("", "## Guides", ...guidesList);
  llms.push("", "## Reference", ...referenceList, ...cpp);
  llms.push("", "## Optional", ...optionalList);
  writeFileSync(output + "/llms.txt", llms.join("\n") + "\n");
}

export function collectMarkdownLinks(markdown) {
  const hrefs = [];
  for (const seg of splitFencedSegments(markdown)) {
    if (seg.code) continue;
    processProseSegment(seg.text, null, hrefs);
  }
  return hrefs;
}

// Unpacked verbatim from the pinned release archive raysynapse-<version>-web.zip under out/site/viewer/.
// Its 15 unresolved relative links (examples/* and docs/engineering/last-coal-plan.md) are repository-root provenance
// pointers from NOTICES.md rather than generated site guide copies.
export const EXCLUDED_SITE_MD = new Set(["viewer/NOTICES.md"]);

// Verify llms.txt layout, every link in llms.txt AND every relative link in every Markdown copy
// across the built site (outside EXCLUDED_SITE_MD) resolves inside output (I8, m-g).
export function validateLlmsSite(output) {
  const errors = [];
  const llmsPath = output + "/llms.txt";
  const fullPath = output + "/llms-full.txt";
  if (!existsSync(llmsPath)) return ["Missing llms.txt"];
  if (!existsSync(fullPath)) errors.push("Missing llms-full.txt");
  const llms = readFileSync(llmsPath, "utf8");
  if (llms.indexOf("](llms-typescript.txt)") > llms.indexOf("## API digest")) errors.push("llms.txt has to start with the first steps");
  if (!/^# RaySynapse\b/m.test(llms)) errors.push("llms.txt missing '# RaySynapse' title");
  if (!/^> /m.test(llms)) errors.push("llms.txt missing blockquote summary");
  if (!/^## Optional\b/m.test(llms)) errors.push("llms.txt missing '## Optional' section");
  let linkCount = 0;
  for (const [, href] of llms.matchAll(/\[[^\]]+\]\(([^)\s]+)\)/g)) {
    ++linkCount;
    if (/^https?:\/\//i.test(href)) continue;
    const cleanHref = decodeURIComponent(href.split(/[?#]/)[0]);
    const target = output + "/" + cleanHref + (cleanHref.endsWith("/") ? "index.html" : "");
    if (!existsSync(target)) errors.push(`Broken llms.txt link: ${href}`);
  }
  if (linkCount < 40) errors.push(`llms.txt has too few links (${linkCount})`);

  const mdCopies = [];
  for (const [, id] of [...pages, ["", ""]]) {
    const rel = route(id) + "index.md";
    const mdCopy = output + "/" + rel;
    if (!existsSync(mdCopy)) errors.push(`Missing plain Markdown copy: ${mdCopy}`);
    else mdCopies.push(rel);
  }
  for (const dir of ["docs/api", "docs/recipes"]) {
    const absDir = output + "/" + dir;
    if (!existsSync(absDir)) continue;
    for (const f of readdirSync(absDir)) {
      if (f.endsWith(".md")) mdCopies.push(dir + "/" + f);
    }
  }
  for (const entry of readdirSync(output, { recursive: true })) {
    const rel = String(entry).replaceAll("\\", "/");
    if (rel.endsWith(".md") && !EXCLUDED_SITE_MD.has(rel)) mdCopies.push(rel);
  }
  const uniqueCopies = [...new Set(mdCopies)];
  for (const rel of uniqueCopies) {
    const text = readFileSync(output + "/" + rel, "utf8");
    const baseDir = path.dirname(rel);
    for (const rawHref of collectMarkdownLinks(text)) {
      const href = rawHref.replace(/^<|>$/g, "");
      if (!href || /^(#|https?:|mailto:|data:)/i.test(href)) continue;
      const cleanHref = decodeURIComponent(href.split(/[?#]/)[0]);
      if (!cleanHref) continue;
      const resolvedRel = path.normalize(path.join(baseDir, cleanHref));
      if (resolvedRel.startsWith("..")) {
        errors.push(`Escaping link in ${rel}: ${href}`);
        continue;
      }
      const target = output + "/" + resolvedRel + (resolvedRel.endsWith("/") ? "index.html" : "");
      if (!existsSync(target)) errors.push(`Broken link in ${rel}: ${href} -> ${resolvedRel}`);
    }
  }
  if (existsSync(fullPath)) {
    const fullText = readFileSync(fullPath, "utf8");
    if (!fullText.includes("engine::stage::Stage")) errors.push("llms-full.txt missing API digest content");
    if (!fullText.includes("setSunCascades")) errors.push("llms-full.txt missing sun cascades recipe/digest");
  }
  return errors;
}

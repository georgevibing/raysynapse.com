// The guides. Every part looks after itself and stays away when its markup is not on the page, so the page for a lost address uses this too.
import {article} from "../design/components/article/article.client.mjs";
import {near} from "../design/components/box/near.client.mjs";
import {buttons} from "../design/components/button/button.client.mjs";
import {connected} from "../design/components/connected/connected.client.mjs";
import {contents} from "../design/components/contents/contents.client.mjs";
import {copies} from "../design/components/copy/copy.client.mjs";
import {finder} from "../design/components/finder/finder.client.mjs";
import {header} from "../design/components/header/header.client.mjs";
import {map} from "../design/components/map/map.client.mjs";
import {leavePlace, sidebar} from "../design/components/sidebar/sidebar.client.mjs";
import {snippets} from "../design/components/snippet/snippet.client.mjs";
import {tables} from "../design/components/table/table.client.mjs";
import {theme} from "../design/components/theme/theme.client.mjs";

theme();
header();
finder({leave: leavePlace});
sidebar();
contents();
connected();
map();
article();
snippets();
tables();
copies(document, {time: 200});
buttons();
near();

// The whole guide as Markdown, for a note or an assistant.
const copy = document.querySelector("#copy-page");
copy?.addEventListener("click", async () => {
  const label = copy.querySelector("span"), said = copy.parentElement.querySelector("[role=status]");
  const text = fetch("index.md").then(response => { if (!response.ok) throw new Error(response.status); return response.text(); });
  try {
    // Safari only accepts a clipboard entry that is promised during the click.
    if (globalThis.ClipboardItem) await navigator.clipboard.write([new ClipboardItem({"text/plain": text.then(value => new Blob([value], {type: "text/plain"}))})]);
    else await navigator.clipboard.writeText(await text);
    label.textContent = "Copied";
    said.textContent = "Page copied as Markdown";
  } catch { label.textContent = "Not copied"; said.textContent = "The page could not be copied. Open the Markdown link instead."; }
  clearTimeout(copy.back);
  copy.back = setTimeout(() => { label.textContent = "Copy page"; said.textContent = ""; }, 1800);
});

// The long first page moved to the examples tour. Preserve bookmarked sections.
if (/\/docs\/(?:index\.html)?$/.test(location.pathname) && ["start-your-own-game","see-what-it-can-do","play-night-shift","rescue-buoys-in-tidal-relay","open-a-model","fly-through-a-world","build-your-first-frame","add-it-to-your-project","what-the-alpha-covers"].includes(location.hash.slice(1))) {
  location.replace('tour/' + location.hash);
}

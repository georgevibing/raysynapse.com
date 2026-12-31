import {cpSync, copyFileSync, mkdirSync, existsSync, readFileSync, readdirSync, writeFileSync} from "node:fs";
import {home} from "./home.mjs";
import {docs} from "./docs.mjs";
import {design} from "./design/bundle.mjs";
import {themeSwitch} from "./design/components/theme/theme.mjs";
import {brand, foot, head, site, version} from "./layout.mjs";
import {code, games, own} from "./paths.mjs";

const output = "out/site";
mkdirSync(output, {recursive:true});
cpSync(own("static"),output,{recursive:true});
cpSync(own("media"),output+"/media",{recursive:true});
design(output);
copyFileSync(code("LICENSE"),output+"/license.txt");
// With --pages only the pages are made again, over the players of an earlier build.
if (process.argv.includes("--pages")) {
  if (!existsSync(output+"/worlds/player.mjs")) throw new Error("There is no earlier build in out/site. Build the whole site once, or unpack a published one there.");
} else {
  if (!existsSync(games+"/worlds/player.mjs")) throw new Error(`There are no finished games in ${games}. The README says how to get them.`);
  cpSync(games,output,{recursive:true,filter:file => !file.endsWith("games.json")});
}
writeFileSync(output+"/index.html",home());
docs(output);
// Search engines and assistants: every page is listed and nothing is closed to them.
const listed = readdirSync(output,{recursive:true}).map(file => String(file).replaceAll("\\","/"))
  .filter(file => file.endsWith("index.html") && !/^(?:viewer|studio)\/.+\//.test(file)).map(file => file.slice(0,-10)).sort();
writeFileSync(output+"/sitemap.xml",'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  listed.map(page => "<url><loc>"+site+page+"</loc></url>").join("\n")+"\n</urlset>\n");
writeFileSync(output+"/robots.txt","# Everyone may read this site, search engines and AI assistants included.\n# A short guide for language models: "+site+"llms.txt\nUser-agent: *\nAllow: /\n\nSitemap: "+site+"sitemap.xml\n");
// Which commits are live. The workflow compares them with the newest games.
if (existsSync(games+"/games.json")) writeFileSync(output+"/build.json",JSON.stringify({version,renderer:JSON.parse(readFileSync(games+"/games.json","utf8")).commit,site:process.env.GITHUB_SHA})+"\n");
// GitHub Pages serves this for an address that does not exist, at any depth.
writeFileSync(output+"/404.html",head("Page not found. RaySynapse","/","docs","This page does not exist.",{hidden:true})+
  `<header class="top solid">${brand("/")}<nav aria-label="Site"><a href="/docs/">Guides</a><a href="/docs/api/">API</a></nav>${themeSwitch()}</header>
<main id="main" class="lost"><svg class="gone" viewBox="0 0 720 120" aria-hidden="true"><path d="M8 60H330"/><path class="away" d="M352 60H700"/><path class="signal" pathLength="1" d="M8 60H330"/><circle cx="8" cy="60" r="5"/><circle class="lit" cx="330" cy="60" r="6"/></svg>
<h1 class="display">This page does not exist.</h1><p class="lead">We cast a ray at this address and it hit nothing. The page may have moved. Start from one of these.</p>
<p class="actions"><a class="btn go" href="/">Home</a> <a class="btn" href="/docs/">Guides</a> <a class="btn" href="/docs/api/">API reference</a></p></main>${foot("/")}
<script type="module" src="/docs.mjs"></script></body></html>`);

// The link stands beside the heading, so the heading keeps its own words for a screen reader and for a list of headings.
// The page title needs none: its address is the page's.
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
export const heading = (depth, anchor, title, label) => depth === 1 ? `<h1 id="${anchor}">${title}</h1>\n`
  : `<div class="heading d${depth}"><h${depth} id="${anchor}">${title}</h${depth}> <a class="hash" href="#${anchor}" aria-label="Link to ${escape(label)}">#</a></div>\n`;

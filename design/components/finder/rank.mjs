// Finds guides by title and section. It runs on every key press over the whole index, so all the slow work happens once.
const plain = text => text.toLowerCase();
// Words with a space before each: "StageOptions, HDR" becomes " stageoptions hdr stage options hdr", so " op" finds the start of a word.
const words = text => (' ' + text + (/[a-z][A-Z]/.test(text) ? ' ' + text.replace(/([a-z0-9])([A-Z])/g, '$1 $2') : '')).toLowerCase().replace(/[^a-z0-9]+/g, ' ');

// rows: [page title, heading, address, group for the first row of a page]
export function prepare(rows) {
  const pages = [], byPath = new Map(), vocabulary = new Set();
  for (const [title, heading, address, group] of rows) {
    const path = address.split('#')[0];
    let page = byPath.get(path);
    if (!page) {
      page = {title, path, group: group ?? '', record: Boolean(group?.startsWith('Engineering record')), low: plain(title), words: words(title), sections: []};
      byPath.set(path, page);
      pages.push(page);
    }
    page.sections.push({title: heading, address, low: plain(heading), words: words(heading), first: page.sections.length === 0});
    for (const word of (page.words + words(heading)).split(' ')) if (word.length > 3) vocabulary.add(word);
  }
  return {pages, vocabulary: [...vocabulary]};
}

// How well one text answers: the whole of it, its start, the start of its words, or somewhere inside.
function match(low, spaced, query, terms) {
  if (low === query) return 4;
  if (low.startsWith(query)) return 3;
  let level = 2;
  for (const term of terms) {
    if (spaced.includes(' ' + term)) continue;
    if (!low.includes(term)) return 0;
    level = 1;
  }
  return level;
}
const title = [0, 460, 640, 820, 1000], section = [0, 200, 340, 430, 520];

function search(index, terms, limit) {
  const query = terms.join(' '), found = [];
  for (const page of index.pages) {
    const named = title[match(page.low, page.words, query, terms)], sections = [];
    for (const entry of page.sections) {
      if (entry.first && named) continue;
      let score = section[match(entry.low, entry.words, query, terms)];
      // The words may be spread: one in the title of the guide, one in the section.
      if (!score && terms.length > 1 && terms.every(term => entry.low.includes(term) || page.low.includes(term)) && terms.some(term => entry.low.includes(term))) score = 280;
      if (score) sections.push([score - Math.min(40, entry.title.length * .5), entry]);
    }
    if (!named && !sections.length) continue;
    sections.sort((a, b) => b[0] - a[0]);
    // Guides come before logs and plans that answer equally well.
    const best = Math.max(named ? named - Math.min(40, page.title.length * .5) : 0, sections[0]?.[0] ?? 0) - (page.record ? 350 : 0);
    found.push({page, named: named > 0, score: best, sections: sections.slice(0, named ? 3 : 4).map(([, entry]) => entry)});
  }
  found.sort((a, b) => b.score - a.score);
  const shown = [];
  let count = 0;
  for (const group of found) {
    const size = group.sections.length + (group.named ? 1 : 0);
    if (count + size > limit) break;
    shown.push(group);
    count += size;
  }
  return {groups: shown, count, pages: found.length};
}

// One letter wrong, missing, extra or swapped.
export function close(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const same = (x, y) => a.slice(i + x) === b.slice(i + y);
  return same(1, 1) || same(1, 0) || same(0, 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && same(2, 2));
}

export function rank(index, text, limit = 30) {
  const terms = plain(text).trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return {groups: [], count: 0, pages: 0, terms};
  const answer = search(index, terms, limit);
  if (answer.count) return {...answer, terms};
  // Nothing: a slip of the finger is the usual reason.
  const known = term => term.length < 4 || index.vocabulary.some(word => word.startsWith(term));
  const meant = terms.map(term => known(term) ? term : index.vocabulary.find(word => close(term, word)) ?? term);
  if (meant.every((term, i) => term === terms[i])) return {...answer, terms};
  return {...search(index, meant, limit), terms: meant, meant: meant.join(' ')};
}

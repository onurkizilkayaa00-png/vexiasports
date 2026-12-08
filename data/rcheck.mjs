import { parseFeed } from './robot/lib/rss.mjs';
import { extractArticle, fetchText } from './robot/lib/util.mjs';
import { ESPN, FEEDS } from './robot/sources.mjs';
const test = async (name, url) => {
  try {
    const p = extractArticle(await fetchText(url));
    console.log('R', name, p.text.length, p.image ? 'img' : 'noimg', url.slice(0, 90));
  } catch (e) { console.log('R', name, 'ERR', e.message, url.slice(0, 90)); }
};
for (const [lg, path] of ESPN.slice(0, 3)) {
  const d = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${path}/news?limit=3`).then((r) => r.json());
  for (const a of d.articles.slice(0, 2)) await test('ESPN-' + lg, a.links?.web?.href);
}
for (const [name, feed] of FEEDS) {
  try {
    const items = parseFeed(await fetchText(feed));
    console.log('F', name, items.length, items[0]?.image ? 'img' : 'noimg');
    for (const it of items.slice(0, 2)) await test(name, it.url);
  } catch (e) { console.log('F', name, 'ERR', e.message); }
}

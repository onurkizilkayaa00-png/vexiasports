import { parseFeed } from './robot/lib/rss.mjs';
import { extractArticle, fetchText } from './robot/lib/util.mjs';
const qs = [['en','volleyball'],['en','table tennis WTT'],['en','badminton BWF'],['en','swimming'],['en','alpine skiing World Cup'],['tr','voleybol'],['tr','masa tenisi'],['tr','badminton'],['tr','yüzme'],['tr','kayak']];
for (const [l, q] of qs) {
  const mk = l === 'tr' ? '&setmkt=tr-TR&setlang=tr-TR&cc=TR' : '&setmkt=en-GB&setlang=en-GB&cc=GB';
  try {
    const x = await fetchText(`https://www.bing.com/news/search?q=${encodeURIComponent(q)}&format=rss${mk}`);
    const items = parseFeed(x);
    console.log('B', l, q, items.length, items.slice(0, 3).map((i) => (i.url || '').slice(0, 70) + ' | ' + (i.published_at || '').slice(0, 10)).join(' || '));
    const it = items.find((i) => !/haberler\.com|sondakika\.com/.test(i.url));
    if (it) { try { const p = extractArticle(await fetchText(it.url, { timeout: 12000 })); console.log('  A', p.text.length, p.image ? 'img' : 'noimg', it.url.slice(0, 80)); } catch (e) { console.log('  A ERR', e.message); } }
  } catch (e) { console.log('B ERR', l, q, e.message); }
}

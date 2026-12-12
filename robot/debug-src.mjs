import { FEEDS } from './sources.mjs';
import { parseFeed } from './lib/rss.mjs';
import { fetchText } from './lib/util.mjs';
for (const [name, feed, lang] of FEEDS.filter((f) => f[2] === 'tr')) {
  try {
    const it = parseFeed(await fetchText(feed));
    const hit = it.filter((x) => /kas[ıi]mpa[sş]a|erzurum|k[öo]ln|leipzig/i.test(x.title + x.description));
    console.log('FEED', name, 'öge', it.length, 'ilk', (it[0]?.published_at || '').slice(0, 16), 'son', (it.at(-1)?.published_at || '').slice(0, 16), 'isabet', hit.length, hit.slice(0, 2).map((x) => `${x.title} @${x.published_at}`).join(' || '));
  } catch (e) { console.log('FEED', name, 'HATA', e.message); }
}
const x = await fetchText('https://www.bing.com/news/search?q=Erzurum+Kasimpasa&format=rss&setmkt=tr-TR&setlang=tr-TR&cc=TR').catch((e) => 'HATA ' + e.message);
const it = typeof x === 'string' && x.startsWith('HATA') ? [] : parseFeed(x);
console.log('BING', typeof x === 'string' ? x.slice(0, 40) : '', it.length, it.slice(0, 4).map((q) => `${q.title} @${q.published_at} ${(q.url.match(/url=([^&]+)/) || [])[1]?.slice(0, 60)}`).join(' || '));

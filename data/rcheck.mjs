import { stripTags } from './robot/lib/util.mjs';
const d = await fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/eng.1/news?limit=4').then((r) => r.json());
for (const a of d.articles) {
  const api = a.links?.api?.self?.href;
  if (!api) { console.log('R noapi', a.headline); continue; }
  const j = await fetch(api).then((r) => r.json()).catch((e) => ({ e: e.message }));
  const h = j.headlines?.[0] || {};
  console.log('R', a.headline.slice(0, 50), api.slice(0, 70), stripTags(h.story || '').length, (h.images || []).length, j.e || '');
}

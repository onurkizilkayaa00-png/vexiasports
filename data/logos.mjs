import { writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('data/logos', { recursive: true });
const paths = ['soccer/eng.1','soccer/uefa.champions','soccer/fra.1','soccer/ger.1','soccer/tur.1','basketball/nba','soccer/esp.1','soccer/ita.1','soccer/uefa.europa','soccer/uefa.europa.conf','soccer/por.1','soccer/ned.1','hockey/nhl','football/nfl'];
for (const p of paths) {
  const d = await (await fetch(`https://site.api.espn.com/apis/site/v2/sports/${p}/scoreboard`)).json().catch(() => null);
  const logos = d?.leagues?.[0]?.logos || [];
  for (const [i, l] of logos.entries()) {
    console.log(p, i, (l.rel || []).join(','), l.href, l.width, l.height);
    try { const b = Buffer.from(await (await fetch(l.href)).arrayBuffer()); writeFileSync(`data/logos/${p.replace('/', '_')}_${i}.png`, b); } catch {}
  }
}
// Trendyol Süper Lig logosu (Wikipedia)
const w = await (await fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&piprop=original&titles=S%C3%BCper_Lig', { headers: { 'user-agent': 'VexiaSportsBot/1.0 (https://thevexia.com)' } })).json().catch(() => null);
console.log('wiki', JSON.stringify(Object.values(w?.query?.pages || {}).map((x) => x.original)));
const f = await (await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srsearch=Trendyol%20S%C3%BCper%20Lig%20logo', { headers: { 'user-agent': 'VexiaSportsBot/1.0 (https://thevexia.com)' } })).json().catch(() => null);
console.log('commons', JSON.stringify((f?.query?.search || []).map((x) => x.title)));

import { writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('data/logos', { recursive: true });
const H = { 'user-agent': 'VexiaSportsBot/1.0 (https://thevexia.com)' };
const t = await (await fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/tur.1/teams')).json();
for (const { team } of t.sports[0].leagues[0].teams) if (/galatasaray/i.test(team.displayName)) console.log('GS', team.id, JSON.stringify(team.logos?.map((l) => [l.href, l.rel])));
const f = await (await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=20&srsearch=Galatasaray%20logo%20star', { headers: H })).json();
console.log('commons', JSON.stringify((f?.query?.search || []).map((x) => x.title)));
const w = await (await fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&piprop=original&titles=Galatasaray_S.K._(football)', { headers: H })).json();
console.log('wiki', JSON.stringify(Object.values(w?.query?.pages || {}).map((x) => x.original)));
const w2 = await (await fetch('https://tr.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&piprop=original&titles=Galatasaray_(futbol_tak%C4%B1m%C4%B1)', { headers: H })).json();
console.log('wikitr', JSON.stringify(Object.values(w2?.query?.pages || {}).map((x) => x.original)));
for (const [k, u] of [['en', Object.values(w?.query?.pages || {})[0]?.original?.source], ['tr', Object.values(w2?.query?.pages || {})[0]?.original?.source]]) {
  if (!u) continue;
  const thumb = u.includes('.svg') ? `https://commons.wikimedia.org/wiki/Special:FilePath/${decodeURIComponent(u.split('/').pop())}?width=500` : u;
  const r = await fetch(thumb, { headers: H }); console.log(k, r.status, r.url);
  if (r.ok) writeFileSync(`data/logos/gs_${k}.png`, Buffer.from(await r.arrayBuffer()));
}

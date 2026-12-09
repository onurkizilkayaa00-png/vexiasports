import { buildHeadline } from './hl/headline.ts';
import { POPULAR } from './hl/news.ts';
import { teamImages } from './robot/lib/teamimg.mjs';
import { closeUp, findPhotos, bestImage } from './robot/lib/image.mjs';
const U = process.env.SUPABASE_URL.replace(/\/+$/, ''), K = process.env.SUPABASE_SECRET_KEY;
const H = 3600000;
const trDay = (t) => new Date(t + 3 * H).toISOString().slice(0, 10).replace(/-/g, '');
const SITE = 'https://site.api.espn.com/apis/site/v2/sports';
const LGS = [['soccer/uefa.champions', 'Champions League'], ['soccer/uefa.europa', 'Europa League'], ['soccer/uefa.europa.conf', 'Conference League']];
const games = [];
for (const [p, label] of LGS) for (const d of [-1, 0, 1]) {
  const j = await fetch(`${SITE}/${p}/scoreboard?dates=${trDay(Date.now() + d * 24 * H)}`).then((r) => r.json()).catch(() => ({}));
  for (const e of j.events || []) {
    const c = e.competitions[0];
    games.push({ id: e.id, lg: label, state: e.status.type.state, date: e.date, path: p, teams: c.competitors.map((x) => ({ name: x.team.displayName, abbr: x.team.abbreviation, raw: x.team })) });
  }
}
console.log('games', games.length, games.map((g) => `${g.lg[0]} ${g.state} ${g.date} ${g.teams.map((t) => t.name).join('-')}`).join('\n'));
for (const lang of ['tr', 'en']) {
  const rows = await fetch(`${U}/rest/v1/sport_news?select=*&lang=eq.${lang}&order=published_at.desc&limit=220`, { headers: { apikey: K, Authorization: `Bearer ${K}` } }).then((r) => r.json());
  const own = rows.filter((r) => r.image && POPULAR[lang].includes(r.lg || '')).map((r) => ({
    heroOk: r.hero_ok !== false, flash: !!r.flash, match: /#(final|ev-)/.test(r.source_url), preview: /#preview/.test(r.source_url), src: r.source_url,
    title: r.title, desc: r.summary, img: r.image, url: r.slug, league: r.league, lg: r.lg || '', date: r.published_at,
  }));
  for (const [label, at] of [['NOW', Date.now()], ['19:00', Date.parse(new Date(Date.now() + 3 * H).toISOString().slice(0, 10) + 'T19:00:00+03:00')]]) {
    const real = Date.now; Date.now = () => at;
    const { hero, sub } = buildHeadline(lang, own, games);
    Date.now = real;
    console.log(`\n===== ${lang} ${label} hero ${hero.length}`);
    hero.forEach((s, i) => console.log(`${i + 1}. [${s.lg}${s.flash ? ' F' : ''}${s.heroOk ? '' : ' x'}] ${s.title}`));
    console.log(`--- sub ${sub.length}`);
    sub.forEach((s, i) => console.log(`${i + 1}. [${s.lg}] ${s.title}`));
  }
}
console.log('\n===== image checks');
for (const lang of ['en']) {
  const rows = await fetch(`${U}/rest/v1/sport_news?select=title,image,lg&lang=eq.en&lg=in.(nba,nhl)&order=published_at.desc&limit=6`, { headers: { apikey: K, Authorization: `Bearer ${K}` } }).then((r) => r.json());
  for (const r of rows) { const c = await closeUp((r.image || '').split('#')[0]); console.log(JSON.stringify({ t: r.title.slice(0, 50), lg: r.lg, img: r.image, ...c })); }
}
console.log('\n===== findPhotos');
for (const q of ['Real Betis Como', 'Slovan Bratislava Shakhtar Donetsk', 'Brooklyn Nets New Orleans Pelicans', 'Denver Nuggets Golden State Warriors', 'Kyrgios to return from doping ban at Melbourne Premier League']) { const f = await findPhotos(q, 'en'); console.log(q, f); console.log(JSON.stringify(await bestImage([], [q], 'en'))); }
const t0 = await fetch(`${SITE}/soccer/uefa.champions/teams/244/news?limit=10`).then((r) => r.json()).catch((e) => ({ e: e.message }));
console.log('team news sample', JSON.stringify(t0).slice(0, 1500));
console.log('\n===== team images');
for (const g of games.filter((g) => /Betis|Bratislava|Como|Shakhtar|Arsenal|Real Madrid/.test(g.teams.map((t) => t.name).join(' ')) && g.state === 'pre'))
  for (const t of g.teams) console.log(t.name, (await teamImages(SITE, g.path, t.raw)).join(' | '));

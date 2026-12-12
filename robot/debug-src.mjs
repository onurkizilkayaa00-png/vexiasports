import { findMatchSources } from './lib/matchsrc.mjs';
import { pickCleanImage } from './lib/vision.mjs';
import { fetchText, extractArticle } from './lib/util.mjs';
const games = [['soccer/tur.1', 'GS', 'tr'], ['soccer/eng.1', 'MC', 'en']];
for (const [path, id, lang] of games) {
  let ev = id;
  if (ev === 'GS' || ev === 'MC') {
    const sb = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${path}/scoreboard?dates=20261212`).then((r) => r.json()).catch(() => ({}));
    ev = (sb.events || []).find((e) => e.status?.type?.completed && (id === 'GS' ? /Galatasaray/i : /Manchester City|Liverpool/i).test(JSON.stringify(e.competitions?.[0]?.competitors?.map((c) => c.team?.displayName))))?.id;
  }
  if (ev === 'GS' || ev === 'MC') { console.log(path, 'maç yok'); continue; }
  const sum = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${path}/summary?event=${ev}`).then((r) => r.json());
  const comp = sum.header.competitions[0];
  const teams = [...comp.competitors].sort((a, b) => (a.homeAway === 'home' ? 0 : 1) - (b.homeAway === 'home' ? 0 : 1));
  const sc = [Number(teams[0].score), Number(teams[1].score)];
  console.log('==', lang, teams.map((t) => t.team.displayName + ' ' + t.score).join(' - '), comp.date);
  const srcs = await findMatchSources({ teams, lang, kind: 'final', kickoff: comp.date, score: sc });
  console.log('bulunan kaynak:', srcs.length, srcs.slice(0, 4).map((x) => x.rank + ' ' + x.title).join(' || '));
  for (const it of srcs.slice(0, 3)) {
    let imgs = [it.image];
    try { const p = extractArticle(await fetchText(it.url)); imgs = [p.image, ...imgs]; console.log(' -', it.source, '|', it.title, '|', it.published_at, '| metin', p.text.length); } catch (e) { console.log(' -', it.source, it.title, 'açılmadı', e.message); }
    const log = {};
    const pick = await pickCleanImage(imgs, log);
    console.log('   foto:', pick.image.slice(0, 110) || 'YOK', pick.heroOk, JSON.stringify((log.photoRejected || []).map((x) => x.replace(/^.*?u=/, 'u=').slice(0, 230))));
  }
}

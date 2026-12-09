// Maç haberleri (flaş): biten maçların sonucu ve maç içindeki önemli anlar.
//  - Maç bitince: sonuç haberi (futbol: İngilizce + Türkçe; NBA/NFL: İngilizce)
//  - Maç içinde: kırmızı kart (İngilizce + Türkçe); Avrupa kupalarında Türk takımının golü (Türkçe)
// Bilgiler ESPN'in maç özetinden (skor, goller, kartlar, istatistikler) gelir; yapay zekâ bunlardan haber yazar.
import { chatJSON } from './ai.mjs';
import { stripTags } from './util.mjs';
import { pickImage } from './image.mjs';
import { makeRow, save } from './save.mjs';
import { SYSTEM } from './general.mjs';

const SITE = 'https://site.api.espn.com/apis/site/v2/sports';
/* [ESPN yolu, lig anahtarı, Türkçe sonuç haberi yazılsın mı] */
export const MATCH_LEAGUES = [
  ['soccer/uefa.champions', 'ucl', true], ['soccer/uefa.europa', 'uel', true], ['soccer/uefa.europa.conf', 'uecl', true],
  ['soccer/tur.1', 'sl', true], ['soccer/eng.1', 'pl', true], ['soccer/esp.1', 'la', true], ['soccer/ita.1', 'sa', true],
  ['soccer/ger.1', 'bl', true], ['soccer/fra.1', 'l1', true], ['basketball/nba', 'nba', false], ['football/nfl', 'nfl', false],
];
const TURKISH = /Galatasaray|Fenerbah|Be[sş]ikta|Trabzon|Ba[sş]ak[sş]ehir|Samsunspor|G[oö]ztepe|Kas[ıi]mpa[sş]a|Rizespor|Konyaspor|Alanyaspor|Antalyaspor|Sivasspor|Kayserispor|Ey[uü]pspor|Gaziantep|Kocaelispor|Karag[uü]mr[uü]k|Gen[cç]lerbirli/i;

/** bu turda yazılması gereken maç olayları (yazılmış olanlar hariç) */
export async function matchJobs(doneUrls, log) {
  const jobs = [];
  await Promise.all(
    MATCH_LEAGUES.map(async ([path, lg, trFinal]) => {
      let sb;
      try {
        sb = await fetch(`${SITE}/${path}/scoreboard`).then((r) => r.json());
      } catch {
        return;
      }
      for (const e of sb.events || []) {
        const st = e.status?.type?.state;
        const soccer = path.startsWith('soccer/');
        const ended = st === 'post' && e.status?.type?.completed && Date.now() - Date.parse(e.date) < 6 * 3600000;
        if (st !== 'in' && !ended) continue;
        const web = (e.links || []).find((l) => /match|game/.test(l.href) && !/report|stats/.test(l.href))?.href || `https://www.espn.com/${path.split('/')[0]}/match/_/gameId/${e.id}`;
        const base = web.split('#')[0];
        const names = (e.competitions?.[0]?.competitors || []).map((c) => c.team?.displayName || '').join(' ');
        if (ended) {
          if (!doneUrls.has(`${base}#final`)) jobs.push({ kind: 'final', lang: 'en', path, lg, id: e.id, url: `${base}#final`, prio: 1 });
          if (trFinal && !doneUrls.has(`${base}#final-tr`)) jobs.push({ kind: 'final', lang: 'tr', path, lg, id: e.id, url: `${base}#final-tr`, prio: TURKISH.test(names) ? 0 : 1 });
        }
        if (st === 'in' && soccer) {
          // maç içi: kırmızı kart ve (Avrupa kupalarında) Türk takımı golü
          let sum;
          try {
            sum = await fetch(`${SITE}/${path}/summary?event=${e.id}`).then((r) => r.json());
          } catch {
            continue;
          }
          for (const k of sum.keyEvents || []) {
            const t = k.type?.type || '';
            const red = /red-card/.test(t);
            const trGoal = k.scoringPlay && lg !== 'sl' && /uefa/.test(path) && TURKISH.test(names);
            if (!red && !trGoal) continue;
            if (red && !doneUrls.has(`${base}#ev-${k.id}`)) jobs.push({ kind: 'event', lang: 'en', path, lg, id: e.id, ev: k.id, url: `${base}#ev-${k.id}`, prio: 0 });
            if (!doneUrls.has(`${base}#ev-${k.id}-tr`) && (red || trGoal)) jobs.push({ kind: 'event', lang: 'tr', path, lg, id: e.id, ev: k.id, url: `${base}#ev-${k.id}-tr`, prio: 0 });
          }
        }
      }
    })
  );
  log.matchJobs = jobs.length;
  return jobs.sort((a, b) => a.prio - b.prio);
}

const statLine = (t) => {
  const m = Object.fromEntries((t.statistics || []).map((x) => [x.name, x.displayValue]));
  const keys = ['possessionPct', 'totalShots', 'shotsOnTarget', 'wonCorners', 'yellowCards', 'redCards', 'fieldGoalPct', 'threePointFieldGoalPct', 'totalRebounds', 'assists', 'turnovers', 'totalYards', 'netPassingYards', 'rushingYards'];
  return `${t.team?.displayName}: ` + keys.filter((k) => m[k] != null).map((k) => `${k}=${m[k]}`).join(', ');
};

export async function writeMatch(job, deadline, log) {
  const sum = await fetch(`${SITE}/${job.path}/summary?event=${job.id}`).then((r) => r.json());
  const comp = sum.header?.competitions?.[0] || {};
  const teams = (comp.competitors || []).sort((a) => (a.homeAway === 'home' ? -1 : 1));
  if (teams.length !== 2) return null;
  const league = sum.header?.league?.name || job.lg;
  const score = `${teams[0].team.displayName} ${teams[0].score ?? '?'} - ${teams[1].score ?? '?'} ${teams[1].team.displayName}`;
  const events = (sum.keyEvents || [])
    .filter((k) => k.scoringPlay || /red-card|yellow-card|penalty|own-goal|substitution/.test(k.type?.type || ''))
    .filter((k) => !/substitution/.test(k.type?.type || ''))
    .map((k) => `${k.clock?.displayValue || ''} ${k.text || k.shortText || k.type?.text}`.trim());
  const leaders = (sum.leaders || []).flatMap((t) => (t.leaders || []).slice(0, 3).map((l) => `${t.team?.displayName} ${l.displayName}: ${(l.leaders || [])[0]?.athlete?.displayName} ${(l.leaders || [])[0]?.displayValue}`)).slice(0, 8);
  const stats = (sum.boxscore?.teams || []).map(statLine);
  const recap = sum.article?.story ? stripTags(sum.article.story).slice(0, 3000) : '';
  const venue = sum.gameInfo?.venue?.fullName || '';
  const ev = job.kind === 'event' ? (sum.keyEvents || []).find((k) => k.id === job.ev) : null;
  const status = comp.status?.type?.detail || comp.status?.type?.shortDetail || '';

  const facts = `Competition: ${league}
Match: ${score} (home team first)
Status: ${job.kind === 'final' ? 'FULL TIME' : `IN PLAY (${status})`}
Venue: ${venue}
Key events so far:
${events.join('\n') || '-'}
${leaders.length ? `Leaders:\n${leaders.join('\n')}` : ''}
${stats.length ? `Team stats:\n${stats.join('\n')}` : ''}
${recap ? `ESPN match report (use only as background, write in your own words):\n${recap}` : ''}`;

  const L = job.lang === 'tr' ? 'Turkish' : 'English';
  const task =
    job.kind === 'final'
      ? `Write a match report for the final result.`
      : `BREAKING: write a short flash story about this moment: "${ev?.clock?.displayValue || ''} ${ev?.text || ev?.shortText || ''}". Say clearly that the match is still being played and give the current score.`;
  const user = `${facts}

${task} Use only the facts above; do not invent quotes, players or numbers. Write in ${L}${job.lang === 'tr' ? ' (team names as commonly written in Turkish media, e.g. "Bayern Münih", "Galatasaray")' : ''}. Answer as JSON:
{"title": "headline in ${L}, 45-75 characters, include the teams${job.kind === 'final' ? ' and the score' : ''}", "summary": "3 or 4 sentences, 60-90 words, the key facts first", "body": ["${job.kind === 'final' ? '4 to 6' : '2 to 3'} paragraphs, each 2-4 sentences"]}`;

  // görsel: maç raporunun fotoğrafı → maçla ilgili haberlerin fotoğrafları → stadyum
  const cands = [
    ...(sum.article?.images || []).map((i) => i.url),
    ...(sum.news?.articles || []).slice(0, 4).flatMap((a) => (a.images || []).filter((i) => !/espnmedia|dm_/.test(i.url)).map((i) => i.url)),
    ...(sum.gameInfo?.venue?.images || []).map((i) => i.href),
  ];
  const { image, heroOk } = await pickImage(cands);
  const o = await chatJSON({ system: SYSTEM[job.lang], user, maxTokens: job.kind === 'final' ? 1800 : 900, deadline });
  if (!o?.title || !o?.summary || !Array.isArray(o.body) || !o.body.length) return log.skipped++, null;
  const row = makeRow({ lang: job.lang, title: o.title, summary: o.summary, body: o.body, image: image || teams[0].team.logo, heroOk: !!image && heroOk, flash: true, lg: job.lg, source: 'ESPN', url: job.url });
  await save(row);
  log.written.push(`${job.lang} · FLAŞ ${job.kind} · ${row.title}`);
  return row;
}

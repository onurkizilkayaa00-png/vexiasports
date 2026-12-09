// Maç haberleri (flaş): biten maçların sonucu ve maç içindeki önemli anlar.
//  - Maç bitince: sonuç haberi (futbol: İngilizce + Türkçe; NBA/NFL: İngilizce)
//  - Maç içinde: kırmızı kart (İngilizce + Türkçe); Avrupa kupalarında Türk takımının golü (Türkçe)
// Bilgiler ESPN'in maç özetinden (skor, goller, kartlar, istatistikler) gelir; yapay zekâ bunlardan haber yazar.
import { chatJSON } from './ai.mjs';
import { stripTags } from './util.mjs';
import { bestImage, pickImage } from './image.mjs';
import { teamImages, teamWords } from './teamimg.mjs';
import { makeRow, save } from './save.mjs';
import { SYSTEM, fixTrTitle } from './general.mjs';

const SITE = 'https://site.api.espn.com/apis/site/v2/sports';
/* [ESPN yolu, lig anahtarı, Türkçe sonuç haberi yazılsın mı] */
export const MATCH_LEAGUES = [
  ['soccer/uefa.champions', 'ucl', true], ['soccer/uefa.europa', 'uel', true], ['soccer/uefa.europa.conf', 'uecl', true],
  ['soccer/tur.1', 'sl', true], ['soccer/eng.1', 'pl', true], ['soccer/esp.1', 'la', true], ['soccer/ita.1', 'sa', true],
  ['soccer/ger.1', 'bl', true], ['soccer/fra.1', 'l1', true], ['basketball/nba', 'nba', false], ['football/nfl', 'nfl', false],
];
const BIG4 = /Galatasaray|Fenerbah|Be[sş]ikta|Trabzon/i;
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
        const soon = st === 'pre' && Date.parse(e.date) - Date.now() < 8 * 3600000 && Date.parse(e.date) > Date.now();
        if (st !== 'in' && !ended && !soon) continue;
        const web = (e.links || []).find((l) => /match|game/.test(l.href) && !/report|stats/.test(l.href))?.href || `https://www.espn.com/${path.split('/')[0]}/match/_/gameId/${e.id}`;
        const base = web.split('#')[0];
        const names = (e.competitions?.[0]?.competitors || []).map((c) => c.team?.displayName || '').join(' ');
        // maç öncesi (başlamaya 8 saatten az kala): Şampiyonlar Ligi'nin bütün maçları, diğer Avrupa kupalarında ve ligde 4 büyük
        if (soon && soccer && (path === 'soccer/uefa.champions' || BIG4.test(names))) {
          if (!doneUrls.has(`${base}#preview-tr`)) jobs.push({ kind: 'preview', lang: 'tr', path, lg, id: e.id, url: `${base}#preview-tr`, prio: BIG4.test(names) ? 1 : 2 });
          if (path === 'soccer/uefa.champions' && !doneUrls.has(`${base}#preview`)) jobs.push({ kind: 'preview', lang: 'en', path, lg, id: e.id, url: `${base}#preview`, prio: 2 });
        }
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
  // ev sahibi önce (önceki sıralama hatalıydı: tek parametreli karşılaştırma takımları karıştırabiliyordu)
  const teams = [...(comp.competitors || [])].sort((a, b) => (a.homeAway === 'home' ? 0 : 1) - (b.homeAway === 'home' ? 0 : 1));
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

  // sonuç kesin olarak hesaplanır; başlık bununla çelişirse düzeltilir (ör. berabere biten maça "yendi" yazılmaz)
  const s1 = Number(teams[0].score), s2 = Number(teams[1].score);
  const hn = teams[0].team.displayName, an = teams[1].team.displayName;
  const draw = job.kind === 'final' && s1 === s2;
  const winner = s1 > s2 ? hn : s2 > s1 ? an : '';
  const result = job.kind !== 'final' ? '' : draw ? `DRAW ${s1}-${s2} (nobody won; do NOT write that a team beat/defeated the other)` : `${winner} WON ${Math.max(s1, s2)}-${Math.min(s1, s2)} against ${winner === hn ? an : hn}`;
  const kick = new Date(comp.date || sum.header?.competitions?.[0]?.date || Date.now());
  // başlama saati: Türkçe haberde yalnızca Türkiye saati, İngilizce haberde yalnızca İngiltere saati
  const kickTr = job.lang === 'tr'
    ? `${kick.toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', weekday: 'long', hour: '2-digit', minute: '2-digit' })} (Türkiye saati)`
    : `${kick.toLocaleString('en-GB', { timeZone: 'Europe/London', weekday: 'long', hour: '2-digit', minute: '2-digit' })} (UK time)`;
  const form = (sum.lastFiveGames || []).map((t) => `${t.team?.displayName}: ${(t.events || []).map((g) => g.gameResult).join('')}`).filter((x) => /[WDL]/.test(x));
  const h2h = (sum.headToHeadGames || []).flatMap((t) => (t.events || []).slice(0, 5).map((g) => `${g.gameDate?.slice(0, 10)} ${g.atVs || ''} ${g.opponent?.displayName || ''} ${g.homeTeamScore ?? ''}-${g.awayTeamScore ?? ''} (${g.gameResult || ''})`)).slice(0, 5);
  const groupRows = (sum.standings?.groups || []).flatMap((g) => (g.standings?.entries || []).map((e) => `${e.team}: ${(e.stats || []).map((x) => `${x.abbreviation || x.name}=${x.displayValue}`).join(' ')}`)).slice(0, 40);

  const facts = `Competition: ${league}
Match: ${job.kind === 'preview' ? `${hn} vs ${an} (home team first)` : `${score} (home team first)`}
Status: ${job.kind === 'final' ? 'FULL TIME' : job.kind === 'preview' ? `NOT STARTED — kick-off ${kickTr}` : `IN PLAY (${status})`}
${result ? `RESULT: ${result}` : ''}
${job.kind === 'preview' && form.length ? `Recent form (W/D/L, latest last):\n${form.join('\n')}` : ''}
${job.kind === 'preview' && h2h.length ? `Head to head:\n${h2h.join('\n')}` : ''}
${job.kind === 'preview' && groupRows.length ? `Table:\n${groupRows.join('\n')}` : ''}
Venue: ${venue}
Key events so far:
${events.join('\n') || '-'}
${leaders.length ? `Leaders:\n${leaders.join('\n')}` : ''}
${stats.length ? `Team stats:\n${stats.join('\n')}` : ''}
${recap ? `ESPN match report (use only as background, write in your own words):\n${recap}` : ''}`;

  const L = job.lang === 'tr' ? 'Turkish' : 'English';
  const task =
    job.kind === 'final'
      ? `Write a match report for the final result. The headline MUST agree with RESULT${draw ? ' (it was a draw)' : ''}; a lively headline is welcome (e.g. a player who starred), but never wrong about who won.`
      : job.kind === 'preview'
      ? `Write a match preview for today's game: what is at stake, recent form, head-to-head and the table. Mention the kick-off time exactly as given in the facts (one time zone only; never mention any other country's time). Do not invent line-ups or injuries.`
      : `BREAKING: write a short flash story about this moment: "${ev?.clock?.displayValue || ''} ${ev?.text || ev?.shortText || ''}". Say clearly that the match is still being played and give the current score.`;
  const user = `${facts}

${task} Use only the facts above; do not invent quotes, players or numbers. Write in ${L}${job.lang === 'tr' ? ' (team names as commonly written in Turkish media, e.g. "Bayern Münih", "Galatasaray")' : ''}. Answer as JSON:
{"title": "headline in ${L}, 45-75 characters, natural ${L} (no English words in a Turkish headline), include the teams${job.kind === 'final' ? ' and the score' : ''}", "summary": "3 or 4 sentences, 60-90 words, the key facts first", "body": ["${job.kind === 'final' ? '4 to 6' : '2 to 3'} paragraphs, each 2-4 sentences"]}`;

  // görsel: maç raporunun fotoğrafı → maçla ilgili haberlerin fotoğrafları → stadyum
  // görsel yalnızca bu maçtan ya da bu iki takımdan (ilgisiz maç fotoğrafı kullanılmaz):
  // maç raporu → takımların kendi haber fotoğrafları (ev sahibi, deplasman) → stadyum
  const cands = [
    ...(sum.article?.images || []).map((i) => i.url),
    ...(await teamImages(SITE, job.path, teams[0]?.team)),
    ...(await teamImages(SITE, job.path, teams[1]?.team)),
  ];
  // uygun fotoğraf yoksa iki takımın gerçek fotoğrafı aranır; o da yoksa stadyum
  const tn = (i) => teams[i]?.team?.displayName || '';
  // arama sonucunda haberin başlığında iki takımın da adı geçmeli (başka maçın / takımın fotoğrafı gelmesin)
  let { image, heroOk } = await bestImage(cands, [`${tn(0)} ${tn(1)}`, `${tn(0)} vs ${tn(1)}`], 'en', [teamWords(teams[0]?.team), teamWords(teams[1]?.team)]);
  if (!heroOk) {
    const v = await pickImage((sum.gameInfo?.venue?.images || []).map((i) => i.href));
    if (v.heroOk || !image) ({ image, heroOk } = v);
  }
  const o = await chatJSON({ system: SYSTEM[job.lang], user, maxTokens: job.kind === 'event' ? 900 : 1800, deadline });
  if (!o?.title || !o?.summary || !Array.isArray(o.body) || !o.body.length) return log.skipped++, null;
  if (job.lang === 'tr') o.title = await fixTrTitle(o.title, o.summary, deadline, log, true);
  // sonuç kontrolü: başlık ya da özet sonuçla çelişiyorsa kesin bilgilerle düzeltilir (Türkçe düzeltmeden SONRA)
  if (job.kind === 'final') {
    const WIN = /(?<!\p{L})(yendi|mağlup etti|galip geldi|kazandı|devirdi|beat|beats|defeat|defeats|won|wins|victory|edge|edges|sink|sinks|stun|stuns|thrash|thrashes|rout|routs|zafer)(?!\p{L})/iu;
    const DRAWW = /(?<!\p{L})(berabere|beraberlik|puanları paylaş|draw|draws|drew|stalemate|level)(?!\p{L})/iu;
    const bad = (t) => (draw ? WIN.test(t) && !DRAWW.test(t) : DRAWW.test(t) && !WIN.test(t));
    if (bad(o.title)) {
      o.title = job.lang === 'tr'
        ? draw ? `${hn} ile ${an} ${s1}-${s2} berabere kaldı` : `${winner}, ${winner === hn ? an : hn} karşısında ${Math.max(s1, s2)}-${Math.min(s1, s2)} kazandı`
        : draw ? `${hn} and ${an} draw ${s1}-${s2}` : `${winner} beat ${winner === hn ? an : hn} ${Math.max(s1, s2)}-${Math.min(s1, s2)}`;
      log.fixed = (log.fixed || 0) + 1;
    }
  }
  const row = makeRow({ lang: job.lang, title: o.title, summary: o.summary, body: o.body, image: image || teams[0].team.logo, heroOk: !!image && heroOk, flash: job.kind !== 'preview', lg: job.lg, source: 'ESPN', url: job.url });
  await save(row);
  log.written.push(`${job.lang} · ${job.kind === 'preview' ? 'MAÇ ÖNCESİ' : 'FLAŞ ' + job.kind} · ${row.title}`);
  return row;
}

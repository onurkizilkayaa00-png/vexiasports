// Yazılmış haberlerin denetimi (elle: GitHub > Actions > Sports news robot > audit = true)
//  1) Maç sonucu haberleri: başlık sonuçla çelişiyorsa (berabere maça "yendi" gibi) ESPN'deki kesin sonuçla düzeltilir
//  2) Türkçe başlıklar: İngilizce kelime kalmış / bozuk görünenler yeniden yazılır
//  3) Haber sayılmayan içerik (köşe yazarı derlemeleri, basın özetleri) kaldırılır
//  4) Aynı haberin kopyaları kaldırılır (yenisi silinir)
import { db } from './lib/db.mjs';
import { initModels } from './lib/ai.mjs';
import { fixTrTitle } from './lib/general.mjs';
import { closeUp, pickImage, bestImage, LOGO_URL } from './lib/image.mjs';
import { teamImages, teamWords } from './lib/teamimg.mjs';
import { extractArticle, fetchText } from './lib/util.mjs';
import { similarity, tokens } from './lib/util.mjs';
import { NOT_NEWS } from './sources.mjs';
import { MATCH_LEAGUES } from './lib/matches.mjs';

const log = { finalsChecked: 0, finalsFixed: [], titlesFixed: [], removed: [], errors: [] };
const since = new Date(Date.now() - 4 * 86400000).toISOString();
const rows = await db.select(`sport_news?select=id,lang,title,summary,body,lg,source_url,image,created_at&created_at=gte.${since}&order=created_at.asc&limit=3000`);
log.imagesFixed = [];
await initModels().catch(() => {});
const deadline = Date.now() + 22 * 60000;

// tek seferlik: önceki denetimde yanlışlıkla değişen maç öncesi haberin başlığını geri al ("routine" kelimesi "rout" sanılmıştı)
for (const r of rows.filter((x) => x.title === 'Manchester United and RB Leipzig draw 1-1' && !/#final/.test(x.source_url) && /routine|pre-?match/i.test(x.summary || ''))) {
  await db.update(`sport_news?id=eq.${r.id}`, { title: 'Pochettino says United will keep pre-match routine ahead of Leipzig clash' }).catch(() => {});
  r.title = 'Pochettino says United will keep pre-match routine ahead of Leipzig clash';
  log.finalsFixed.push('geri alındı: Pochettino / United maç öncesi haberi');
}

// 1) maç sonuçları
const WIN = /(?<!\p{L})(yendi|mağlup etti|galip geldi|kazandı|devirdi|beat|beats|defeat|defeats|won|wins|victory|edge|edges|sink|sinks|stun|stuns|thrash|thrashes|rout|routs|zafer)(?!\p{L})/iu;
const DRAWW = /(?<!\p{L})(berabere|beraberlik|puanları paylaş|draw|draws|drew|stalemate|level)(?!\p{L})/iu;
for (const r of rows.filter((x) => /#final/.test(x.source_url))) {
  const id = r.source_url.match(/gameId\/(\d+)/)?.[1];
  const path = MATCH_LEAGUES.find(([, lg]) => lg === r.lg)?.[0];
  if (!id || !path) continue;
  try {
    const sum = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${path}/summary?event=${id}`).then((x) => x.json());
    const t = [...(sum.header?.competitions?.[0]?.competitors || [])].sort((a, b) => (a.homeAway === 'home' ? 0 : 1) - (b.homeAway === 'home' ? 0 : 1));
    if (t.length !== 2) continue;
    log.finalsChecked++;
    const s1 = Number(t[0].score), s2 = Number(t[1].score), hn = t[0].team.displayName, an = t[1].team.displayName;
    const draw = s1 === s2, winner = s1 > s2 ? hn : an, loser = s1 > s2 ? an : hn;
    const bad = draw ? WIN.test(r.title) && !DRAWW.test(r.title) : DRAWW.test(r.title) && !WIN.test(r.title);
    if (!bad) continue;
    const title = r.lang === 'tr'
      ? draw ? `${hn} ile ${an} ${s1}-${s2} berabere kaldı` : `${winner}, ${loser} karşısında ${Math.max(s1, s2)}-${Math.min(s1, s2)} kazandı`
      : draw ? `${hn} and ${an} draw ${s1}-${s2}` : `${winner} beat ${loser} ${Math.max(s1, s2)}-${Math.min(s1, s2)}`;
    await db.update(`sport_news?id=eq.${r.id}`, { title });
    log.finalsFixed.push(`${r.title}  →  ${title}`);
    r.title = title;
  } catch (e) {
    log.errors.push(`final ${r.id}: ${e.message.slice(0, 120)}`);
  }
}

// 1b) maç sonucundan söz eden diğer haberler: başlıkta iki takım geçiyorsa sonuçla çelişme kontrolü
{
  const ymd = (k) => new Date(Date.now() + 3 * 3600000 + k * 86400000).toISOString().slice(0, 10).replace(/-/g, '');
  const games = [];
  for (const [path] of MATCH_LEAGUES.filter(([p]) => p.startsWith('soccer/')))
    for (const k of [-2, -1, 0]) {
      try {
        const d = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${path}/scoreboard?dates=${ymd(k)}`).then((x) => x.json());
        for (const e of d.events || []) {
          if (e.status?.type?.state !== 'post') continue;
          const c = [...(e.competitions?.[0]?.competitors || [])].sort((a, b) => (a.homeAway === 'home' ? 0 : 1) - (b.homeAway === 'home' ? 0 : 1));
          if (c.length !== 2) continue;
          const names = (x) => [x.team?.displayName, x.team?.shortDisplayName, x.team?.abbreviation?.length >= 3 ? x.team.abbreviation : '', ...(x.team?.displayName || '').split(/\s+/).filter((w) => w.length >= 5)].filter(Boolean).map((n) => n.toLowerCase());
          games.push({ date: e.date, h: c[0].team.displayName, a: c[1].team.displayName, s1: Number(c[0].score), s2: Number(c[1].score), hn: names(c[0]), an: names(c[1]) });
        }
      } catch {
        /* */
      }
    }
  for (const r of rows.filter((x) => !/#final/.test(x.source_url))) {
    const t = r.title.toLowerCase();
    // yalnızca maç başladıktan sonra yazılmış haberler (maç öncesi haberler "yenmek istiyor" gibi ifadeler içerebilir)
    const g = games.find((g) => Date.parse(r.created_at) > Date.parse(g.date) + 90 * 60000 && g.hn.some((n) => t.includes(n)) && g.an.some((n) => t.includes(n)));
    if (!g) continue;
    const draw = g.s1 === g.s2;
    const bad = draw ? WIN.test(r.title) && !DRAWW.test(r.title) : DRAWW.test(r.title) && !WIN.test(r.title);
    if (!bad) continue;
    const winner = g.s1 > g.s2 ? g.h : g.a, loser = g.s1 > g.s2 ? g.a : g.h;
    const title = r.lang === 'tr'
      ? draw ? `${g.h} ile ${g.a} ${g.s1}-${g.s2} berabere kaldı` : `${winner}, ${loser} karşısında ${Math.max(g.s1, g.s2)}-${Math.min(g.s1, g.s2)} kazandı`
      : draw ? `${g.h} and ${g.a} draw ${g.s1}-${g.s2}` : `${winner} beat ${loser} ${Math.max(g.s1, g.s2)}-${Math.min(g.s1, g.s2)}`;
    try {
      await db.update(`sport_news?id=eq.${r.id}`, { title });
      log.finalsFixed.push(`${r.title}  →  ${title}`);
      r.title = title;
    } catch (e) {
      log.errors.push(`fix ${r.id}: ${e.message.slice(0, 120)}`);
    }
  }
}

// 3) haber sayılmayan içerik
for (const r of rows.filter((x) => NOT_NEWS.test(x.title))) {
  try {
    await db.remove(`sport_news?id=eq.${r.id}`);
    log.removed.push(`haber değil: ${r.title}`);
    r.gone = true;
  } catch (e) {
    log.errors.push(`remove ${r.id}: ${e.message.slice(0, 120)}`);
  }
}

// 4) kopyalar (aynı dilde, 2 gün içinde, çok benzer başlık; maç haberleri hariç)
const kept = [];
for (const r of rows.filter((x) => !x.gone && !/#(final|ev-|preview)/.test(x.source_url))) {
  const tk = tokens(r.title);
  const dup = kept.find((k) => k.lang === r.lang && Math.abs(Date.parse(k.created_at) - Date.parse(r.created_at)) < 2 * 86400000 && similarity(k.tk, tk) >= 0.8);
  if (dup) {
    try {
      await db.remove(`sport_news?id=eq.${r.id}`);
      log.removed.push(`kopya: ${r.title}  (= ${dup.title})`);
      r.gone = true;
    } catch (e) {
      log.errors.push(`dup ${r.id}: ${e.message.slice(0, 120)}`);
    }
  } else kept.push({ ...r, tk });
}

// 0) İngilizce haberlerde Türkiye saati, Türkçe haberlerde İngiltere saati olmaz
log.timeFixed = [];
const fixTime = (t, lang) =>
  lang === 'en'
    ? String(t || '')
        .replace(/(\d{1,2}[:.]\d{2})\s*(?:\(?\s*)?Turkey time\s*\(\s*(\d{1,2}[:.]\d{2})\s*UK time\s*\)/gi, '$2 UK time')
        .replace(/\s*\((\d{1,2}[:.]\d{2})\s*Turkey time\)/gi, '')
        .replace(/(\d{1,2}[:.]\d{2})\s*UK time\s*\(\s*\d{1,2}[:.]\d{2}\s*Turkey time\s*\)/gi, '$1 UK time')
        .replace(/(\d{1,2})[:.](\d{2})\s*Turkey time/gi, (_, h, m) => `${String((Number(h) + 21) % 24).padStart(2, '0')}:${m} UK time`)
    : String(t || '').replace(/\s*\(\s*(?:İngiltere|UK) saati(?:yle)?\s*\d{1,2}[:.]\d{2}\s*\)/gi, '').replace(/\s*\(\s*\d{1,2}[:.]\d{2}\s*(?:İngiltere|UK) saati(?:yle)?\s*\)/gi, '');
for (const r of rows) {
  const s2 = fixTime(r.summary, r.lang), b2 = fixTime(r.body, r.lang);
  if (s2 !== (r.summary || '') || b2 !== (r.body || '')) {
    await db.update(`sport_news?id=eq.${r.id}`, { summary: s2, body: b2 }).catch((e) => log.errors.push(`time ${r.id}: ${e.message.slice(0, 80)}`));
    r.summary = s2;
    log.timeFixed.push(r.title);
  }
}

// 5) görseller: logo / yer tutucu (CBS logosu, yan yana takım logoları), kafa (yakın çekim), bulanık ve açılmayan görseller
//    gerçek fotoğrafla değiştirilir. Maç haberlerinde yalnızca o maçın / o takımların fotoğrafı. En yeni haberler önce.
for (const r of [...rows].reverse().filter((x) => !x.gone)) {
  if (Date.now() > deadline - 6 * 60000) break;
  try {
    const isMatch = /#(final|preview|ev-)/.test(r.source_url);
    const raw = (r.image || '').split('#')[0];
    const c = raw && !LOGO_URL.test(raw) ? await closeUp(raw) : { failed: true };
    if (c && !c.failed && !c.graphic && !c.close) continue; // görsel iyi
    let cands = [], queries = [r.title];
    if (isMatch) {
      const id = r.source_url.match(/gameId\/(\d+)/)?.[1];
      const path = MATCH_LEAGUES.find(([, lg]) => lg === r.lg)?.[0];
      if (!id || !path) continue;
      const sum = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${path}/summary?event=${id}`).then((x) => x.json());
      const teams = sum.header?.competitions?.[0]?.competitors || [];
      cands = [...(sum.article?.images || []).map((i) => i.url), ...(teams[0] ? await teamImages('https://site.api.espn.com/apis/site/v2/sports', path, teams[0].team) : []), ...(teams[1] ? await teamImages('https://site.api.espn.com/apis/site/v2/sports', path, teams[1].team) : [])];
      const tn = (i) => teams[i]?.team?.displayName || '';
      queries = [`${tn(0)} ${tn(1)}`, `${tn(0)} vs ${tn(1)}`];
      var must = [teamWords(teams[0]?.team), teamWords(teams[1]?.team)];
      var venue = (sum.gameInfo?.venue?.images || []).map((i) => i.href);
    } else {
      const page = extractArticle(await fetchText(r.source_url.split('#')[0], { timeout: 12000 }).catch(() => ''));
      cands = [page.image];
    }
    let best = await bestImage(cands, queries, isMatch ? 'en' : r.lang, isMatch ? must : null);
    if (!best.heroOk && isMatch && venue?.length) {
      const v = await pickImage(venue);
      if (v.heroOk || !best.image) best = v;
    }
    const bad = !c || c.failed || c.graphic;
    // yalnızca daha iyi bir görsel bulunduysa değiştirilir (kafa fotoğrafı ancak net bir fotoğrafla değişir)
    if (best.image && best.image.split('#')[0] !== raw && (best.heroOk || bad)) {
      await db.update(`sport_news?id=eq.${r.id}`, { image: best.image, hero_ok: best.heroOk });
      log.imagesFixed.push(`${bad ? 'logo/kırık' : 'kafa'}: ${r.title}`);
    } else if (bad && !best.image) log.errors.push(`görsel bulunamadı: ${r.title}`);
  } catch (e) {
    log.errors.push(`img ${r.id}: ${e.message.slice(0, 100)}`);
  }
}

// 2) Türkçe başlıklar
for (const r of rows.filter((x) => !x.gone && x.lang === 'tr')) {
  if (Date.now() > deadline) break;
  try {
    const t = await fixTrTitle(r.title, r.summary, deadline, {}, Date.now() - Date.parse(r.created_at) < 2 * 86400000);
    if (t !== r.title) {
      await db.update(`sport_news?id=eq.${r.id}`, { title: t });
      log.titlesFixed.push(`${r.title}  →  ${t}`);
    }
  } catch (e) {
    log.errors.push(`title ${r.id}: ${e.message.slice(0, 120)}`);
  }
}
console.log(JSON.stringify(log, null, 2));

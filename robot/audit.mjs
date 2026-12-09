// Yazılmış haberlerin denetimi (elle: GitHub > Actions > Sports news robot > audit = true)
//  1) Maç sonucu haberleri: başlık sonuçla çelişiyorsa (berabere maça "yendi" gibi) ESPN'deki kesin sonuçla düzeltilir
//  2) Türkçe başlıklar: İngilizce kelime kalmış / bozuk görünenler yeniden yazılır
//  3) Haber sayılmayan içerik (köşe yazarı derlemeleri, basın özetleri) kaldırılır
//  4) Aynı haberin kopyaları kaldırılır (yenisi silinir)
import { db } from './lib/db.mjs';
import { initModels, chatJSON } from './lib/ai.mjs';
import { fixTrTitle } from './lib/general.mjs';
import { closeUp, bestImage, subjectPhoto, LOGO_URL } from './lib/image.mjs';
import { matchImage } from './lib/matchimg.mjs';
import { extractArticle, fetchText } from './lib/util.mjs';
import { similarity, tokens } from './lib/util.mjs';
import { NOT_NEWS } from './sources.mjs';
import { MATCH_LEAGUES } from './lib/matches.mjs';

const log = { finalsChecked: 0, finalsFixed: [], titlesFixed: [], removed: [], errors: [] };
const since = new Date(Date.now() - Number(process.env.AUDIT_DAYS || 4) * 86400000).toISOString();
const rows = await db.select(`sport_news?select=id,lang,title,summary,body,lg,source_url,image,hero_ok,created_at&created_at=gte.${since}&order=created_at.asc&limit=3000`);
log.imagesFixed = [];
await initModels().catch(() => {});
const deadline = Date.now() + Number(process.env.AUDIT_MIN || 22) * 60000;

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

// 3) haber sayılmayan içerik — SİLME YOK: yalnızca ALLOW_DELETE=1 verilirse (kullanıcı onayıyla) silinir; site bu içerikleri zaten göstermez
const ALLOW_DELETE = process.env.ALLOW_DELETE === '1';
for (const r of rows.filter((x) => ALLOW_DELETE && NOT_NEWS.test(x.title))) {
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
  if (dup && !ALLOW_DELETE) { r.gone = true; continue; } // kopya: silinmez, yalnızca bu denetimde atlanır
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

// 6) maç önü başlıkları: aynı gecenin maçlarına aynı kalıp başlık atılmışsa ("X evinde Y'yi ağırlıyor", "X Host Y") farklı başlıklarla yeniden yazılır
log.retitled = [];
if (process.env.RETITLE === '1')
  for (const lang of ['tr', 'en']) {
    const prev = rows.filter((r) => !r.gone && r.lang === lang && /#preview/.test(r.source_url) && Date.now() - Date.parse(r.created_at) < 20 * 3600000);
    const done = [];
    for (const r of prev) {
      if (Date.now() > deadline - 20 * 60000) break;
      const others = prev.filter((x) => x !== r).map((x) => x.title);
      const o = await chatJSON({
        system: lang === 'tr' ? 'Sen deneyimli bir Türk spor editörüsün. Doğal, akıcı Türkçe başlıklar yazarsın.' : 'You are an experienced sports editor writing sharp English headlines.',
        user: `Rewrite the headline of this ${lang === 'tr' ? 'Turkish' : 'English'} match preview. Use ONLY facts in the summary.\nCurrent headline: ${r.title}\nSummary: ${r.summary}\n\nOther match previews published tonight (your headline MUST be built differently from all of these: different structure, different verb, a specific angle such as a star player, a streak, the table, a coach or the head-to-head; never use ${lang === 'tr' ? '"ağırlıyor", "kritik", "mücadele", "eşleşme", "karşı karşıya", "koz paylaşacak"' : '"host", "hosts", "clash", "showdown", "face", "faces"'}):\n${[...done, ...others].map((t) => '- ' + t).join('\n')}\n\nName both teams. 45-75 characters. Read naturally to a fan: never paste raw form strings (W-D-L letters), never build it around the stadium name, never predict or state a result for a match not yet played, no semicolons. Answer as JSON: {"title": "..."}`,
        maxTokens: 300,
        deadline,
      }).catch(() => null);
      let t = (o?.title || '').trim();
      if (!t || t.length < 25) continue;
      if (lang === 'tr') t = await fixTrTitle(t, r.summary, deadline, {}, true);
      await db.update(`sport_news?id=eq.${r.id}`, { title: t });
      log.retitled.push(`${r.title}  →  ${t}`);
      r.title = t;
      done.push(t);
    }
  }

// 5) görseller (en yeni haberler önce):
//    - maç haberleri: her zaman yeniden seçilir → iki takımdan birinin güncel fotoğrafı (Türkçede Türk takımı)
//    - diğer haberler: logo / grafik / kelle / bulanık / açılmayan görsel gerçek fotoğrafla değiştirilir
//    - fotoğraf iyi ise yalnızca manşet kesim noktası (#fy) yeni yönteme göre güncellenir (kafalar kesilmesin)
const espnSum = {};
for (const r of [...rows].reverse().filter((x) => !x.gone)) {
  if (Date.now() > deadline - 4 * 60000) break;
  try {
    const isMatch = /#(final|preview|ev-)/.test(r.source_url);
    const raw = (r.image || '').split('#')[0];
    const c = raw && !LOGO_URL.test(raw) ? await closeUp(raw) : { failed: true };
    const good = c && !c.failed && !c.graphic && !c.close && !c.weak;
    let best = null;
    if (isMatch) {
      const id = r.source_url.match(/gameId\/(\d+)/)?.[1];
      const path = MATCH_LEAGUES.find(([, lg]) => lg === r.lg)?.[0];
      if (id && path) {
        const key = `${id}-${r.lang}-${/#preview/.test(r.source_url) ? 'p' : 'f'}`;
        if (!espnSum[key]) {
          const sum = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${path}/summary?event=${id}`).then((x) => x.json());
          const teams = [...(sum.header?.competitions?.[0]?.competitors || [])].sort((a, b) => (a.homeAway === 'home' ? 0 : 1) - (b.homeAway === 'home' ? 0 : 1));
          espnSum[key] = teams.length === 2 ? { sum, teams } : null;
        }
        // fotoğraf başlığın öznesi olan takımdan (her haberin kendi başlığına göre)
        best = espnSum[key] ? await matchImage(espnSum[key].sum, espnSum[key].teams, r.lang, /#preview/.test(r.source_url) ? 'preview' : 'final', r.title) : null;
      }
    } else if (process.env.SUBJECT === '1' && Date.now() - Date.parse(r.created_at) < 40 * 3600000) {
      // haberin öznesinin (başlıktaki kişi / takım) fotoğrafı: Raphinha haberinde Raphinha
      best = await subjectPhoto(r.title, r.lang, r.lg);
      if (!best.heroOk && !good) {
        const page = extractArticle(await fetchText(r.source_url.split('#')[0], { timeout: 12000 }).catch(() => ''));
        best = await bestImage([page.image], [r.title], r.lang);
      }
    } else if (!good) {
      const page = extractArticle(await fetchText(r.source_url.split('#')[0], { timeout: 12000 }).catch(() => ''));
      best = await bestImage([page.image], [r.title], r.lang);
    }
    const bad = !c || c.failed || c.graphic;
    if (best?.image && best.image.split('#')[0] !== raw && (best.heroOk || bad)) {
      await db.update(`sport_news?id=eq.${r.id}`, { image: best.image, hero_ok: best.heroOk });
      log.imagesFixed.push(`${isMatch ? 'maç' : bad ? 'logo/kırık' : 'kelle'}: ${r.title}`);
    } else if (c && !c.failed && raw) {
      // aynı fotoğraf: kesim noktası ve manşet uygunluğu yeni ölçüme göre
      const img = `${raw}#fy=${c.fy}`;
      const ok = good;
      if (img !== r.image || ok !== (r.hero_ok !== false)) await db.update(`sport_news?id=eq.${r.id}`, { image: img, hero_ok: ok });
      if (bad) log.errors.push(`görsel bulunamadı: ${r.title}`);
    } else if (bad) {
      // daha iyisi bulunamadı: logo / grafik görsel manşete ve alt manşete girmesin
      if (r.hero_ok !== false) await db.update(`sport_news?id=eq.${r.id}`, { hero_ok: false });
      log.errors.push(`görsel bulunamadı: ${r.title}`);
    }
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

// Vexia Sports haber robotu. GitHub Actions saatte bir çalıştırır (.github/workflows/robot.yml).
// Elle: GitHub > Actions > "Sports news robot" > Run workflow
//
// Akış: kaynakları oku -> daha önce yazılmamış haberleri seç -> kaynak sayfasından metin ve görsel al
//       -> yapay zekâ kendi cümleleriyle başlık, özet ve tam metin yazar -> Supabase'e kaydet.
//
// Gizli anahtarlar (GitHub > Settings > Secrets and variables > Actions):
//   SUPABASE_URL, SUPABASE_SECRET_KEY, GROQ_API_KEY
//
// Seçenekler: --per=4 (her dilde kaç haber), --minutes=8, --lang=en|tr (tek dil), --dry (kaydetmeden yazdır)

import { db } from './lib/db.mjs';
import { initModels, usage, chatJSON } from './lib/ai.mjs';
import { parseFeed } from './lib/rss.mjs';
import { extractArticle, fetchText, hoursAgo, similarity, slugify, stripTags, tokens } from './lib/util.mjs';
import { BLOCKED, ESPN, FEEDS, LEAGUES } from './sources.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const PER = Math.max(1, Math.min(20, Number(args.per || 4)));
const deadline = Date.now() + Number(args.minutes || 8) * 60000;
const DRY = 'dry' in args;
const LANGS = args.lang ? [args.lang] : ['en', 'tr'];
const log = { feeds: 0, failed: [], candidates: {}, written: [], skipped: 0, errors: [] };

/* ---------------------------------------------------------------- toplama */
async function espnItems() {
  const out = [];
  await Promise.all(
    ESPN.map(async ([lg, path]) => {
      try {
        // ESPN'in herkese açık API'si (sitenin de kullandığı) — robot kimliği yerine standart istek
        const d = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${path}/news?limit=12`).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); });
        for (const a of d.articles || []) {
          const url = a.links?.web?.href;
          if (!url || !a.headline || a.type === 'Media' || /\/video\/|live-updates|transfer-rumors/.test(url)) continue;
          out.push({
            lang: 'en', lg, source: 'ESPN', url, api: a.links?.api?.self?.href, title: a.headline, description: a.description || '',
            image: a.images?.find((i) => (i.width || 0) >= 600)?.url || a.images?.[0]?.url || '', published_at: a.published,
          });
        }
        log.feeds++;
      } catch (e) {
        log.failed.push(`ESPN ${lg}: ${e.message}`);
      }
    })
  );
  return out;
}

async function rssItems() {
  const out = [];
  await Promise.all(
    FEEDS.filter(([, , l]) => LANGS.includes(l)).map(async ([name, feed, lang]) => {
      try {
        const items = parseFeed(await fetchText(feed));
        out.push(...items.slice(0, 25).map((it) => ({ ...it, lang, source: name })));
        log.feeds++;
      } catch (e) {
        log.failed.push(`${name}: ${e.message}`);
      }
    })
  );
  return out;
}

/* ---------------------------------------------------------------- yazım */
const SYSTEM = {
  en: 'You are a sports journalist at Vexia Sports. You write original English news stories in your own words from the source material you are given. Never copy sentences from the source. Do not invent facts, quotes, scores or numbers that are not in the source. Plain, clear, neutral language.',
  tr: 'Vexia Sports\'ta çalışan bir spor muhabirisin. Sana verilen kaynak metinden kendi cümlelerinle özgün Türkçe haber yazarsın. Kaynaktan cümle kopyalama. Kaynakta olmayan bilgi, alıntı, skor ya da sayı uydurma. Sade, anlaşılır, tarafsız ve doğru Türkçe kullan.',
};

function prompt(it, text) {
  const keys = Object.entries(LEAGUES).map(([k, v]) => `${k} (${v})`).join(', ');
  const L = it.lang === 'tr' ? 'Turkish' : 'English';
  return `Source: ${it.source}
Original headline: ${it.title}
Summary from feed: ${it.description}
Article text:
${text}

Write the story in ${L}. Answer as JSON:
{
 "title": "headline in ${L}, 45-75 characters, no clickbait, no ALL CAPS",
 "summary": "2-3 sentences (220-380 characters) giving the key facts",
 "body": ["4 to 7 paragraphs in ${L}, each 2-4 sentences, telling the full story with context; do not repeat the summary word for word"],
 "lg": "one key from this list that best fits the story: ${keys}",
 "ok": true
}
If the article text is not a real news story (an advert, a list of links, a video page with no text, a live blog with no story), answer {"ok": false}.`;
}

async function writeOne(it) {
  // kaynak sayfasından paragraf metni ve büyük görsel
  let page = { image: '', description: '', text: '' };
  try {
    if (it.api) {
      // ESPN haber sayfaları metni betikle yükler; metin ESPN'in içerik API'sinden alınır
      const j = await fetch(it.api).then((r) => r.json());
      const h = j.headlines?.[0] || {};
      page = { image: h.images?.find((i) => (i.width || 0) >= 900)?.url || '', description: h.description || '', text: stripTags(h.story || '').slice(0, 4000) };
    } else page = extractArticle(await fetchText(it.url, { timeout: 12000 }));
  } catch {
    /* sayfa açılmadıysa akıştaki bilgiyle yetin */
  }
  const text = page.text || '';
  if (text.length < 500) {
    log.skipped++;
    return null; // tam metin yazacak kadar bilgi yok
  }
  const image = (page.image || it.image || '').replace(/^http:/, 'https:');
  if (!image) {
    log.skipped++;
    return null;
  }
  const o = await chatJSON({ system: SYSTEM[it.lang], user: prompt(it, text), maxTokens: 2200, deadline });
  if (!o || o.ok === false || !o.title || !o.summary || !Array.isArray(o.body) || o.body.length < 3) {
    log.skipped++;
    return null;
  }
  const lg = it.lg || (LEAGUES[o.lg] ? o.lg : 'other');
  const title = String(o.title).trim();
  return {
    lang: it.lang,
    slug: `${slugify(title, 70)}-${Date.now().toString(36).slice(-5)}`,
    title,
    summary: String(o.summary).trim(),
    body: o.body.map((p) => String(p).trim()).filter(Boolean).join('\n\n'),
    image,
    lg,
    league: LEAGUES[lg],
    source_name: it.source,
    source_url: it.url,
    published_at: new Date().toISOString(),
  };
}

/* ---------------------------------------------------------------- ana akış */
async function main() {
  if (!DRY && !db.configured()) throw new Error('SUPABASE_URL / SUPABASE_SECRET_KEY tanımlı değil');
  await initModels();
  const all = [...(LANGS.includes('en') ? await espnItems() : []), ...(await rssItems())].filter(
    (it) => it.url && !BLOCKED.test(it.url) && !/\/live\/|\/picture\/|\/video\/|\/gallery\//.test(it.url) && (!it.published_at || hoursAgo(it.published_at) < 30)
  );

  for (const lang of LANGS) {
    // daha önce yazılanlar: aynı adres ya da çok benzeyen başlık tekrar yazılmaz
    const recent = DRY ? [] : await db.select(`sport_news?select=title,source_url&lang=eq.${lang}&order=published_at.desc&limit=400`);
    const done = new Set(recent.map((r) => r.source_url));
    const seenTok = recent.map((r) => tokens(r.title));
    // aynı turdaki kopyalar (iki akışta aynı haber) ve yazılmışlar elenir; en yeniler önce
    const pool = all
      .filter((it) => it.lang === lang && !done.has(it.url))
      .sort((a, b) => (b.published_at || '').localeCompare(a.published_at || ''));
    const picked = [];
    const usedSrc = {};
    for (const it of pool) {
      const tk = tokens(it.title);
      if (seenTok.some((t) => similarity(t, tk) >= 0.6)) continue;
      // kaynak / lig çeşitliliği: aynı kaynaktan bir turda en fazla 2
      const key = it.lg || it.source;
      if ((usedSrc[key] || 0) >= 2) continue;
      picked.push(it);
      seenTok.push(tk);
      usedSrc[key] = (usedSrc[key] || 0) + 1;
    }
    log.candidates[lang] = picked.length;

    let n = 0;
    for (const it of picked) {
      if (n >= PER || Date.now() > deadline - 60000) break;
      try {
        const row = await writeOne(it);
        if (!row) continue;
        if (DRY) console.log(JSON.stringify(row, null, 1));
        else await db.insert('sport_news', row, { returning: false, upsertOn: 'source_url', ignoreDuplicates: true });
        log.written.push(`${lang} · ${row.league} · ${row.title}`);
        n++;
      } catch (e) {
        log.errors.push(`${it.source}: ${e.message.slice(0, 160)}`);
        if (/zaman doldu|tüm modeller sınırda/.test(e.message)) break;
      }
    }
  }
}

main()
  .catch((e) => log.errors.push(`HATA: ${e.message}`))
  .finally(() => {
    console.log(JSON.stringify({ ...log, ai: usage }, null, 2));
    if (log.errors.some((e) => e.startsWith('HATA'))) process.exitCode = 1;
  });

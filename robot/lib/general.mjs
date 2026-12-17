// Genel haberler: kaynakları oku -> yazılmamışları seç -> kaynak metniyle yapay zekâya yazdır.
import { chatJSON } from './ai.mjs';
import { parseFeed } from './rss.mjs';
import { decodeEntities, extractArticle, fetchText, hoursAgo, similarity, stripTags, tokens } from './util.mjs';
import { pickCleanImage, usedImages, imgKey } from './vision.mjs';
import { makeRow, save } from './save.mjs';
import { BIG4, BIG_BASKET, BIG_CLUBS, BIG_VOLLEY, BING, BLOCKED, ESPN, FEEDS, HERO_LG, HERO_TITLE, LEAGUES, NOT_NEWS, SEO_NEWS, TR_FROM_EN } from '../sources.mjs';

// Tam haber robot tarafından yazılmaz (Groq hakkı): kaynak metin işaretle saklanır, ilk okuyucu tıklayınca site yazar ve kaydeder (app/_lib/newsBody.ts)
export const BODY_MARK = '\u0001SRC\u0001';
export const SYSTEM = {
  en: 'You are a sports journalist at Vexia Sports. You write original English news stories in your own words from the source material you are given. Never copy sentences from the source. Do not invent facts, quotes, scores or numbers that are not in the source. Plain, clear, neutral language. If a small club beats a big club, make the big club the subject of the headline and stress the surprise (e.g. "Bayern stunned by Sparta Prague"). Never reverse what a person said: praise stays praise, criticism stays criticism; if unsure, stay general.',
  // Türkçe: thevexia'nın haber yazma talimatı (İngilizce, kısa kurallar; Türkçe "doğal olarak, kelimesi kelimesine çeviri değil" yazılır). Uzun Türkçe kural listesi kaldırıldı.
  tr: 'You are the sports desk of Vexia Sports, a fast, accurate sports news site with a young audience.\nRules you must follow:\n- Use ONLY facts found in the sources provided. Never invent names, numbers, quotes, dates or events.\n- Write in your own words. Do not copy sentences from the sources.\n- Keep the certainty of claims: keep "alleged", "reportedly", "according to" when the source uses them.\n- Be clear, lively and engaging for young readers, but never clickbait, never misleading, never sensational.\n- Neutral, precise language. No opinions.\n- If a small club beats a big club, make the big club the subject of the headline. Never reverse what a person said: praise stays praise, criticism stays criticism.\n- Respond with a single JSON object only, no extra text.',
};

/* ---------------------------------------------------------------- Türkçe yazım kuralları (spor muhabiri üslubu) */
export const TR_STYLE = `

TÜRKÇE YAZIM KURALLARI (hepsine uy):
1) Veri listesini cümleye çevirme; olayı bir Türk spor gazetecisi gibi anlat. Her cümlenin öznesi ve yüklemi olsun.
2) Kartlar: "Lucas Torreira sarı kart gördü", "Kaan Ayhan sarı kartla cezalandırıldı", "Torreira ve Ayhan sarı kart gördü". ASLA "Sarı kartlar X ve Y'dan geldi" yazma. Kırmızı kart: "X kırmızı kartla oyundan atıldı".
3) Goller: "X gol attı", "X'in golüyle", "X penaltıdan fileleri havalandırdı", "ilk yarıyı 2-0 önde kapattı". Gol "geldi / yapıldı" diye yazılmaz.
4) İstatistik: "topla oynama %74", "30 şut çekti, 8'i isabetli oldu", "7 korner kullandı". "Topa sahip olma oranı", "şut sayısı gerçekleştirdi" gibi çeviri kalıpları yok.
5) Yedek ve çift anlatım yasak: "mağlup olarak yenildi", "mağlubiyet yaşadı", "yenilgi yaşadı", "galibiyet elde etti", "sürpriz bir yenilgi aldı", "beklenmedik bir mağlubiyet yaşadı" YAZMA. Bunların yerine "yenildi", "kazandı", "yendi", "sahadan 1-4 mağlup ayrıldı" gibi tek ve doğal fiil kullan. Başlık "X, Y'ye 1-4 yenildi" ya da "X, Y'yi 3-0 yendi" kalıbında olsun (ek doğru: Köln'e, Leipzig'i).
6) "ile sonuçlandı", "gerçekleştirdi", "elde etti", "yaşadı", "sergiledi" fiillerini gereksiz yere kullanma; "oynadı", "kazandı", "attı" gibi sade fiiller yaz.
7) Kaynakta olmayan skor, isim, dakika, alıntı ve sayı yazma; verilen sayıları aynen koru.`;
// İkinci "Türkçe editör" geçişi (fixTrText / fixTrTitle) kapalı: thevexia metni tek seferde yazar, üstüne ikinci kez yeniden yazdırmaz.
// Geri açmak için true yap.
const TR_EDIT = false;

// Kadın / genç / alt takım haberleri erkek A takımı haberiyle karıştırılmaz (farklı maç: saat, stat, kadro bilgisi karışır)
export const VARIANT = /kad[ıi]n|women|(^|[^a-z0-9])u-?(1[5-9]|2[0-3])(?![0-9])|gen[çc]ler|akademi|reserve|youth|\bA2\b/i;
// Türkçe haberlerin fotoğrafı yalnızca bu iki kaynaktan alınır ve kontrolsüz kullanılır (kullanıcı kararı)
const TRUSTED_SRC = /^(Sözcü|TRT Spor)$/;
const variant = (x) => VARIANT.test(`${x.title} ${x.url || ''}`);
// Başka kaynakla birleştirme: başlıkta büyük takım adı geçiyorsa diğer haber de AYNI takımları anmalı (başka maçın haberi / fotoğrafı karışmasın)
const sameTeams = (o, it) => { const a = teamsIn(it.title).sort().join(), b = teamsIn(o.title).sort().join(); return a === b; };

// Fotoğraf haberin öznesi olan takımınsa kullanılır: başlıkta önce geçen büyük takım özne; dosya adında yalnızca başka büyük takımın adı geçen fotoğraf atılır
const TEAMS = [['galatasaray', /galatasaray/], ['fenerbahce', /fenerbahce/], ['besiktas', /besiktas/], ['trabzonspor', /trabzonspor/]];
const foldTr = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
const teamsIn = (s) => { const f = foldTr(s); return TEAMS.filter(([, re]) => re.test(f)).map(([k]) => k); };
const subjectTeam = (title) => { const f = foldTr(title); const hit = TEAMS.map(([k, re]) => [k, f.search(re)]).filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1])[0]; return hit ? hit[0] : ''; };

// Bilinen model yazım hataları (yalnızca kesin olanlar)
export const trFix = (t) => String(t ?? '').replace(/Trendiyol/g, 'Trendyol').replace(/Trab(?=Trabzonspor)/g, '');

/* ---------------------------------------------------------------- toplama */
export async function collect(langs, log, maxHours = 30) {
  // Türkçe için de ESPN gerekir (Şampiyonlar Ligi, NBA vb. Türkçe yazılır)
  const needEspn = langs.includes('en') || langs.includes('tr');
  const out = [];
  const jobs = [];
  if (needEspn)
    for (const [lg, path] of ESPN)
      jobs.push(
        fetch(`https://site.api.espn.com/apis/site/v2/sports/${path}/news?limit=12`)
          .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
          .then((d) => {
            for (const a of d.articles || []) {
              const url = a.links?.web?.href;
              if (!url || !a.headline || a.type === 'Media' || /\/video\/|live-updates|transfer-rumors/.test(url)) continue;
              out.push({ lang: 'en', lg, source: 'ESPN', url, api: a.links?.api?.self?.href, title: a.headline, description: a.description || '', image: a.images?.find((i) => (i.width || 0) >= 600)?.url || '', published_at: a.published });
            }
          })
          .catch((e) => log.failed.push(`ESPN ${lg}: ${e.message}`))
      );
  for (const [name, feed, lang, lg] of FEEDS)
    if (langs.includes(lang) || (lg && langs.includes('tr')))
      jobs.push(
        fetchText(feed)
          .then((x) => out.push(...parseFeed(x).slice(0, 25).map((it) => ({ ...it, lang, source: name, ...(lg ? { lg } : {}) }))))
          .catch((e) => log.failed.push(`${name}: ${e.message}`))
      );
  // Bing Haberler (küçük branşlar) — yalnızca spor siteleri
  const SPORT_HOST = /spor|sport|espn|bbc\.|skysports|eurosport|olymp|insidethegames|fivb|cev\.eu|volley|voleybol|ittf|tabletennis|masatenisi|bwf|badminton|fis-ski|skiing|kayak|swim|yuzme|worldaquatics|aquatics|tvf\.org|tmtf|tbf\.org|reuters|apnews|theguardian|tff\.org|trtspor|aspor|ntvspor|fanatik|fotomac|sporx|ajansspor|marca|lequipe/i;
  // Bing Haberler (küçük branşlar): bağlantı Bing yönlendirmesi; gerçek adres url= parametresinde
  for (const [lang, q, lg] of BING)
    if (langs.includes(lang))
      jobs.push(
        fetchText(`https://www.bing.com/news/search?q=${encodeURIComponent(q)}&format=rss${lang === 'tr' ? '&setmkt=tr-TR&setlang=tr-TR&cc=TR' : '&setmkt=en-GB&setlang=en-GB&cc=GB'}`)
          .then((x) =>
            out.push(
              ...parseFeed(x).slice(0, 12).map((it) => {
                const real = decodeURIComponent((it.url || '').match(/[?&]url=([^&]+)/)?.[1] || '') || it.url;
                let host = 'Haber';
                try { host = new URL(real).hostname.replace(/^www\./, ''); } catch { /* */ }
                return { ...it, url: real, lang, lg, source: host };
              }).filter((it) => SPORT_HOST.test(it.source))
            )
          )
          .catch((e) => log.failed.push(`Bing ${q}: ${e.message}`))
      );
  await Promise.all(jobs);
  return out.filter((it) => it.url && !BLOCKED.test(it.url) && !/\/live\/|\/picture\/|\/pictures\/|\/video\/|\/videos\/|\/gallery|\/galleries|galeri|slideshow|in-pictures|photo-?gallery|\/photos?\/|live-blog|liveblog/i.test(it.url) && (!it.published_at || hoursAgo(it.published_at) < maxHours));
}

/* aday grupları: sırayla birer haber alınır ki manşet tek konuya boğulmasın */
/* ligi belli olmayan (RSS) haberin hangi büyük ligden olduğunu başlığından tahmin eder: yalnızca sıraya koymak için (asıl lig haber yazılırken belirlenir) */
const GUESS = [
  ['la', /La ?Liga|Real Madrid|Barcelona|Bar[cç]a|Atl[eé]tico|Sevilla|Villarreal|Real Sociedad|Athletic Club|Valencia|Girona|Real Betis|Yamal|Vin[ií]cius|Bellingham|Celta Vigo|Osasuna|Getafe/i],
  ['bl', /Bundesliga|Bayern|Dortmund|Leverkusen|Leipzig|Eintracht|Stuttgart|Freiburg|Wolfsburg|Gladbach|Union Berlin|Werder|Hoffenheim|Schalke/i],
  ['sa', /Serie A|Juventus|Inter Milan|AC Milan|Napoli|Roma(?![a-z])|Lazio|Atalanta|Fiorentina|Bologna|Torino/i],
  ['l1', /Ligue 1|PSG|Paris Saint|Marseille|Monaco|Lyon|Lille|Nice(?![a-z])|Lens(?![a-z])|Rennes/i],
  ['pl', /Premier League|Arsenal|Chelsea|Liverpool|Man(chester)? City|Man(chester)? Utd|Man(chester)? United|Tottenham|Spurs|Newcastle|Aston Villa|West Ham|Everton|Brighton|Fulham|Brentford|Crystal Palace|Wolves|Nottingham Forest|Bournemouth|Leeds|Burnley|Sunderland/i],
];
const guessLg = (it) => (it.lg ? it.lg : (GUESS.find(([, re]) => re.test(it.title || '')) || [])[0] || '');
const BUCKET = (it) =>
  ['ucl', 'uel', 'uecl'].includes(it.lg) ? 'uefa' : it.lg === 'nba' ? 'nba' : ['pl', 'la', 'sa', 'bl', 'l1'].includes(it.lg || (it.lang === 'en' ? guessLg(it) : '')) ? 'leagues' : ['f1', 'atp', 'nfl', 'mls'].includes(it.lg) ? 'other' : it.lang === 'tr' && !it.fromEn ? ((BIG4.test(it.title) && !VARIANT.test(it.title)) || BIG_BASKET.test(it.title) || BIG_VOLLEY.test(it.title) ? 'local' : 'minor') : 'rss';

/** yazılmamış, birbirinin kopyası olmayan adaylar; gruplar arasında sırayla (en yeniler önce) */
export function candidates(all, lang, recentRows) {
  const done = new Set(recentRows.map((r) => r.source_url));
  const seenTok = recentRows.filter((r) => r.lang === lang).map((r) => tokens(r.title));
  const pool = all
    .flatMap((it) =>
      it.lang === lang ? [{ ...it, key: it.url }] : lang === 'tr' && it.lang === 'en' && it.lg && TR_FROM_EN.includes(it.lg) ? [{ ...it, lang: 'tr', fromEn: true, key: `${it.url}#tr` }] : []
    )
    .filter((it) => !done.has(it.key) && !NOT_NEWS.test(it.title) && !SEO_NEWS.test(`${it.title} ${it.url}`))
    .sort((a, b) => (b.published_at || '').localeCompare(a.published_at || ''));
  const groups = {};
  const toks = pool.map((it) => tokens(it.title));
  pool.forEach((it, i) => {
    const tk = toks[i];
    if (seenTok.some((t) => similarity(t, tk) >= 0.55)) return;
    seenTok.push(tk);
    // aynı olayı anlatan diğer kaynaklar (thevexia'daki gibi haber birden fazla kaynaktan derlenir)
    const others = pool.filter((o, j) => j !== i && o.source !== it.source && similarity(toks[j], tk) >= 0.5 && variant(o) === variant(it) && sameTeams(o, it));
    // Sözcü / TRT Spor haberleri (Türkçe fotoğraf kaynağı) birleştirmede önce gelir
    const bySrc = [...new Map(others.sort((x, y) => Number(TRUSTED_SRC.test(y.source)) - Number(TRUSTED_SRC.test(x.source))).map((o) => [o.source, o])).values()].slice(0, 2);
    (groups[BUCKET(it)] ||= []).push({ ...it, others: bySrc });
  });
  // grup içinde: daha çok kaynağın yazdığı (önemli) haberler önce, sonra en yeniler
  // grup içinde: büyük kulüp / yıldız haberleri ve daha çok kaynağın yazdığı haberler önce, sonra en yeniler
  const big = (x) => (BIG4.test(x.title) || BIG_CLUBS.test(x.title) ? 1 : 0);
  for (const g of Object.values(groups)) g.sort((a, b) => big(b) - big(a) || b.others.length - a.others.length || (b.published_at || '').localeCompare(a.published_at || ''));
  // büyük ligler sepeti: ligler sırayla birer haber verir (La Liga, Bundesliga, Serie A, Ligue 1, Premier League), bir lig en fazla 2 haberle öne çıkar; kalanlar sona gider
  if (groups.leagues) {
    const by = {};
    for (const it of groups.leagues) (by[guessLg(it) || 'x'] ||= []).push(it);
    const keys = ['la', 'bl', 'sa', 'l1', 'pl', 'x'].filter((k) => by[k]?.length);
    const first = [], rest = [];
    for (let r = 0; r < 2; r++) for (const k of keys) { const v = by[k].shift(); if (v) first.push(v); }
    for (const k of keys) rest.push(...by[k]);
    groups.leagues = [...first, ...rest];
  }
  // sıra: Avrupa kupaları, Türkiye gündemi / genel, NBA, büyük ligler, diğer
  // küçük kulüpler / TFF / alt ligler (minor) en sonda: yalnızca kota kalırsa yazılır
  // Türkçede 4 büyüğün (GS, FB, BJK, TS) haberleri her turda iki kez sıra alır: maç günü ve sonrasında röportaj,
  // maç sonu, açıklama gibi haberler bol yazılsın
  const order = (lang === 'tr' ? ['local', 'uefa', 'local', 'nba', 'leagues', 'rss', 'other'] : ['uefa', 'local', 'nba', 'leagues', 'rss', 'other']).map((k) => groups[k] || []);
  const out = [];
  while (order.some((g) => g.length)) for (const g of order) if (g.length) out.push(g.shift());
  return [...out, ...(groups.minor || [])];
}

/* ---------------------------------------------------------------- yazım */
function articleImages(html) {
  const area = html.match(/<article[\s\S]*?<\/article>/i)?.[0] || html;
  return [...area.matchAll(/<img[^>]+(?:data-src|src)=["']([^"']+\.(?:jpe?g|webp|png)[^"']*)["']/gi)]
    .map((m) => decodeEntities(m[1]))
    .filter((u) => /^https?:/.test(u) && !/logo|icon|avatar|sprite|placeholder|1x1|pixel/i.test(u))
    .slice(0, 6);
}

function prompt(it, text) {
  const keys = Object.entries(LEAGUES).map(([k, v]) => `${k} (${v})`).join(', ');
  const L = it.lang === 'tr' ? 'Turkish' : 'English';
  return `Source: ${it.source}${(it.others || []).length ? ` (+ ${it.others.map((o) => o.source).join(', ')})` : ''}
Original headline: ${it.title}
Summary from feed: ${it.description}
Article text${/\[Source 2/.test(text) ? 's (several outlets report the same story: combine them into ONE story, use facts from all of them, and where they differ say so)' : ''}:
${text}

Today is ${new Date().toLocaleDateString('en-GB', { timeZone: 'Europe/Istanbul', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} (Istanbul). If something happens today, say "today" / "tonight" (Turkish: bugün / bu akşam), never its calendar date; yesterday = dün, tomorrow = yarın.

Write the story in ${L}. Answer as JSON:
{
 "title": "headline in ${L}, 45-75 characters, no clickbait, no ALL CAPS, sentence case (capital letter only on the first word and proper names, never Title Case)",
 "summary": "3 or 4 sentences, 60-90 words, the key facts first",
 "lg": "one key from this list that best fits the story: ${keys}",
 "flash": false,
 "ok": true
}
Set "flash" to true ONLY for an extraordinary development: a death, a serious accident, a coach/president resigning or being sacked, a federation decision such as a tender, ban or points deduction, a record transfer. Ordinary news (previews, quotes, injuries, rumours, results) is false.
Each language must be written natively in that language, not word-for-word.
Write for readers in ${it.lang === 'tr' ? 'Turkey (use team and competition names as Turkish media write them, e.g. "Şampiyonlar Ligi", "Bayern Münih")' : 'the UK and US'}.
If the article text is not a real news story (an advert, a list of links, a video page with no text, a live blog with no story), answer {"ok": false}.`;
}

async function sourceText(it) {
  let text = '';
  let imgs = [];
  try {
    if (it.api) {
      // ESPN haber sayfaları metni betikle yükler; metin ve fotoğraflar ESPN'in içerik API'sinden
      const h = (await fetch(it.api).then((r) => r.json())).headlines?.[0] || {};
      text = stripTags(h.story || '').slice(0, 4000);
      imgs = (h.images || []).filter((i) => (i.width || 0) >= 600).map((i) => i.url).slice(0, 1); // yalnızca haberin ilk (ana) fotoğrafı
    } else {
      const html = await fetchText(it.url, { timeout: 12000 });
      const p = extractArticle(html);
      text = p.text;
      // yalnızca haberin kendi ana fotoğrafı (og:image); sayfa altındaki galeri / sonraki haber fotoğrafları alınmaz. Ana fotoğraf yoksa haberin ilk fotoğrafı
      imgs = p.image ? [p.image] : articleImages(html).slice(0, 1);
    }
  } catch {
    /* sayfa açılmadı */
  }
  return { text, imgs };
}

/* Türkçe başlık kontrolü: İngilizce kelime kalmış ya da yarım/bozuk görünüyorsa başlık yeniden yazılır */
// Türkçe harfler (ş, ı, ğ...) JavaScript'te \b sınırı sayılmadığı için harf sınırı Unicode ile kontrol edilir
const EN_WORDS = /(?<!\p{L})(retire[sd]?|retre|signs?|deal|confirm(s|ed)?|beats?|wins?|loses?|vs|update|injury|breaking|the|and|of|with|after)(?!\p{L})/iu;
const TR_BAD = /mağlup olarak|mağlubiyet yaşa|yenilgi yaşa|galibiyet (elde|yaşa)|sürpriz bir (yenilgi|mağlubiyet)|beklenmedik bir (yenilgi|mağlubiyet)|sarı kartlar?\b[^.]{0,60}(geldi|verildi|çıktı)|kartlar?\b[^.]{0,40}(dan|den|tan|ten) geldi|şut sayısı|topa sahip olma|sonuçlandı/i;
const nums = (t) => (String(t).match(/\d+/g) || []).join(',');
/** Türkçe başlık + özet (+ varsa gövde) tek seferde bir spor editörü gibi gözden geçirilir; kötü kalıplar kalırsa bir kez daha */
export async function fixTrText(o, deadline, log) {
  let cur = { title: String(o.title || '').trim(), summary: String(o.summary || '').trim(), body: Array.isArray(o.body) ? o.body.map(String) : undefined };
  if (!TR_EDIT) return cur;
  for (let pass = 0; pass < 2; pass++) {
    const all = `${cur.title} ${cur.summary} ${(cur.body || []).join(' ')}`;
    if (pass > 0 && !TR_BAD.test(all)) break;
    try {
      const r = await chatJSON({
        system: 'Sen Türkiye\'de çalışan deneyimli bir spor editörüsün. Çeviri kokan, veri listesi gibi duran metinleri doğal, akıcı, doğru Türkçeye çevirirsin.' + TR_STYLE,
        user: `Aşağıdaki spor haberini bir Türk spor editörü gibi baştan yaz. Anlamı, skoru, isimleri ve sayıları AYNEN koru; yeni bilgi ekleme, bilgi çıkarma. Yukarıdaki yazım kurallarına tam uy. Zaten kusursuz Türkçeyse çok az değiştir.\nBaşlık (45-75 karakter): ${cur.title}\nÖzet: ${cur.summary}${cur.body ? `\nGövde paragrafları: ${JSON.stringify(cur.body)}` : ''}\nJSON: {"title":"...","summary":"..."${cur.body ? ',"body":["..."]' : ''}}`,
        maxTokens: cur.body ? 1800 : 500,
        deadline,
      });
      if (!r?.title || !r?.summary) break;
      const t = String(r.title).trim(), sm = String(r.summary).trim();
      if (t.length < 20 || sm.length < 40 || nums(t) !== nums(cur.title)) break; // skor değişmişse eskisini koru
      let b = cur.body;
      if (cur.body) {
        if (!Array.isArray(r.body) || r.body.length < 1 || r.body.length < cur.body.length - 1) break;
        b = r.body.map(String);
      }
      cur = { title: t, summary: sm, body: b };
      log.fixed = (log.fixed || 0) + 1;
    } catch {
      break;
    }
  }
  return cur;
}

export async function fixTrTitle(title, summary, deadline, log, always = false) {
  const t = String(title || '').trim();
  if (!TR_EDIT) return t;
  const bad = always || EN_WORDS.test(t) || /(?<!\p{L})[a-z]{3,}['’]s(?!\p{L})/u.test(t) || t.length < 25 || /[-–:,]$/.test(t);
  if (!bad) return t;
  try {
    const o = await chatJSON({
      system: 'Sen deneyimli bir Türk spor editörüsün. Doğal, akıcı ve doğru Türkçe başlık yazarsın.',
      user: `Bu spor haberi başlığını bir Türk spor editörü gibi kontrol et. Başlık zaten doğal, doğru ve akıcı bir Türkçeyse AYNEN geri ver. Değilse düzelt: devrik/çeviri kokan cümle, İngilizce kelime, yanlış ek, anlamsız ifade olmasın (45-75 karakter). Anlamı değiştirme, özette olmayan bilgi ekleme, abartma; skor/sonuç özetle tutarlı olsun.\nBaşlık: ${t}\nÖzet: ${summary}\nJSON: {"title": "..."}`,
      maxTokens: 200,
      deadline,
    });
    if (o?.title && String(o.title).length >= 20) {
      log.fixed = (log.fixed || 0) + 1;
      return String(o.title).trim();
    }
  } catch {
    /* olduğu gibi kalsın */
  }
  return t;
}

export async function writeGeneral(it, deadline, log, opts = {}) {
  const main = await sourceText(it);
  if (main.text.length < 500) return log.skipped++, null;
  // aynı olayı anlatan diğer kaynakların metinleri de eklenir; haber hepsinden derlenip yeniden yazılır
  const extra = (await Promise.all((it.others || []).map(async (o) => ({ o, ...(await sourceText(o)) })))).filter((x) => x.text.length >= 300);
  const text0 =
    extra.length === 0
      ? main.text
      : [`[Source 1: ${it.source}]\n${main.text.slice(0, 2600)}`, ...extra.map((x, i) => `[Source ${i + 2}: ${x.o.source}]\n${x.text.slice(0, 1800)}`)].join('\n\n');
  const text = opts.facts ? `${opts.facts}\n\n${text0}` : text0;
  // büyük takım haberinde fotoğraf yalnızca haberin kendi kaynak sayfasından gelir (başka kaynağın fotoğrafı alınmaz)
  const imgs = subjectTeam(it.title) ? [...main.imgs, it.image] : [...main.imgs, it.image, ...extra.flatMap((x) => [...x.imgs, x.o.image])];
  // fotoğraf yalnızca haberin kendi kaynağından (kaynak haberlerin fotoğrafları) alınır; üstünde yazı / slogan / kolaj olanlar görme modeliyle elenir
  // temiz fotoğraf yoksa haber yayınlanmaz, sonraki turda tekrar denenir
  const subj = subjectTeam(it.title);
  const okImgs = subj ? imgs.filter((u) => { const t = teamsIn(String(u).split('#')[0].split('/').pop()); return !t.length || t.includes(subj); }) : imgs;
  let image = '', heroOk = true;
  if (it.lang === 'tr' && !opts.facts) {
    // Türkçe genel haber: fotoğraf yalnızca Sözcü / TRT Spor'dan (haberin kendi kaynağı ya da aynı haberi veren kaynak), görme kontrolü yok
    const own = TRUSTED_SRC.test(it.source) ? [it.image, ...main.imgs] : [];
    const fromOthers = (it.others || []).filter((o) => TRUSTED_SRC.test(o.source)).flatMap((o) => [o.image, ...(extra.find((x) => x.o === o)?.imgs || [])]);
    image = [...own, ...fromOthers].find((u) => u && /^https?:\/\//i.test(u) && !/logo|banner|placeholder|avatar|sprite|\.svg/i.test(u)) || '';
  } else {
    // fotoğraf kontrolü yalnızca manşete aday haberlerde (manşet kategorileri); diğerleri kontrolsüz yayınlanır ve manşete girmez
    const heroCand = it.lg ? HERO_LG.includes(it.lg) : BIG_CLUBS.test(it.title) || HERO_TITLE.test(it.title);
    ({ image, heroOk } = await pickCleanImage(okImgs, log, { budget: opts.budget, noCheck: !heroCand && !opts.facts }));
  }
  if (!image) return log.skipped++, null;
  const o = await chatJSON({ system: SYSTEM[it.lang], user: prompt(it, text), maxTokens: 700, deadline });
  if (!o || o.ok === false || !o.title || !o.summary) return log.skipped++, null;
  if (it.lang === 'tr') { const f = await fixTrText(o, deadline, log); o.title = trFix(f.title); o.summary = trFix(f.summary); }
  if (opts.fixTitle) o.title = opts.fixTitle(o.title);
  const lg = it.lg || (LEAGUES[o.lg] ? o.lg : 'other');
  const sources = [{ name: it.source, url: it.url }, ...extra.map((x) => ({ name: x.o.source, url: x.o.url }))];
  const row = makeRow({ lang: it.lang, title: o.title, summary: o.summary, body: BODY_MARK + text.slice(0, 3500), image, heroOk, flash: opts.flash ?? o.flash === true, lg, source: it.source, url: it.key || it.url, sources });
  await save(row);
  usedImages.add(imgKey(image));
  log.written.push(`${it.lang} · ${row.league} · ${row.title}${heroOk ? '' : ' (yakın çekim)'}`);
  return row;
}

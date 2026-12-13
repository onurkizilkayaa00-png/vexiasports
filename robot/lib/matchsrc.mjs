// Maç haberi için kaynak bulma: aynı maçı anlatan gerçek haberi (kendi dilindeki spor sitelerinden) bulur.
//  - Türkçe: NTV Spor, A Spor, Sporx, Ajansspor, Fotomaç + Bing Haberler (Türkçe)
//  - İngilizce: BBC, Sky, Guardian vb. + Bing Haberler (İngilizce)
// Haber ve fotoğraf o kaynaktan gelir; ESPN yalnızca "hangi maç, kaç kaç" bilgisini verir.
import { FEEDS, NOT_NEWS, SEO_NEWS } from '../sources.mjs';
import { parseFeed } from './rss.mjs';
import { decodeEntities, fetchText } from './util.mjs';
import { teamWords } from './teamimg.mjs';
// Türkçe ekler (Erzurumspor, Köln'e) yüzünden 5+ harfli takım sözcükleri önek olarak aranır
const hasTeam = (text, words) => {
  const f = fold(text);
  return words.some((w) => new RegExp(`(^|[^a-z0-9])${w}${w.length >= 5 ? '' : '([^a-z0-9]|$)'}`).test(f));
};

const fold = (x) => String(x || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
const ALIAS = {
  cologne: ['koln', 'kolonya'], munich: ['munih', 'bayern'], bayern: ['bayern', 'munih'], 'inter milan': ['inter'], 'ac milan': ['milan'],
  'paris saint': ['psg', 'paris'], 'atletico madrid': ['atletico'], monchengladbach: ['gladbach', 'monchengladbach'], copenhagen: ['kopenhag'],
  'red star': ['kizil yildiz'], olympiacos: ['olimpiakos'], 'sporting cp': ['sporting'], 'real sociedad': ['sociedad'], leverkusen: ['leverkusen'],
  'manchester united': ['united', 'man utd'], 'manchester city': ['city', 'man city'], 'newcastle united': ['newcastle'], 'west ham': ['west ham'],
  'tottenham': ['tottenham', 'spurs'], 'wolverhampton': ['wolves'], 'dynamo kyiv': ['dinamo kiev'], 'shakhtar': ['shakhtar', 'sahtar'],
};
const SPORT_HOST = /hurriyet|sabah\.com|milliyet|sondakika|haberturk|cnnturk|trthaber|sozcu|ntv\.com|mynet|takvim|yenisafak|haber7|ensonhaber|ligtv|spor|sport|espn|bbc\.|skysports|eurosport|reuters|apnews|theguardian|tff\.org|trtspor|aspor|ntvspor|fanatik|fotomac|sporx|ajansspor|marca|lequipe|goal\.com|football365|independent|telegraph|mirror|dailymail|90min|cbssports|yahoo/i;
const SKIP = /canl[ıi]|live|iddaa|bahis|tahmin|muhtemel 11|ilk 11|puan durumu|nerede|hangi kanal|saat ka[cç]ta|odds|betting|predicted|line-?ups?|how to watch|tv channel|\/video|\/gallery|\/picture/i;

const memo = new Map(); // dil -> { t, items }
async function loadItems(lang) {
  const m = memo.get(lang);
  if (m && Date.now() - m.t < 4 * 60000) return m.items;
  const items = [];
  await Promise.all(
    FEEDS.filter((f) => f[2] === lang).map(([name, feed]) =>
      fetchText(feed).then((x) => items.push(...parseFeed(x).slice(0, 40).map((it) => ({ ...it, lang, source: name })))).catch(() => {})
    )
  );
  memo.set(lang, { t: Date.now(), items });
  return items;
}

async function bing(lang, q) {
  try {
    const x = await fetchText(`https://www.bing.com/news/search?q=${encodeURIComponent(q)}&format=rss${lang === 'tr' ? '&setmkt=tr-TR&setlang=tr-TR&cc=TR' : '&setmkt=en-GB&setlang=en-GB&cc=GB'}`, { timeout: 10000 });
    return parseFeed(x).slice(0, 15).map((it) => {
      const real = decodeURIComponent((it.url || '').match(/[?&]url=([^&]+)/)?.[1] || '') || it.url;
      let host = '';
      try { host = new URL(real).hostname.replace(/^www\./, ''); } catch { /* */ }
      return { ...it, url: real, lang, source: host };
    }).filter((it) => SPORT_HOST.test(it.source));
  } catch {
    return [];
  }
}

const wordsOf = (team) => {
  const f = fold(team?.displayName || '');
  const extra = Object.entries(ALIAS).filter(([k]) => f.includes(k)).flatMap(([, v]) => v);
  return [...new Set([...teamWords(team), ...extra])];
};

/** aynı maçı anlatan haberler (en yeniler önce). kind: 'final' → maçtan sonra yazılmış; 'preview' → maçtan önce yazılmış */
export async function findMatchSources({ teams, lang, kind, kickoff, score }) {
  const [A, B] = teams.map((c) => c.team || {});
  const wa = wordsOf(A), wb = wordsOf(B);
  const names = (t) => t.displayName || '';
  const pool = [...(await loadItems(lang))];
  // beslemelerde bu maç yoksa Bing Haberler'de aranır
  const have = (list) => list.some((it) => hasTeam(`${it.title} ${it.description}`, wa) && hasTeam(`${it.title} ${it.description}`, wb));
  const qn = (t) => { const f = fold(names(t)); const al = Object.entries(ALIAS).find(([k]) => f.includes(k)); return lang === 'tr' && al ? al[1][0] : names(t); };
  if (!have(pool)) pool.push(...(await bing(lang, `${qn(A)} ${qn(B)}`)));
  const sc = score ? new RegExp(`(^|[^0-9])(${score[0]}\\s?[-–]\\s?${score[1]}|${score[1]}\\s?[-–]\\s?${score[0]})([^0-9]|$)`) : null;
  const ko = Date.parse(kickoff) || Date.now();
  const seen = new Set();
  return pool
    .filter((it) => {
      if (!it.url || seen.has(it.url)) return false;
      seen.add(it.url);
      const text = `${it.title} ${it.description}`;
      if (SKIP.test(text) || SKIP.test(it.url) || NOT_NEWS.test(it.title) || SEO_NEWS.test(`${it.title} ${it.url}`)) return false;
      const a = hasTeam(text, wa), b = hasTeam(text, wb);
      const same = (a && b) || ((a || b) && sc && kind === 'final' && sc.test(text));
      if (!same) return false;
      const t = it.published_at ? Date.parse(it.published_at) : null;
      if (t == null) return true;
      return kind === 'final' ? t >= ko + 60 * 60000 : t < ko && t > ko - 36 * 3600000;
    })
    .map((it) => {
      // maçı anlatan haber öne: başlıkta iki takım / skor / sonuç fiili geçenler; yan haberler (röportaj, tek oyuncu yorumu) sona
      const t = `${it.title}`;
      const r = (hasTeam(t, wa) && hasTeam(t, wb) ? 3 : hasTeam(t, wa) || hasTeam(t, wb) ? 1 : 0) + (sc && sc.test(t) ? 2 : 0) +
        (/yendi|ma[ğg]lup|galip|kazand[ıi]|berabere|beraberli|ilk yar[ıi]|fi[sş]i [cç]ekti|farkl[ıi]|ma[cç] sonu|[öo]zet|beat|win|wins|draw|defeat|thrash|stun|rout|late|goal/i.test(t) ? 2 : 0) -
        (/r[öo]portaj|a[cç][ıi]klama|s[öo]zler|yorum|iptal edilen|hakem|transfer|sakatl[ıi]k|kadro|ilk 11|a[sş]k|futbolcu/i.test(t) ? 2 : 0);
      return { ...it, rank: r };
    })
    .sort((x, y) => y.rank - x.rank || (y.published_at || '').localeCompare(x.published_at || ''));
}

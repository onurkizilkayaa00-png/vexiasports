// Türkçe sürümün haberleri: Türk spor sitelerinin (NTV Spor, A Spor, Sporx, Ajansspor) herkese açık RSS akışları + Bing Haberler (Türkiye).
// Haberler.com ve Sondakika.com kullanılmaz. Haberin bağlantısı kaynağın kendi sayfasına gider.
import type { News } from './espn';
import { fixCaps } from './text';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const BLOCK = /haberler\.com|sondakika\.com/i;

/* genel spor akışları (görselli) */
const FEEDS: [string, string][] = [
  ['NTV Spor', 'https://www.ntvspor.net/rss/anasayfa'],
  ['A Spor', 'https://www.aspor.com.tr/rss/anasayfa.xml'],
  ['Sporx', 'https://www.sporx.com/_xml/rss.php'],
  ['Ajansspor', 'https://www.ajansspor.com/rss'],
];

export type TrStory = News & { source: string };

const ent = (s: string) =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/\s+/g, ' ').trim();
const raw = (x: string, t: string) => x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))?.[1] || '';
// iki kez: bazı akışlar (Sporx) açıklamadaki HTML'i kaçışlı yazıyor (&lt;table&gt;...)
const tag = (x: string, t: string) => ent(ent(raw(x, t)));

async function getText(url: string, revalidate = 900): Promise<string | null> {
  try {
    const r = await fetch(url, { next: { revalidate }, headers: { 'user-agent': UA, 'accept-language': 'tr-TR,tr;q=0.9' } });
    return r.ok ? decodeBody(await r.arrayBuffer(), r.headers.get('content-type') || '') : null;
  } catch {
    return null;
  }
}

/* akışın karakter kümesine göre çöz (Sporx windows-1254 kullanıyor; yanlış çözülünce Türkçe harfler bozuk çıkıyor) */
function decodeBody(buf: ArrayBuffer, ctype: string): string {
  const head = new TextDecoder('latin1').decode(buf.slice(0, 300));
  const cs = (ctype.match(/charset=([\w-]+)/i)?.[1] || head.match(/encoding=["']([\w-]+)["']/i)?.[1] || 'utf-8').toLowerCase();
  try {
    return new TextDecoder(cs === 'iso-8859-9' ? 'windows-1254' : cs).decode(buf);
  } catch {
    return new TextDecoder('utf-8').decode(buf);
  }
}

const bigger = (u: string) =>
  u.replace(/&amp;/g, '&')
    .replace(/\/(\d+)x(\d+)\//, (m, w) => (+w < 900 ? '/1200x675/' : m)) // hurimg / cnnturk boyutları
    .replace(/thumbs_b_c_/, 'thumbs_b_c_'); // AA zaten büyük
function imgOf(it: string): string | undefined {
  const u =
    it.match(/<(?:media:content|media:thumbnail|enclosure)[^>]*url="([^"]+)"/)?.[1] ||
    it.match(/<image>\s*(?:<!\[CDATA\[)?\s*(https?:[^<\]\s]+)/)?.[1] ||
    raw(it, 'description').match(/<img[^>]*src=["']([^"']+)/)?.[1] ||
    ent(raw(it, 'description')).match(/(https?:\/\/\S+\.(?:jpe?g|png|webp))/i)?.[1];
  return u ? bigger(u).replace(/^http:/, 'https:') : undefined;
}

async function feed(src: string, url: string): Promise<TrStory[]> {
  const x = await getText(url);
  if (!x) return [];
  return (x.match(/<item[\s>][\s\S]*?<\/item>/g) || []).map((it) => ({
    title: fixCaps(tag(it, 'title')), desc: tag(it, 'description').slice(0, 260), url: tag(it, 'link') || tag(it, 'guid'),
    img: imgOf(it), date: tag(it, 'pubDate') || tag(it, 'dc:date'), source: src,
  })).filter((s) => s.title && s.url && !BLOCK.test(s.url));
}

/* Türkiye pazarında Bing Haberler: belirli takım / lig için */
async function bingTR(q: string): Promise<TrStory[]> {
  const x = await getText(`https://www.bing.com/news/search?q=${encodeURIComponent(q)}&format=rss&setmkt=tr-TR&setlang=tr-TR&cc=TR`, 1800);
  if (!x) return [];
  return (x.match(/<item>[\s\S]*?<\/item>/g) || []).map((it) => {
    const link = tag(it, 'link');
    const real = decodeURIComponent(link.match(/[?&]url=([^&]+)/)?.[1] || '') || link;
    const img = it.match(/<News:Image>([^<]+)/)?.[1];
    return {
      title: fixCaps(tag(it, 'title')), desc: tag(it, 'description'), url: real,
      img: img ? ent(img).replace(/^http:/, 'https:') + '&w=800&h=450&c=14' : undefined,
      date: tag(it, 'pubDate'), source: tag(it, 'News:Source') || 'Haber',
    };
  }).filter((s) => s.title && s.url && !BLOCK.test(s.url));
}

const norm = (s: string) => s.toLocaleLowerCase('tr').replace(/[^a-z0-9çğıöşü]/g, '').slice(0, 60);
const time = (s: { date?: string }) => (s.date ? Date.parse(s.date) || 0 : 0);
function uniq(list: TrStory[]): TrStory[] {
  const seen = new Set<string>();
  return list.filter((s) => {
    const k = norm(s.title);
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/* tüm akışlar, en yeniden eskiye */
export async function trPool(): Promise<TrStory[]> {
  const lists = await Promise.all(FEEDS.map(([s, u]) => feed(s, u)));
  return uniq(lists.flat()).sort((a, b) => time(b) - time(a));
}

/* sayfa haberi: akışlardan anahtar kelimeyle süzülür, az kalırsa Bing (TR) ile tamamlanır; görselliler önde */
export async function trNews(re: RegExp | null, q: string, max = 50): Promise<TrStory[]> {
  const pool = await trPool();
  const mine = re ? pool.filter((s) => re.test(`${s.title} ${s.desc}`)) : pool;
  const more = mine.length < 30 && q ? await bingTR(q) : [];
  const all = uniq([...mine, ...more]).sort((a, b) => time(b) - time(a));
  return [...all.filter((s) => s.img), ...all.filter((s) => !s.img)].slice(0, max);
}

/* ESPN yolu → Türkçe ad, anahtar kelimeler, arama sorgusu */
export const TR_LEAGUE: Record<string, { n: string; re: RegExp; q: string }> = {
  'soccer/eng.1': { n: 'Premier Lig', re: /premier lig|ingiltere|arsenal|chelsea|liverpool|manchester|tottenham|newcastle|aston villa|everton/i, q: 'Premier Lig' },
  'soccer/esp.1': { n: 'LaLiga', re: /laliga|la liga|ispanya|real madrid|barcelona|atletico|sevilla|villarreal|betis/i, q: 'LaLiga' },
  'soccer/ita.1': { n: 'Serie A', re: /serie a|italya|juventus|inter\b|milan|napoli|roma\b|lazio|atalanta/i, q: 'Serie A futbol' },
  'soccer/ger.1': { n: 'Bundesliga', re: /bundesliga|almanya|bayern|dortmund|leverkusen|leipzig|stuttgart|frankfurt/i, q: 'Bundesliga' },
  'soccer/fra.1': { n: 'Ligue 1', re: /ligue 1|fransa|psg|paris saint|marsilya|marseille|lyon|monaco|lille/i, q: 'Ligue 1 futbol' },
  'soccer/tur.1': { n: 'Süper Lig', re: /süper lig|galatasaray|fenerbahçe|beşiktaş|trabzonspor|başakşehir|göztepe|samsunspor|kasımpaşa|alanyaspor|antalyaspor|konyaspor|kayserispor|rizespor|sivasspor|eyüpspor|gaziantep|kocaelispor|gençlerbirliği|amedspor|erzurumspor/i, q: 'Süper Lig' },
  'soccer/por.1': { n: 'Portekiz Ligi', re: /portekiz|benfica|porto\b|sporting|braga/i, q: 'Portekiz Ligi Benfica Porto' },
  'soccer/ned.1': { n: 'Eredivisie', re: /eredivisie|hollanda|ajax|psv|feyenoord|az alkmaar|twente/i, q: 'Eredivisie' },
  'soccer/uefa.champions': { n: 'Şampiyonlar Ligi', re: /şampiyonlar ligi|champions league/i, q: 'Şampiyonlar Ligi' },
  'soccer/uefa.europa': { n: 'Avrupa Ligi', re: /avrupa ligi|europa league|uefa avrupa/i, q: 'UEFA Avrupa Ligi' },
  'soccer/uefa.europa.conf': { n: 'Konferans Ligi', re: /konferans ligi|conference league/i, q: 'UEFA Konferans Ligi' },
  'soccer/usa.1': { n: 'MLS', re: /\bmls\b|inter miami|messi/i, q: 'MLS futbol' },
  'soccer/fifa.world': { n: 'Dünya Kupası', re: /dünya kupası/i, q: 'Dünya Kupası futbol' },
  'basketball/nba': { n: 'NBA', re: /\bnba\b|alperen|şengün|lakers|celtics|warriors|knicks/i, q: 'NBA' },
  'basketball/wnba': { n: 'WNBA', re: /wnba/i, q: 'WNBA' },
  'football/nfl': { n: 'NFL', re: /\bnfl\b|super bowl|amerikan futbolu/i, q: 'NFL amerikan futbolu' },
  'baseball/mlb': { n: 'MLB', re: /\bmlb\b|beyzbol/i, q: 'MLB beyzbol' },
  'hockey/nhl': { n: 'NHL', re: /\bnhl\b|buz hokeyi/i, q: 'NHL buz hokeyi' },
  'racing/f1': { n: 'Formula 1', re: /formula 1|\bf1\b|verstappen|hamilton|leclerc|norris/i, q: 'Formula 1' },
  'tennis/atp': { n: 'ATP', re: /\batp\b|tenis|sinner|alcaraz|djokovic/i, q: 'ATP tenis' },
  'tennis/wta': { n: 'WTA', re: /\bwta\b|tenis|sabalenka|swiatek/i, q: 'WTA tenis' },
  'mma/ufc': { n: 'UFC', re: /\bufc\b|\bmma\b/i, q: 'UFC' },
};
/* branş slug'ı → Türkçe ad, anahtar kelimeler, sorgu */
export const TR_BRANCH: Record<string, { n: string; re: RegExp; q: string }> = {
  football: { n: 'Futbol', re: /futbol|lig\b|süper lig|gol|transfer|teknik direktör|galatasaray|fenerbahçe|beşiktaş|trabzonspor|şampiyonlar ligi|milli takım/i, q: 'futbol' },
  'american-football': { n: 'Amerikan Futbolu', re: /\bnfl\b|amerikan futbolu|super bowl/i, q: 'NFL amerikan futbolu' },
  basketball: { n: 'Basketbol', re: /basketbol|\bnba\b|euroleague|avrupa ligi.*basket|anadolu efes|fenerbahçe beko|alperen|potada/i, q: 'basketbol' },
  baseball: { n: 'Beyzbol', re: /beyzbol|\bmlb\b/i, q: 'MLB beyzbol' },
  hockey: { n: 'Hokey', re: /hokey|\bnhl\b/i, q: 'buz hokeyi NHL' },
  cricket: { n: 'Kriket', re: /kriket/i, q: 'kriket' },
  tennis: { n: 'Tenis', re: /tenis|\batp\b|\bwta\b|wimbledon|roland garros|us open|avustralya açık/i, q: 'tenis' },
  boxing: { n: 'Boks', re: /\bboks|boksör/i, q: 'boks' },
  'motor-racing': { n: 'Motor Sporları', re: /formula 1|\bf1\b|motogp|ralli|motor sporları|toprak razgatlıoğlu/i, q: 'Formula 1 MotoGP' },
  volleyball: { n: 'Voleybol', re: /voleybol|filenin|vakıfbank|eczacıbaşı|halkbank/i, q: 'voleybol' },
  'table-tennis': { n: 'Masa Tenisi', re: /masa tenisi/i, q: 'masa tenisi' },
  rugby: { n: 'Ragbi', re: /ragbi|rugby/i, q: 'ragbi' },
  golf: { n: 'Golf', re: /\bgolf/i, q: 'golf' },
  athletics: { n: 'Atletizm', re: /atletizm|maraton|koşu/i, q: 'atletizm' },
  badminton: { n: 'Badminton', re: /badminton/i, q: 'badminton' },
  swimming: { n: 'Yüzme', re: /yüzme|yüzücü/i, q: 'yüzme' },
  gymnastics: { n: 'Cimnastik', re: /cimnastik/i, q: 'cimnastik' },
  cycling: { n: 'Bisiklet', re: /bisiklet/i, q: 'bisiklet yarışı' },
  wrestling: { n: 'Güreş', re: /güreş|wwe/i, q: 'güreş' },
  mma: { n: 'MMA', re: /\bufc\b|\bmma\b|dövüş/i, q: 'UFC MMA' },
  skiing: { n: 'Kayak', re: /kayak|kış sporları/i, q: 'kayak kış sporları' },
  surfing: { n: 'Sörf', re: /sörf/i, q: 'sörf' },
  handball: { n: 'Hentbol', re: /hentbol/i, q: 'hentbol' },
  equestrian: { n: 'Binicilik', re: /binicilik|at yarışı|engel atlama/i, q: 'binicilik' },
  skateboarding: { n: 'Kaykay', re: /kaykay/i, q: 'kaykay' },
  bowling: { n: 'Bowling', re: /bowling/i, q: 'bowling' },
  judo: { n: 'Judo', re: /judo/i, q: 'judo' },
  archery: { n: 'Okçuluk', re: /okçu/i, q: 'okçuluk' },
  weightlifting: { n: 'Halter', re: /halter/i, q: 'halter' },
  snooker: { n: 'Bilardo', re: /bilardo|snooker/i, q: 'bilardo snooker' },
  esports: { n: 'E-Spor', re: /e-spor|espor|valorant|league of legends/i, q: 'e-spor' },
  indoor: { n: 'Salon Sporları', re: /basketbol|voleybol|hentbol|masa tenisi|badminton/i, q: 'salon sporları' },
  outdoor: { n: 'Açık Hava Sporları', re: /atletizm|bisiklet|golf|tenis|kayak/i, q: 'atletizm bisiklet golf' },
  combat: { n: 'Dövüş Sporları', re: /boks|güreş|judo|\bufc\b|\bmma\b|kick boks/i, q: 'boks güreş UFC' },
};

/* takım haberleri: takım adının Türkçe basındaki yazımı */
const TEAM_TR: Record<string, string> = {
  'Bayern Munich': 'Bayern Münih', 'Bayern München': 'Bayern Münih', 'Internazionale': 'Inter', 'Inter Milan': 'Inter', 'AC Milan': 'Milan',
  'Marseille': 'Marsilya', 'Olympique de Marseille': 'Marsilya', 'Paris Saint-Germain': 'PSG', 'Sporting CP': 'Sporting Lizbon', 'Sevilla FC': 'Sevilla',
  'Istanbul Basaksehir': 'Başakşehir', 'Fenerbahce': 'Fenerbahçe', 'Besiktas': 'Beşiktaş', 'Goztepe': 'Göztepe', 'Kasimpasa': 'Kasımpaşa',
  'Caykur Rizespor': 'Rizespor', 'Eyupspor': 'Eyüpspor', 'Genclerbirligi': 'Gençlerbirliği', 'Amed SFK': 'Amedspor', 'Erzurum BB': 'Erzurumspor',
};
export async function trTeamNews(name: string): Promise<TrStory[]> {
  const n = TEAM_TR[name] || name;
  const esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '');
  const words = n.split(' ').filter((w) => w.length > 3 && !/^(club|city|united|real|athletic|sporting|manchester|atletico|borussia|olympique|stade|racing|deportivo)$/i.test(w));
  const re = new RegExp([esc(n), ...words.map(esc)].join('|'), 'i');
  return trNews(re, n, 30);
}

/* Türkçe ana sayfa: tüm akışlar, her habere lig etiketi ve logosu (ana sayfadaki anahtarlarla) */
const HOME_KEYS: [string, string][] = [
  ['sl', 'soccer/tur.1'], ['ucl', 'soccer/uefa.champions'], ['uel', 'soccer/uefa.europa'], ['uecl', 'soccer/uefa.europa.conf'], ['pl', 'soccer/eng.1'],
  ['la', 'soccer/esp.1'], ['sa', 'soccer/ita.1'], ['bl', 'soccer/ger.1'], ['l1', 'soccer/fra.1'], ['po', 'soccer/por.1'], ['ne', 'soccer/ned.1'],
  ['nba', 'basketball/nba'], ['f1', 'racing/f1'], ['nfl', 'football/nfl'],
];
export type TrHomeStory = { title: string; desc: string; img: string; url: string; league: string; lg: string; date?: string; logo?: string };
export async function trHomeNews(logoOf: (path: string) => Promise<string | undefined>): Promise<TrHomeStory[]> {
  const pool = (await trPool()).filter((s) => s.img);
  const logos: Record<string, string | undefined> = {};
  await Promise.all(HOME_KEYS.map(async ([k, p]) => { logos[k] = k === 'sl' ? '/logos/superlig-hero.png' : await logoOf(p); }));
  const out = pool.map((s) => {
    const text = `${s.title} ${s.desc}`;
    const hit = HOME_KEYS.find(([, p]) => TR_LEAGUE[p].re.test(text));
    const br = hit ? undefined : Object.entries(TR_BRANCH).find(([k, b]) => !['football', 'indoor', 'outdoor', 'combat'].includes(k) && b.re.test(text));
    return {
      title: s.title, desc: s.desc, img: s.img!, url: s.url, date: s.date,
      league: hit ? TR_LEAGUE[hit[1]].n : br ? br[1].n : TR_BRANCH.football.re.test(text) ? 'Futbol' : 'Spor',
      lg: hit ? hit[0] : '', logo: hit ? logos[hit[0]] : undefined,
    };
  });
  // manşet: telefonda tam 2 satıra oturan uzunlukta başlıklar öne (40–60 karakter)
  const short = out.filter((x) => x.title.length >= 40 && x.title.length <= 60);
  const long = out.filter((x) => x.title.length < 40 || x.title.length > 60);
  return [...short.slice(0, 15), ...long, ...short.slice(15)];
}

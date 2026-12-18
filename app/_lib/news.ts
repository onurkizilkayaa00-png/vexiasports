// Robotun yazdığı haberler (Supabase "sport_news" tablosu). Site yalnızca okur (publishable anahtar).
import type { Lang } from './i18n';
import { dropPlayedPreviews } from './played';

// Sayfa derleme sırasında ortam değişkenleri gelmezse haber listeleri boş üretilip saklanıyordu (kategori / lig sayfalarında haber görünmüyordu).
// Bu iki değer gizli değil (wrangler.jsonc'de açıkça yazılı, yalnızca okuma anahtarı): yedek olarak koduna da yazıldı.
const URL_BASE = (process.env.SUPABASE_URL || 'https://fcrpgapamraxsktijooa.supabase.co').replace(/\/+$/, '');
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_0Qx2p3AM3tm_0dwiJX-kVg__TaBPJ7i';

export type SportNews = {
  id: number; lang: Lang; slug: string; title: string; summary: string; body: string; image?: string;
  lg?: string; league?: string; source_name?: string; source_url: string; published_at: string;
  hero_ok?: boolean; flash?: boolean; sources?: { name: string; url: string }[];
};


async function q<T>(path: string, revalidate = 300): Promise<T[]> {
  if (!URL_BASE || !KEY) return [];
  try {
    const r = await fetch(`${URL_BASE}/rest/v1/${path}`, { headers: { apikey: KEY }, next: { revalidate, tags: ['sport-news'] } });
    return r.ok ? ((await r.json()) as T[]) : [];
  } catch {
    return [];
  }
}


// Liste sorguları: haber gövdesi (body) çekilmez; yalnızca kart için gereken alanlar gelir (Supabase veri çıkışı kotası).
// hero_ok / flash sütunları veritabanında yoksa onlarsız tekrar dener.
const LIST_COLS = 'id,lang,slug,title,summary,image,lg,league,source_name,source_url,published_at';
// Türkiye ile ilgili haberler (Süper Lig, Türk büyük takımları, Türkçe haberler) sitede gizli (kullanıcı kararı, 14 Aralık). Veritabanında durur.
const TR_HIDE = /Galatasaray|Fenerbah[cç]e|Be[sş]ikta[sş]|Trabzonspor|S[uü]per Lig|Turkish Super|Ba[sş]ak[sş]ehir|Kocaelispor|Ey[uü]pspor|Amed SFK|Samsunspor|Kas[ıi]mpa[sş]a|G[oö]ztepe|Gen[cç]lerbirli[gğ]i|Rizespor|Konyaspor|Antalyaspor|Alanyaspor|Kayserispor|Gaziantep FK/i;
/* Sky Sports'un her habere koyduğu genel "1500 matches" reklam görseli: bu fotoğrafla gelen haberler hiçbir listede gösterilmez (haber sayfası durur) */
const BAD_IMG = /premier-league_7314479|talksport\.com|emisorasunidas\.com/; // talksport / emisorasunidas görselleri ölçümde açılmadı (17 Aralık): bu fotoğraflı haberler gizli (silinmedi)
export const hideTr = (r: SportNews) => !r.image || r.lang === 'tr' || r.lg === 'sl' || BAD_IMG.test(r.image || '');
async function ql(rest: string, revalidate = 300): Promise<SportNews[]> {
  const a = await q<SportNews>(`sport_news?select=${LIST_COLS},hero_ok,flash&${rest}`, revalidate);
  if (a.length) return a.filter((r) => !hideTr(r));
  return (await q<SportNews>(`sport_news?select=${LIST_COLS}&${rest}`, revalidate)).filter((r) => !hideTr(r));
}

export const newsPath = (lang: Lang, slug: string) => `${lang === 'tr' ? '/tr' : ''}/news/${slug}`;

export async function newsBySlug(lang: Lang, slug: string): Promise<SportNews | null> {
  const rows = await q<SportNews>(`sport_news?select=*&lang=eq.${lang}&slug=eq.${encodeURIComponent(slug)}&limit=1`);
  return rows[0] && !hideTr(rows[0]) ? rows[0] : null;
}

/* küçük branşlar: haberleri günde bir kere (08:00) yazılıyor, bu yüzden okuma sonucu 1 saat saklanır (robot/sources.mjs SMALL ile aynı liste) */
export const SMALL_LGS = ['cricket', 'rugby', 'athletics', 'cycling', 'snooker', 'swimming', 'skiing', 'volleyball', 'table-tennis', 'badminton', 'wrestling', 'handball'];
export const revFor = (lgs?: string[]) => (lgs && lgs.length && lgs.every((x) => SMALL_LGS.includes(x)) ? 3600 : 300);

/** en yeni haberler (isteğe bağlı lig filtresi) — tam metin olmadan */
export async function latestNews(lang: Lang, n = 30, lg?: string | string[], rev = 300): Promise<SportNews[]> {
  // select=* : hero_ok / flash sütunları eklenmemiş olsa da çalışsın
  const f = !lg ? '' : Array.isArray(lg) ? `&lg=in.(${lg.join(',')})` : `&lg=eq.${lg}`;
  const rows = await ql(`lang=eq.${lang}${f}&order=published_at.desc&limit=${n}`, rev);
  // fantezi lig / bahis içerikleri sitede hiç gösterilmez; logo / yer tutucu görseller gösterilmez (robot gerçek fotoğrafla değiştirir)
  return dropPlayedPreviews((rows || []).filter((r) => !JUNK_NEWS.test(r.title || '')));
}
export const JUNK_NEWS = /fantasy|fantezi|xFP|\bDFS\b|\bodds\b|betting|best bets|expert picks|mock draft|power rankings|\bH2H\b|\bRoto\b|bahis|iddaa/i;
export const LOGO_IMG = /\/stitcher\/|awayhome|default-article-image|teamlogos|\/logos?\/|combiner\/i\?img=[^&]*logo|matchup|default[-_]?(image|img|share|og)|placeholder|og[-_]default|social[-_]default|share[-_]default|cbs[-_]?sports[-_]?logo|\/brand\//i;

/** site haritası için: adres ve tarih */
export async function newsForSitemap(): Promise<Pick<SportNews, 'lang' | 'slug' | 'published_at'>[]> {
  return q(`sport_news?select=lang,slug,published_at&order=published_at.desc&limit=2000`, 900);
}

/* başlık benzerliği: aynı olayı anlatan haberleri ayıklamak için */
const STOP = new Set('the a an and or of to in on for with at by from as is are was were be has have after over into its it this that new says will amid vs ve bir ile için bu da de den mi ne olan oldu etti'.split(' '));
export function titleTokens(t: string): Set<string> {
  return new Set(t.toLocaleLowerCase('tr').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2 && !STOP.has(w)));
}
export function sameStory(a: Set<string>, b: Set<string>): boolean {
  if (!a.size || !b.size) return false;
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return n / Math.min(a.size, b.size) >= 0.5 && n >= 2;
}

/* manşete çıkabilecek popüler ligler / branşlar (robot/sources.mjs POPULAR ile aynı) */
export const POPULAR: Record<Lang, string[]> = {
  en: ['pl', 'ucl', 'uel', 'uecl', 'la', 'sa', 'bl', 'l1', 'sl', 'po', 'ne', 'football', 'mls', 'nba', 'el', 'basketball', 'nfl', 'mlb', 'nhl', 'mma', 'golf', 'f1', 'atp', 'cricket', 'boxing'],
  tr: ['sl', 'ucl', 'uel', 'uecl', 'pl', 'la', 'sa', 'bl', 'l1', 'po', 'ne', 'football', 'nba', 'el', 'basketball', 'volleyball', 'f1', 'atp', 'boxing'],
};
/* branş sayfası → o branşa ait robot anahtarları */
export const BRANCH_LGS: Record<string, string[]> = {
  football: ['pl', 'ucl', 'uel', 'uecl', 'la', 'sa', 'bl', 'l1', 'sl', 'po', 'ne', 'mls', 'football'],
  basketball: ['nba', 'el', 'basketball'], 'american-football': ['nfl'], 'motor-racing': ['f1'], tennis: ['atp'], baseball: ['mlb'], hockey: ['nhl'],
  volleyball: ['volleyball'], cricket: ['cricket'], golf: ['golf'], boxing: ['boxing'], mma: ['mma'], cycling: ['cycling'], athletics: ['athletics'],
  rugby: ['rugby'], indoor: ['snooker', 'handball', 'table-tennis', 'badminton'], outdoor: ['cycling', 'skiing'], combat: ['mma', 'boxing', 'wrestling'], snooker: ['snooker'], handball: ['handball'], swimming: ['swimming'], skiing: ['skiing'], 'table-tennis': ['table-tennis'], wrestling: ['wrestling'],
};
/* haber grubu: manşette sırayla karıştırmak için */
export const bucketOf = (lg = '') =>
  ['ucl', 'uel', 'uecl'].includes(lg) ? 'uefa' : lg === 'nba' || lg === 'basketball' ? 'basket' : ['pl', 'la', 'sa', 'bl', 'l1', 'po', 'ne'].includes(lg) ? 'leagues' : ['sl', 'football'].includes(lg) ? 'local' : 'other';

/* ---------------- manşet editörlüğü ----------------
   Türkiye: yalnızca 4 büyük (GS, FB, BJK, TS); TFF / diğer kulüpler yalnızca çok önemli (flaş) bir gelişmede.
   Büyük ligler ve Avrupa kupaları: büyük kulüpler. NBA, EuroLeague, F1, tenis, NFL: hepsi. */
export const BIG4 = /Galatasaray|Fenerbah[cç]e|Be[sş]ikta[sş]|Trabzonspor/i;
export const BIG_CLUBS =
  /Real Madrid|Barcelona|Bar[cç]a|Atl[eé]tico|Manchester City|Man City|Manchester United|Man Utd|Man United|Liverpool|Arsenal|Chelsea|Tottenham|Spurs|Newcastle|Aston Villa|Sevilla|Lyon|Bayern|Dortmund|Leverkusen|Leipzig|Juventus|Inter(?![a-z])|Milan|Napoli|Roma(?![a-z])|Lazio|Atalanta|PSG|Paris Saint|Paris SG|Marseille|Monaco|Benfica|Porto|Sporting|Ajax|PSV|Mbapp[eé]|Haaland|Messi|Ronaldo|Yamal|Vin[ií]cius|Bellingham|Salah|Kane|Arda G[uü]ler|Kenan Y[ıi]ld[ıi]z/i;
export type HeroCand = { title: string; lg: string; flash?: boolean; match?: boolean; preview?: boolean };
/* basketbol ve voleybolda önemli takımlar (4 büyük kuralı yalnızca futbolda) */
export const BIG_BASKET = /Anadolu Efes|Efes|Fenerbah[cç]e Beko|Bah[cç]e[sş]ehir|T[uü]rk Telekom|Galatasaray|Be[sş]ikta[sş]|Kar[sş][ıi]yaka|Euroleague|EuroLeague/i;
export const BIG_VOLLEY = /Vak[ıi]fBank|Eczac[ıi]ba[sş][ıi]|Fenerbah[cç]e|Galatasaray|THY|T[uü]rk Hava Yollar[ıi]|Halkbank|Ziraat|Arkas|Filenin/i;
export function heroWorthy(x: HeroCand, lang: Lang): boolean {
  const t = x.title;
  // yabancı ligler (PL, LaLiga, Serie A, Bundesliga, Ligue 1, Portekiz, Hollanda): flaş haber de olsa yalnızca köklü takımlar manşete girer (Hull City-Sunderland gibi haberler girmez)
  if (['pl', 'la', 'sa', 'bl', 'l1', 'po', 'ne'].includes(x.lg) && !BIG4.test(t)) return BIG_CLUBS.test(t);
  // çok önemli gelişme (ölüm, istifa, görevden alma, federasyon kararı vb. — robot işaretler)
  if (x.flash && !x.match) return true;
  // Şampiyonlar Ligi günleri: bütün maçların önü ve sonucu manşete girebilir
  if (x.lg === 'ucl' && (x.match || x.preview)) return true;
  if (['nba', 'el', 'f1', 'atp', 'nfl', 'mls', 'mlb', 'nhl', 'golf', 'mma', 'boxing'].includes(x.lg)) return true;
  if (x.lg === 'cricket') return lang === 'en';
  if (x.lg === 'basketball') return lang === 'en' || BIG_BASKET.test(t);
  if (x.lg === 'volleyball') return BIG_VOLLEY.test(t);
  if (BIG4.test(t)) return true;
  if (['ucl', 'uel', 'uecl', 'pl', 'la', 'sa', 'bl', 'l1', 'po', 'ne'].includes(x.lg)) return BIG_CLUBS.test(t);
  // Türkiye'deki diğer haberler (Süper Lig'in diğer kulüpleri, TFF ...) manşete girmez; takım ve branş sayfalarında yer alır
  return false;
}
/* aynı kişi / konu manşette iki kez olmasın: başlıktaki özel adlar (genel kelimeler hariç) */
const GENERIC = new Set('Champions League Şampiyonlar Ligi Ligi League Premier Super Süper Lig Europa Avrupa Conference Konferans UEFA NBA NFL Formula Grand Prix World Cup Dünya Kupası Türkiye Turkey England İngiltere The Vexia Sports Real Madrid Manchester City United'.split(' '));
export function subjects(title: string): string[] {
  return (title.match(/(?:^|\s)([A-ZÇĞİÖŞÜ][\p{L}'’.-]{3,})/gu) || []).map((w) => w.trim().replace(/['’].*$/, '')).filter((w, i) => i > 0 || true).filter((w) => !GENERIC.has(w));
}

/* manşet grubu */
export const heroBucket = (x: HeroCand) =>
  BIG4.test(x.title) && !['nba', 'f1', 'atp', 'nfl'].includes(x.lg) ? 'big4' : ['ucl', 'uel', 'uecl'].includes(x.lg) ? 'uefa' : x.lg === 'nba' ? 'nba' : x.lg === 'el' ? 'el' : ['pl', 'la', 'sa', 'bl', 'l1', 'po', 'ne'].includes(x.lg) ? 'leagues' : 'other';
export const big4Team = (t: string) => (t.match(BIG4)?.[0] || '').toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ş/g, 's');

/* sitenin kendi haberleri, başka sayfalardaki haber listeleri için (bütün haberler sitenin kendi sayfasında açılır) */
export type OwnItem = { title: string; desc: string; url: string; img?: string; date?: string };
export async function ownNewsFor(lang: Lang, opt: { lgs?: string[]; re?: RegExp } = {}, n = 30): Promise<OwnItem[]> {
  const rows = await latestNews(lang, 300);
  return rows
    .filter((r) => (!opt.lgs || opt.lgs.includes(r.lg || '')) && (!opt.re || opt.re.test(fold(`${r.title} ${r.summary}`))))
    .slice(0, n)
    .map((r) => ({ title: r.title, desc: r.summary, url: newsPath(lang, r.slug), img: r.image, date: r.published_at }));
}
/* Takım sayfası haberleri: son 7 günde takımın adı geçen "adam gibi" haberler.
   Maç içi anlık haberler ("öne geçti", "eşitledi", "kırmızı kart gördü") ve maçı oynanmış maç önü haberleri girmez.
   Azsa 14 güne, yine azsa takımın liginin haberlerine genişler. */
const LIVE_T = /öne geçti|eşitledi|eşitleniyor|devam ediyor|ilk yarı|devre arası|golüyle eşitli|kırmızı kart gördü|takes? the lead|equalis|level at|half-?time|still (being )?played|goes? ahead|leads? .* at the break/i;
const PRE_T = /hedefliyor|istiyor|hazırlan|hazırlıklarını|maçına çıkıyor|karşılaşacak|ağırlayacak|kadrosunu açıkladı|muhtemel 11|11'i|maç öncesi|maçı öncesi|ilk 11|aim to|aims to|ahead of|preview|prepare|set to face|team news|line-?up|host|hosts/i;
export async function teamNews(lang: Lang, name: string, lgs: string[] = [], n = 40): Promise<OwnItem[]> {
  const re = nameRe(name);
  if (!re) return [];
  const raw = name.trim();
  const ascii = fold(raw);
  const pats = [...new Set([raw, ascii].filter(Boolean))].map((x) => x.replace(/[,()*]/g, ' ').trim());
  const or = pats.flatMap((x) => [`title.ilike.*${encodeURIComponent(x)}*`, `summary.ilike.*${encodeURIComponent(x)}*`]).join(',');
  const since = (d: number) => new Date(Date.now() - d * 86400000).toISOString();
  const good = (r: SportNews) => {
    if (!r.image || JUNK_NEWS.test(r.title || '')) return false;
    if (/#ev-/.test(r.source_url || '') || LIVE_T.test(r.title || '')) return false; // maç içi anlık
    const age = Date.now() - Date.parse(r.published_at);
    if ((/#preview/.test(r.source_url || '') || PRE_T.test(r.title || '')) && age > 10 * 3600000) return false; // eski maç önü
    return re.test(fold(`${r.title} ${r.summary}`));
  };
  // önce başlığında takımın adı geçenler (özetinde geçenler sonra); en üstte (kayan haberler) fotoğrafı manşete uygun olanlar
  const rank = (list: SportNews[]) => {
    const inTitle = list.filter((r) => re.test(fold(r.title || ''))), inSum = list.filter((r) => !re.test(fold(r.title || '')));
    const ordered = [...inTitle, ...inSum];
    const top = ordered.filter((r) => r.hero_ok !== false).slice(0, 5);
    return [...top, ...ordered.filter((r) => !top.includes(r))];
  };
  let rows = await dropPlayedPreviews((await ql(`lang=eq.${lang}&published_at=gte.${since(7)}&or=(${or})&order=published_at.desc&limit=120`, 120)).filter(good));
  if (rows.length < 12) rows = await dropPlayedPreviews((await ql(`lang=eq.${lang}&published_at=gte.${since(30)}&or=(${or})&order=published_at.desc&limit=160`, 300)).filter(good));
  const toItem = (r: SportNews): OwnItem => ({ title: r.title, desc: r.summary, url: newsPath(lang, r.slug), img: r.image, date: r.published_at });
  const out = rank(rows).slice(0, n).map(toItem);
  // takımın kendi haberi çok azsa (6'dan az) ligin haberleriyle tamamlanır
  if (out.length < 6 && lgs.length) {
    const more = (await latestNews(lang, 120, lgs)).filter((r) => r.image && !/#ev-/.test(r.source_url || '') && !LIVE_T.test(r.title || '') && !out.some((o) => o.title === r.title));
    out.push(...more.slice(0, 6 - out.length).map(toItem));
  }
  return out;
}
/* ad → arama ifadesi (tam ad ya da uzun kelimeleri) */
const fold = (t: string) => t.toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ü/g, 'u').normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
const GENERIC_NAME = new Set(['united', 'city', 'madrid', 'club', 'real', 'sporting', 'inter', 'athletic', 'sport', 'spor', 'calcio', 'football']);
/* ad → arama ifadesi: Türkçe harf farkı gözetmez (Fenerbahce = Fenerbahçe); "United", "Madrid" gibi tek başına genel kelimeler kullanılmaz */
export function nameRe(name: string): RegExp | undefined {
  const n = fold(name).replace(/[.*+?^${}()|[\]\\]/g, '').trim();
  if (!n) return undefined;
  const words = n.split(/\s+/).filter((w) => w.length >= 5 && !GENERIC_NAME.has(w));
  const alts = [n, ...(n.split(/\s+/).length > 1 ? words : [])];
  return new RegExp(`(^|[^a-z])(${alts.join('|')})([^a-z]|$)`, 'i');
}

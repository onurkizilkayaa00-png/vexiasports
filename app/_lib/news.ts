// Robotun yazdığı haberler (Supabase "sport_news" tablosu). Site yalnızca okur (publishable anahtar).
import type { Lang } from './i18n';

const URL_BASE = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY || '';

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

export const newsPath = (lang: Lang, slug: string) => `${lang === 'tr' ? '/tr' : ''}/news/${slug}`;

export async function newsBySlug(lang: Lang, slug: string): Promise<SportNews | null> {
  const rows = await q<SportNews>(`sport_news?select=*&lang=eq.${lang}&slug=eq.${encodeURIComponent(slug)}&limit=1`);
  return rows[0] || null;
}

/** en yeni haberler (isteğe bağlı lig filtresi) — tam metin olmadan */
export async function latestNews(lang: Lang, n = 30, lg?: string | string[]): Promise<SportNews[]> {
  // select=* : hero_ok / flash sütunları eklenmemiş olsa da çalışsın
  const f = !lg ? '' : Array.isArray(lg) ? `&lg=in.(${lg.join(',')})` : `&lg=eq.${lg}`;
  const rows = await q<SportNews>(`sport_news?select=*&lang=eq.${lang}${f}&order=published_at.desc&limit=${n}`, 60);
  // fantezi lig / bahis içerikleri sitede hiç gösterilmez; logo / yer tutucu görseller gösterilmez (robot gerçek fotoğrafla değiştirir)
  return (rows || []).filter((r) => !JUNK_NEWS.test(r.title || '')).map((r) => (r.image && LOGO_IMG.test(r.image) ? { ...r, image: undefined } : r));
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
  en: ['pl', 'ucl', 'uel', 'uecl', 'la', 'sa', 'bl', 'l1', 'sl', 'po', 'ne', 'football', 'nba', 'el', 'basketball', 'nfl', 'f1', 'atp', 'cricket', 'boxing'],
  tr: ['sl', 'ucl', 'uel', 'uecl', 'pl', 'la', 'sa', 'bl', 'l1', 'po', 'ne', 'football', 'nba', 'el', 'basketball', 'volleyball', 'f1', 'atp', 'boxing'],
};
/* branş sayfası → o branşa ait robot anahtarları */
export const BRANCH_LGS: Record<string, string[]> = {
  football: ['pl', 'ucl', 'uel', 'uecl', 'la', 'sa', 'bl', 'l1', 'sl', 'po', 'ne', 'football'],
  basketball: ['nba', 'el', 'basketball'], 'american-football': ['nfl'], 'motor-racing': ['f1'], tennis: ['atp'], baseball: ['mlb'], hockey: ['nhl'],
  volleyball: ['volleyball'], cricket: ['cricket'], golf: ['golf'], boxing: ['boxing'], mma: ['mma'], cycling: ['cycling'], athletics: ['athletics'],
  rugby: ['rugby'], snooker: ['snooker'], handball: ['handball'], swimming: ['swimming'], skiing: ['skiing'], 'table-tennis': ['table-tennis'], wrestling: ['wrestling'],
};
/* haber grubu: manşette sırayla karıştırmak için */
export const bucketOf = (lg = '') =>
  ['ucl', 'uel', 'uecl'].includes(lg) ? 'uefa' : lg === 'nba' || lg === 'basketball' ? 'basket' : ['pl', 'la', 'sa', 'bl', 'l1', 'po', 'ne'].includes(lg) ? 'leagues' : ['sl', 'football'].includes(lg) ? 'local' : 'other';

/* ---------------- manşet editörlüğü ----------------
   Türkiye: yalnızca 4 büyük (GS, FB, BJK, TS); TFF / diğer kulüpler yalnızca çok önemli (flaş) bir gelişmede.
   Büyük ligler ve Avrupa kupaları: büyük kulüpler. NBA, EuroLeague, F1, tenis, NFL: hepsi. */
export const BIG4 = /Galatasaray|Fenerbah[cç]e|Be[sş]ikta[sş]|Trabzonspor/i;
export const BIG_CLUBS =
  /Real Madrid|Barcelona|Bar[cç]a|Atl[eé]tico|Manchester City|Man City|Manchester United|Man Utd|Man United|Liverpool|Arsenal|Chelsea|Tottenham|Spurs|Newcastle|Aston Villa|Bayern|Dortmund|Leverkusen|Leipzig|Juventus|Inter(?![a-z])|Milan|Napoli|Roma(?![a-z])|Lazio|Atalanta|PSG|Paris Saint|Paris SG|Marseille|Monaco|Benfica|Porto|Sporting|Ajax|PSV|Mbapp[eé]|Haaland|Messi|Ronaldo|Yamal|Vin[ií]cius|Bellingham|Salah|Kane|Arda G[uü]ler|Kenan Y[ıi]ld[ıi]z/i;
export type HeroCand = { title: string; lg: string; flash?: boolean; match?: boolean; preview?: boolean };
/* basketbol ve voleybolda önemli takımlar (4 büyük kuralı yalnızca futbolda) */
export const BIG_BASKET = /Anadolu Efes|Efes|Fenerbah[cç]e Beko|Bah[cç]e[sş]ehir|T[uü]rk Telekom|Galatasaray|Be[sş]ikta[sş]|Kar[sş][ıi]yaka|Euroleague|EuroLeague/i;
export const BIG_VOLLEY = /Vak[ıi]fBank|Eczac[ıi]ba[sş][ıi]|Fenerbah[cç]e|Galatasaray|THY|T[uü]rk Hava Yollar[ıi]|Halkbank|Ziraat|Arkas|Filenin/i;
export function heroWorthy(x: HeroCand, lang: Lang): boolean {
  const t = x.title;
  // çok önemli gelişme (ölüm, istifa, görevden alma, federasyon kararı vb. — robot işaretler)
  if (x.flash && !x.match) return true;
  // Şampiyonlar Ligi günleri: bütün maçların önü ve sonucu manşete girebilir
  if (x.lg === 'ucl' && (x.match || x.preview)) return true;
  if (['nba', 'el', 'f1', 'atp', 'nfl'].includes(x.lg)) return true;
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

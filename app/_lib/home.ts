import { fixCaps } from './text';
// Ana sayfa verisi: manşet haberleri (en önemli ligler + ziyaretçinin ülkesinin ligi) ve canlı puan durumları.
import { branchBySlug, compOf, leagueLogo, tableFor, type Table } from '@/app/_lib/sports';

const SITE = 'https://site.api.espn.com/apis/site/v2/sports';
export type HomeStory = { title: string; desc: string; img: string; url: string; league: string; lg: string; date?: string; logo?: string };

/* anahtar → [ESPN yolu, görünen ad] */
const SRC: Record<string, [string, string]> = {
  pl: ['soccer/eng.1', 'Premier League'], ucl: ['soccer/uefa.champions', 'Champions League'], nba: ['basketball/nba', 'NBA'],
  la: ['soccer/esp.1', 'LaLiga'], bl: ['soccer/ger.1', 'Bundesliga'], sa: ['soccer/ita.1', 'Serie A'], uecl: ['soccer/uefa.europa.conf', 'Conference League'],
  uel: ['soccer/uefa.europa', 'Europa League'], l1: ['soccer/fra.1', 'Ligue 1'], sl: ['soccer/tur.1', 'Süper Lig'], po: ['soccer/por.1', 'Primeira Liga'],
  ne: ['soccer/ned.1', 'Eredivisie'], nfl: ['football/nfl', 'NFL'], f1: ['racing/f1', 'Formula 1'], atp: ['tennis/atp', 'Tennis'],
};
const BASE = ['pl', 'ucl', 'nba', 'la', 'bl', 'sa', 'uecl', 'uel', 'l1', 'nfl', 'f1', 'atp'];
/* ülke kodu → o ülkenin ligi */
export const COUNTRY_LG: Record<string, string> = { TR: 'sl', GB: 'pl', IE: 'pl', ES: 'la', IT: 'sa', DE: 'bl', AT: 'bl', CH: 'bl', FR: 'l1', BE: 'l1', PT: 'po', NL: 'ne', US: 'nba', CA: 'nba' };

async function news(key: string): Promise<HomeStory[]> {
  try {
    // ligin güncel resmî logosu (ESPN, koyu zemin sürümü)
    const [r, logo] = await Promise.all([fetch(`${SITE}/${SRC[key][0]}/news?limit=15`, { next: { revalidate: 900 } }), key === 'sl' ? Promise.resolve('/logos/superlig-hero.png') : leagueLogo(SRC[key][0])]);
    const d = r.ok ? await r.json() : null;
    return (d?.articles || [])
      .map((a: any) => ({ title: fixCaps(a.headline || ''), desc: a.description || '', img: a.images?.find((i: any) => (i.width || 0) >= 600)?.url || a.images?.[0]?.url || '', url: a.links?.web?.href || '', league: SRC[key][1], lg: key, date: a.published, logo: key === 'atp' ? undefined : logo }))
      .filter((s: HomeStory) => s.title && s.url && s.img);
  } catch {
    return [];
  }
}

export async function homeNews(country?: string): Promise<HomeStory[]> {
  const local0 = country ? COUNTRY_LG[country] : undefined;
  const local = local0 === 'sl' ? undefined : local0; // Süper Lig haberleri gizli; puan durumu sırası homeTables'ta kalır
  const keys = local ? [local, ...BASE.filter((k) => k !== local)] : BASE;
  const lists = await Promise.all(keys.map(news));
  // sırayla: her turda ülkenin ligi 2 haber, diğer büyük liglerden birer haber
  const out: HomeStory[] = [];
  const seen = new Set<string>();
  const push = (s?: HomeStory) => { if (s && !seen.has(s.url)) { seen.add(s.url); out.push(s); } };
  for (let i = 0; i < 15 && out.length < 40; i++) {
    lists.forEach((l, k) => {
      push(l[local && k === 0 ? i * 2 : i]);
      if (local && k === 0) push(l[i * 2 + 1]);
    });
  }
  // manşete uzun başlıklar gelmesin: kısa başlıklılar öne
  // manşet: telefonda tam 2 satıra oturan uzunlukta başlıklar öne (40–60 karakter)
  const short = out.filter((x) => x.title.length >= 40 && x.title.length <= 60);
  const long = out.filter((x) => x.title.length < 40 || x.title.length > 60);
  return [...short.slice(0, 15), ...long, ...short.slice(15)];
}

const TABLE_KEYS: [string, string][] = [
  ['football', 'super-lig'], ['football', 'premier-league'], ['football', 'laliga'], ['football', 'serie-a'], ['football', 'bundesliga'], ['football', 'ligue-1'],
  ['football', 'primeira-liga'], ['football', 'eredivisie'], ['football', 'champions-league'], ['basketball', 'nba'], ['american-football', 'nfl'],
  ['football', 'mls'], ['hockey', 'nhl'], ['motor-racing', 'formula-1'], ['tennis', 'atp'],
];
const LOCAL_TABLE: Record<string, string> = { sl: 'super-lig', pl: 'premier-league', la: 'laliga', sa: 'serie-a', bl: 'bundesliga', l1: 'ligue-1', po: 'primeira-liga', ne: 'eredivisie', nba: 'nba' };

export async function homeTables(country?: string): Promise<Table[]> {
  const local = country ? LOCAL_TABLE[COUNTRY_LG[country]] : undefined;
  // Türkiye dışında Süper Lig, büyük liglerden sonra gelir
  const keys = local ? [TABLE_KEYS.find(([, c]) => c === local)!, ...TABLE_KEYS.filter(([, c]) => c !== local)] : [TABLE_KEYS[1], TABLE_KEYS[2], TABLE_KEYS[3], TABLE_KEYS[4], TABLE_KEYS[5], TABLE_KEYS[0], ...TABLE_KEYS.slice(6)];
  const tables = await Promise.all(keys.map(([b, c]) => { const B = branchBySlug(b); const C = B && compOf(B, c); return C ? tableFor(C) : Promise.resolve(null); }));
  return tables.filter(Boolean) as Table[];
}

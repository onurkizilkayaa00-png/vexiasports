// Ana sayfa (İngilizce: /, Türkçe: /tr). Tasarım HomeClient.tsx'te. Sunucu; manşet haberlerini (20),
// canlı puan durumlarını (ülkenin ligi önce), bugünün maçlarını ve 50 Shorts'u hazırlar.
import { headers } from 'next/headers';
import HomeClient from '@/app/HomeClient';
import { LangProvider } from '@/app/_components/Lang';
import { leagueLogo, pageShorts, scoresFor, type ScoreItem } from '@/app/_lib/sports';
import { todayGames } from '@/app/_lib/today';
import { homeNews, homeTables } from '@/app/_lib/home';
import { tr, type Lang } from '@/app/_lib/i18n';
import { POPULAR, latestNews, newsPath, revFor } from '@/app/_lib/news';
import { buildHeadline, dropOldPreviews } from '@/app/_lib/headline';

// aynı fotoğraf farklı boyutta da aynı sayılır
const photoKey = (u: string) => { const n = String(u || '').split(/[?#]/)[0].split('/').pop()!.replace(/\.[a-z0-9]+$/i, '').replace(/_\d+x\d+.*$/, ''); return n.length >= 10 ? n : String(u || '').split(/[?#]/)[0]; };
const all48 = <T extends { date?: string; img: string }>(l: T[]) => l.filter((x) => x.img && Date.now() - Date.parse(x.date || '') < 72 * 3600000).sort((a, b) => (b.date || '').localeCompare(a.date || ''));

/* sayfanın altındaki branş bölümleri → robotun lig / branş anahtarları */
const BLOCK_LGS: Record<string, string[]> = {
  football: ['pl', 'ucl', 'uel', 'uecl', 'la', 'sa', 'bl', 'l1', 'sl', 'po', 'ne', 'mls', 'football'], nfl: ['nfl'], nba: ['nba', 'el', 'basketball'], mlb: ['mlb'], hockey: ['nhl'],
  cricket: ['cricket'], atp: ['atp'], boxing: ['boxing'], f1: ['f1'], volleyball: ['volleyball'], tabletennis: ['table-tennis'], rugby: ['rugby'], pga: ['golf'],
  athletics: ['athletics'], swimming: ['swimming'], indoor: ['snooker'], action: ['cycling', 'skiing'], combat: ['mma', 'wrestling'],
};

/* robotun lig anahtarı → ESPN yolu (logo için) */
const LG_PATH: Record<string, string> = {
  pl: 'soccer/eng.1', ucl: 'soccer/uefa.champions', uel: 'soccer/uefa.europa', uecl: 'soccer/uefa.europa.conf', la: 'soccer/esp.1', sa: 'soccer/ita.1',
  bl: 'soccer/ger.1', l1: 'soccer/fra.1', po: 'soccer/por.1', ne: 'soccer/ned.1', nba: 'basketball/nba', nfl: 'football/nfl', f1: 'racing/f1',
  mls: 'soccer/usa.1', mlb: 'baseball/mlb', nhl: 'hockey/nhl',
};
/* sitenin kendi haberleri (robot yazar, detay sayfası sitede) — manşette önce bunlar gelir */
async function ownNews(lang: Lang) {
  // ana sayfada yalnızca popüler ligler / branşlar; diğerleri kendi branş sayfasında
  const rows = (await tm('latest220', latestNews(lang, 220))).filter((r) => r.image && POPULAR[lang].includes(r.lg || ''));
  // son 4 saatin flaş haberleri (maç sonucu, kırmızı kart, gol) en önde
  const fresh = (r: (typeof rows)[number]) => r.flash && Date.now() - Date.parse(r.published_at) < 4 * 3600000;
  rows.sort((a, b) => Number(!!fresh(b)) - Number(!!fresh(a)) || b.published_at.localeCompare(a.published_at));
  // lig logosu her haber için ayrı aranıyordu (220 haber = 220 ESPN verisi okuma, ~2 sn); şimdi her lig için bir kere aranır
  const paths = [...new Set(rows.map((r) => LG_PATH[r.lg || '']).filter(Boolean))];
  const logoMap = new Map(await tm('logos', Promise.all(paths.map(async (pa) => [pa, await leagueLogo(pa)] as const))));
  return Promise.all(
    rows.map(async (r) => ({
      heroOk: r.hero_ok !== false, flash: !!r.flash, match: /#(final|ev-)/.test(r.source_url), preview: /#preview/.test(r.source_url), src: r.source_url,
      title: r.title, desc: r.summary, img: r.image!, url: newsPath(lang, r.slug), league: tr(lang, r.league || 'Sports'), lg: r.lg || '',
      date: r.published_at, logo: r.lg === 'sl' ? '/logos/superlig-hero.png' : LG_PATH[r.lg || ''] ? logoMap.get(LG_PATH[r.lg!]) : undefined,
    }))
  );
}

const TM: Record<string, number> = {};
const tm = <T,>(k: string, p: Promise<T>): Promise<T> => { const a = Date.now(); return p.then((v) => { TM[k] = Date.now() - a; return v; }); };

export default async function HomeView({ lang }: { lang: Lang }) {
  const T0 = Date.now();
  // İngilizce sürümde Süper Lig (haber ve puan durumu) başta gösterilmez; Türkiye'den gelen ama İngilizce seçen ziyaretçi dahil
  const hd = await headers();
  const c0 = (hd.get('cf-ipcountry') || hd.get('x-vercel-ip-country') || undefined)?.toUpperCase();
  const country = lang === 'tr' ? 'TR' : c0 === 'TR' ? undefined : c0;
  const blocks: Record<string, { title: string; url: string; img: string; league: string; date: string }[]> = {};
  // her branşın kendi haberleri (küçük branşların eski haberleri de gelir)
  // branş kutuları diğer işlerle AYNI ANDA çalışır (önceden sırayla bekliyordu)
  const perBlockP = tm('blocks19', Promise.all(Object.entries(BLOCK_LGS).map(async ([k, lgs]) => [k, await latestNews(lang, 30, lgs, revFor(lgs))] as const)));
  const [shorts, ext, own0, tables, scores, today, perBlock] = await Promise.all([
    tm('shorts', pageShorts(lang === 'tr' ? 'home_tr' : 'home')), Promise.resolve([] as unknown[]), tm('ownNews', ownNews(lang)), tm('tables', homeTables(country)), Promise.resolve([] as ScoreItem[]), tm('today', todayGames(lang)), perBlockP,
  ]);
  const rawBlocks: Record<string, Awaited<ReturnType<typeof latestNews>>> = {};
  for (const [k, rows] of perBlock) {
    // manşete çıkabilen branşların kutuları yalnızca manşet kontrolünden geçmiş (hero_ok) haberlerle dolar; küçük branşlar günlük kendi haberleriyle
    let list = rows.filter((r) => r.image);
    // Basketbol: NBA ağırlıklı; EuroLeague varsa eklenir; en fazla 1 WNBA / diğer basketbol (kolej yok)
    if (k === 'nba') {
      const nba = list.filter((r) => r.lg === 'nba'), el = list.filter((r) => r.lg === 'el'), other = list.filter((r) => r.lg === 'basketball' && /wnba/i.test(`${r.league} ${r.title} ${r.summary}`));
      list = [...nba.slice(0, 3), ...el.slice(0, 1), ...other.slice(0, 1), ...nba.slice(3)];
    }
    rawBlocks[k] = list;
  }
  // MANŞET (20) ve ALT MANŞET (20): editörlük kuralları app/_lib/headline.ts'te
  const own = dropOldPreviews(own0, today); // biten maçın maç önü haberleri ana sayfadan tamamen kalkar
  const { hero, sub } = buildHeadline(lang, own, today, c0);
  void ext;
  const rest = sub;
  // sayfanın altındaki branş bölümleri: manşet / alt manşet / listede olmayan haberler (her bölüm tam 5 haberle)
  const _lnPre = 0; void _lnPre;
  const listNews = all48(own).filter((x) => !hero.includes(x) && !sub.includes(x)).slice(0, 4);
  const shown = new Set([...hero, ...sub, ...listNews].map((x) => x.url));
  // bölümler: manşette olmayan haberler önce; 5'e tamamlanmazsa manşettekiler de girer (gerçek haber varken örnek haber gösterilmez)
  /* Branş widget'ları:
     - manşete çıkabilen branşlar (popüler ligler): haber önce manşetten alt manşete, oradan kendi widget'ına düşer (manşet / alt manşet / listedekiler widget'a girmez)
     - manşete hiç çıkmayan branşlar: günde 1 kere (sabah 09:00, Türkiye saati) güncellenir, gün boyu aynı 5 haber kalır */
  const cut = Math.floor((Date.now() + 3 * 3600000 - 9 * 3600000) / 86400000) * 86400000 + 9 * 3600000 - 3 * 3600000; // her gün 09:00 (Türkiye)
  const pop = POPULAR[lang];
  for (const [k, list] of Object.entries(rawBlocks)) {
    const free = list.filter((r) => (pop.includes(r.lg || '') ? !shown.has(newsPath(lang, r.slug)) : Date.parse(r.published_at) < cut));
    const rest2 = list.filter((r) => !free.includes(r));
    // aynı fotoğraf bir bölümde iki kez görünmez
    const seenImg = new Set<string>();
    const uniq = [...free, ...rest2].filter((r) => { const u = photoKey(r.image || ''); if (seenImg.has(u)) return false; seenImg.add(u); return true; });
    blocks[k] = uniq.slice(0, 5).map((r) => ({ title: r.title, url: newsPath(lang, r.slug), img: r.image!, league: tr(lang, r.league || 'Sports'), date: r.published_at }));
  }
  return (
    <LangProvider lang={lang}>
      <script id="vx-timing" type="application/json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ own0: own0.length, own: own.length, maxIdx: Math.max(...[...hero, ...sub, ...listNews].map((x) => own.findIndex((o) => o.url === x.url))), used: hero.length + sub.length + listNews.length, ...TM, total: Date.now() - T0 }) }} />
      <HomeClient liveShorts={shorts} heroNews={hero} featNews={rest} listNews={listNews} tables={tables} scores={scores} today={today} blocks={blocks} now={Date.now()} matchPrefer={lang === 'tr' ? tr(lang, 'Süper Lig') : c0 === 'US' ? 'NBA' : undefined} />
    </LangProvider>
  );
}

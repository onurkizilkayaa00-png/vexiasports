// Ana sayfa (İngilizce: /, Türkçe: /tr). Tasarım HomeClient.tsx'te. Sunucu; manşet haberlerini (15),
// canlı puan durumlarını (ülkenin ligi önce), bugünün maçlarını ve 50 Shorts'u hazırlar.
import { headers } from 'next/headers';
import HomeClient from '@/app/HomeClient';
import { LangProvider } from '@/app/_components/Lang';
import { leagueLogo, pageShorts, scoresFor, todayScoresFor, type ScoreItem } from '@/app/_lib/sports';
import { homeNews, homeTables } from '@/app/_lib/home';
import { trHomeNews } from '@/app/_lib/trnews';
import { tr, type Lang } from '@/app/_lib/i18n';
import { POPULAR, big4Team, heroBucket, heroWorthy, latestNews, newsPath, sameStory, titleTokens } from '@/app/_lib/news';

/* sayfanın altındaki branş bölümleri → robotun lig / branş anahtarları */
const BLOCK_LGS: Record<string, string[]> = {
  football: ['pl', 'ucl', 'uel', 'uecl', 'la', 'sa', 'bl', 'l1', 'sl', 'po', 'ne', 'football'], nfl: ['nfl'], nba: ['nba', 'el', 'basketball'], mlb: ['mlb'], hockey: ['nhl'],
  cricket: ['cricket'], atp: ['atp'], boxing: ['boxing'], f1: ['f1'], volleyball: ['volleyball'], tabletennis: ['table-tennis'], rugby: ['rugby'], pga: ['golf'],
  athletics: ['athletics'], swimming: ['swimming'], indoor: ['snooker'], action: ['cycling', 'skiing'], combat: ['mma', 'wrestling'],
};

/* robotun lig anahtarı → ESPN yolu (logo için) */
const LG_PATH: Record<string, string> = {
  pl: 'soccer/eng.1', ucl: 'soccer/uefa.champions', uel: 'soccer/uefa.europa', uecl: 'soccer/uefa.europa.conf', la: 'soccer/esp.1', sa: 'soccer/ita.1',
  bl: 'soccer/ger.1', l1: 'soccer/fra.1', po: 'soccer/por.1', ne: 'soccer/ned.1', nba: 'basketball/nba', nfl: 'football/nfl', f1: 'racing/f1',
};
/* sitenin kendi haberleri (robot yazar, detay sayfası sitede) — manşette önce bunlar gelir */
async function ownNews(lang: Lang) {
  // ana sayfada yalnızca popüler ligler / branşlar; diğerleri kendi branş sayfasında
  const rows = (await latestNews(lang, 80)).filter((r) => r.image && POPULAR[lang].includes(r.lg || ''));
  // son 4 saatin flaş haberleri (maç sonucu, kırmızı kart, gol) en önde
  const fresh = (r: (typeof rows)[number]) => r.flash && Date.now() - Date.parse(r.published_at) < 4 * 3600000;
  rows.sort((a, b) => Number(!!fresh(b)) - Number(!!fresh(a)) || b.published_at.localeCompare(a.published_at));
  return Promise.all(
    rows.map(async (r) => ({
      heroOk: r.hero_ok !== false, flash: !!r.flash, match: /#(final|ev-)/.test(r.source_url),
      title: r.title, desc: r.summary, img: r.image!, url: newsPath(lang, r.slug), league: tr(lang, r.league || 'Sports'), lg: r.lg || '',
      date: r.published_at, logo: r.lg === 'sl' ? '/logos/superlig-hero.png' : LG_PATH[r.lg || ''] ? await leagueLogo(LG_PATH[r.lg!]) : undefined,
    }))
  );
}

// "Today's Matches" ve alttaki canlı skor bandı: ESPN'den gerçek maçlar
const HOME_SCORES: [string, string][] = [
  ['soccer/uefa.champions', 'UEFA Champions League'], ['soccer/eng.1', 'Premier League'], ['soccer/esp.1', 'LaLiga'], ['soccer/ita.1', 'Serie A'],
  ['soccer/ger.1', 'Bundesliga'], ['soccer/fra.1', 'Ligue 1'], ['soccer/tur.1', 'Süper Lig'], ['soccer/uefa.europa', 'Europa League'],
  ['soccer/uefa.europa.conf', 'Conference League'], ['basketball/nba', 'NBA'], ['football/nfl', 'NFL'], ['hockey/nhl', 'NHL'], ['soccer/usa.1', 'MLS'],
];
const homeScores = async (lang: Lang): Promise<ScoreItem[]> => {
  // Türkçede Süper Lig, Şampiyonlar Ligi'nden hemen sonra
  const list = lang === 'tr' ? [HOME_SCORES[0], HOME_SCORES[6], ...HOME_SCORES.filter((_, i) => i !== 0 && i !== 6)] : HOME_SCORES;
  return (await Promise.all(list.map(([p, label]) => scoresFor([p], 16).then((a) => a.map((x) => ({ ...x, lg: tr(lang, label) })))))).flat();
};
/* "Bugünün maçları" kutusu: bugünün (ve saat farkı için dün/yarının) fikstürü */
const todayGames = async (lang: Lang): Promise<ScoreItem[]> => {
  const list = lang === 'tr' ? [HOME_SCORES[0], HOME_SCORES[6], ...HOME_SCORES.filter((_, i) => i !== 0 && i !== 6)] : HOME_SCORES;
  return (await Promise.all(list.map(([p, label]) => todayScoresFor([p], 40).then((a) => a.map((x) => ({ ...x, lg: tr(lang, label) })))))).flat();
};

export default async function HomeView({ lang }: { lang: Lang }) {
  // İngilizce sürümde Süper Lig (haber ve puan durumu) başta gösterilmez; Türkiye'den gelen ama İngilizce seçen ziyaretçi dahil
  const c0 = (await headers()).get('x-vercel-ip-country') || undefined;
  const country = lang === 'tr' ? 'TR' : c0 === 'TR' ? undefined : c0;
  const blockRows = await latestNews(lang, 300);
  const blocks: Record<string, { title: string; url: string; img: string; league: string; date: string }[]> = {};
  for (const [k, lgs] of Object.entries(BLOCK_LGS))
    blocks[k] = blockRows.filter((r) => r.image && lgs.includes(r.lg || '')).slice(0, 5).map((r) => ({ title: r.title, url: newsPath(lang, r.slug), img: r.image!, league: tr(lang, r.league || 'Sports'), date: r.published_at }));
  const [shorts, ext, own, tables, scores, today] = await Promise.all([
    pageShorts('home'), Promise.resolve([] as unknown[]), ownNews(lang), homeTables(country), homeScores(lang), todayGames(lang),
  ]);
  // aynı olayı anlatan haberler bir kez: önce kendi haberlerimiz, dış kaynaklılar yalnızca yeni bir olaysa
  const seen: Set<string>[] = [];
  const uniq = <T extends { title: string }>(list: T[]) => list.filter((x) => { const t = titleTokens(x.title); if (seen.some((s) => sameStory(s, t))) return false; seen.push(t); return true; });
  const mine = uniq(own);
  // dış kaynaklı haberler (başka sitelere giden) artık gösterilmez: bütün haberler sitenin kendi sayfasında açılır
  void ext;
  const others: typeof mine = [];
  // MANŞET (15 haber, masaüstü ve telefonda aynı):
  //  - yakın çekim / bulanık fotoğraflılar girmez (aşağıdaki listelere iner)
  //  - editörlük kuralları: heroWorthy (Türkiye'de 4 büyük, büyük liglerde büyük kulüpler, NBA, EuroLeague ...)
  //  - önce son 4 saatin flaşları, sonra gruplar sırayla; 4 büyükten her birinden en fazla bir haber, araya serpiştirilmiş
  type H = (typeof mine)[number] | (typeof others)[number];
  const worthy = (x: H) => heroWorthy({ title: x.title, lg: x.lg, flash: 'flash' in x ? x.flash : false, match: 'match' in x ? x.match : false }, lang);
  const ownOk = mine.filter((x) => x.heroOk && worthy(x));
  const flashFirst = ownOk.filter((x) => x.flash && Date.now() - Date.parse(x.date || '') < 4 * 3600000).slice(0, 4);
  const pool: H[] = [...ownOk.filter((x) => !flashFirst.includes(x)), ...others.filter(worthy)];
  // 4 büyüğün maç günleri: maçı biten takım (son 30 saat) manşette 5 haber, bugün maçı olan takım 2 haber, diğer günler 1 haber
  const quota: Record<string, number> = {};
  for (const g of today) {
    const names = (g.teams || []).map((t) => t.name).join(' ');
    const tm = big4Team(names);
    if (!tm) continue;
    const age = Date.now() - Date.parse(g.date);
    const q = g.state === 'post' && age < 30 * 3600000 ? 5 : g.state !== 'post' && age > -20 * 3600000 ? 2 : 1;
    quota[tm] = Math.max(quota[tm] || 1, q);
  }
  const groups: Record<string, H[]> = {};
  const cnt: Record<string, number> = {};
  flashFirst.forEach((x) => { const tm = big4Team(x.title); if (tm) cnt[tm] = (cnt[tm] || 0) + 1; });
  for (const x of pool) {
    let b = heroBucket({ title: x.title, lg: x.lg });
    if (b === 'big4') {
      const tm = big4Team(x.title);
      if ((cnt[tm] || 0) >= (quota[tm] || 1)) continue;
      cnt[tm] = (cnt[tm] || 0) + 1;
      if ((quota[tm] || 1) > 1) b = 'matchday'; // maç günü haberleri öne ve araya serpiştirilir
    }
    (groups[b] ||= []).push(x);
  }
  const order = (lang === 'tr' ? ['matchday', 'uefa', 'matchday', 'nba', 'big4', 'leagues', 'el', 'other'] : ['uefa', 'leagues', 'nba', 'matchday', 'other', 'el', 'big4']).map((k) => groups[k] || []);
  const mixed: H[] = [];
  while (order.some((g) => g.length)) for (const g of order) if (g.length) mixed.push(g.shift()!);
  // 15'i dolduracak kadar kurala uyan haber yoksa kendi haberlerimizin diğerleriyle tamamlanır (örnek içerik hiç gösterilmez)
  const base = [...flashFirst, ...mixed];
  const fill = [...mine.filter((x) => x.heroOk), ...mine].filter((x, i, a) => !base.includes(x) && a.indexOf(x) === i);
  // aynı fotoğraf iki haberde kullanılmaz
  const imgs = new Set<string>();
  const hero = [...base, ...fill].filter((x) => { const k = (x.img || '').split('?')[0]; if (!k || imgs.has(k)) return false; imgs.add(k); return true; }).slice(0, 15);
  const used = new Set(hero.map((x) => x.url));
  const rest = [...mine.filter((x) => !used.has(x.url)), ...others.filter((x) => !used.has(x.url))];
  return (
    <LangProvider lang={lang}>
      <HomeClient liveShorts={shorts} heroNews={hero} featNews={rest.slice(0, 5)} listNews={rest.slice(5, 9)} tables={tables} scores={scores} today={today} blocks={blocks} now={Date.now()} />
    </LangProvider>
  );
}

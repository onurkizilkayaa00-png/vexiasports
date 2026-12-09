// Ana sayfa (İngilizce: /, Türkçe: /tr). Tasarım HomeClient.tsx'te. Sunucu; manşet haberlerini (15),
// canlı puan durumlarını (ülkenin ligi önce), bugünün maçlarını ve 50 Shorts'u hazırlar.
import { headers } from 'next/headers';
import HomeClient from '@/app/HomeClient';
import { LangProvider } from '@/app/_components/Lang';
import { leagueLogo, pageShorts, scoresFor, type ScoreItem } from '@/app/_lib/sports';
import { scoreOrder, todayGames } from '@/app/_lib/today';
import { homeNews, homeTables } from '@/app/_lib/home';
import { trHomeNews } from '@/app/_lib/trnews';
import { tr, type Lang } from '@/app/_lib/i18n';
import { POPULAR, big4Team, heroBucket, heroWorthy, latestNews, newsPath, sameStory, subjects, titleTokens } from '@/app/_lib/news';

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
      heroOk: r.hero_ok !== false, flash: !!r.flash, match: /#(final|ev-)/.test(r.source_url), preview: /#preview/.test(r.source_url),
      title: r.title, desc: r.summary, img: r.image!, url: newsPath(lang, r.slug), league: tr(lang, r.league || 'Sports'), lg: r.lg || '',
      date: r.published_at, logo: r.lg === 'sl' ? '/logos/superlig-hero.png' : LG_PATH[r.lg || ''] ? await leagueLogo(LG_PATH[r.lg!]) : undefined,
    }))
  );
}

// alttaki canlı skor bandı: ESPN'den gerçek maçlar (bugünün maçları kutusu: app/_lib/today.ts)
const homeScores = async (lang: Lang): Promise<ScoreItem[]> =>
  (await Promise.all(scoreOrder(lang).map(([p, label]) => scoresFor([p], 16).then((a) => a.map((x) => ({ ...x, lg: tr(lang, label) })))))).flat();

export default async function HomeView({ lang }: { lang: Lang }) {
  // İngilizce sürümde Süper Lig (haber ve puan durumu) başta gösterilmez; Türkiye'den gelen ama İngilizce seçen ziyaretçi dahil
  const c0 = (await headers()).get('x-vercel-ip-country') || undefined;
  const country = lang === 'tr' ? 'TR' : c0 === 'TR' ? undefined : c0;
  const blockRows = await latestNews(lang, 300);
  const blocks: Record<string, { title: string; url: string; img: string; league: string; date: string }[]> = {};
  for (const [k, lgs] of Object.entries(BLOCK_LGS))
    blocks[k] = blockRows.filter((r) => r.image && lgs.includes(r.lg || '')).slice(0, 25).map((r) => ({ title: r.title, url: newsPath(lang, r.slug), img: r.image!, league: tr(lang, r.league || 'Sports'), date: r.published_at }));
  const [shorts, ext, own, tables, scores, today] = await Promise.all([
    pageShorts(lang === 'tr' ? 'home_tr' : 'home'), Promise.resolve([] as unknown[]), ownNews(lang), homeTables(country), homeScores(lang), todayGames(lang),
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
  const worthy = (x: H) => heroWorthy({ title: x.title, lg: x.lg, flash: 'flash' in x ? x.flash : false, match: 'match' in x ? x.match : false, preview: 'preview' in x ? x.preview : false }, lang);
  // manşet taze olmalı: son 14 saatin haberleri (yetmezse 30 saat); düşen haberler alt manşete, oradan kategorilere iner
  const age = (x: H) => Date.now() - Date.parse(x.date || '');
  const fresh14 = mine.filter((x) => x.heroOk && worthy(x) && age(x) < 14 * 3600000);
  const ownOk = fresh14.length >= 15 ? fresh14 : mine.filter((x) => x.heroOk && worthy(x) && age(x) < 30 * 3600000);
  const flashFirst = ownOk.filter((x) => x.flash && Date.now() - Date.parse(x.date || '') < 4 * 3600000).slice(0, 4);
  const pool: H[] = [...ownOk.filter((x) => !flashFirst.includes(x)), ...others.filter(worthy)];
  // 4 büyüğün maç günleri: maçı biten takım (son 30 saat) manşette 5 haber, bugün maçı olan takım 2 haber, diğer günler 1 haber
  const quota: Record<string, number> = {};
  for (const g of today) {
    const names = (g.teams || []).map((t) => t.name).join(' ');
    const tm = big4Team(names);
    if (!tm) continue;
    const age = Date.now() - Date.parse(g.date);
    const q = g.state === 'post' && age < 30 * 3600000 ? 5 : g.state !== 'post' && age > -20 * 3600000 ? 3 : 1;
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
  // Avrupa günlerinde Avrupa kupası haberleri her turda iki kez sıra alır
  const order = (lang === 'tr' ? ['matchday', 'uefa', 'matchday', 'uefa', 'nba', 'big4', 'leagues', 'el', 'other'] : ['uefa', 'leagues', 'uefa', 'nba', 'matchday', 'other', 'el', 'big4']).map((k) => groups[k] || []);
  const mixed: H[] = [];
  while (order.some((g) => g.length)) for (const g of order) if (g.length) mixed.push(g.shift()!);
  // 15'i dolduracak kadar kurala uyan haber yoksa kendi haberlerimizin diğerleriyle tamamlanır (örnek içerik hiç gösterilmez)
  const base = [...flashFirst, ...mixed];
  const fill = [...mine.filter((x) => x.heroOk), ...mine].filter((x, i, a) => !base.includes(x) && a.indexOf(x) === i);
  // aynı fotoğraf iki haberde kullanılmaz
  const imgs = new Set<string>();
  // aynı kişi / konu manşette bir kez (maç günü takım haberleri hariç)
  const subj = new Set<string>();
  const mdTeams = new Set(Object.entries(quota).filter(([, q]) => q > 1).map(([t]) => t));
  const hero = [...base, ...fill].filter((x) => {
    const k = (x.img || '').split(/[?#]/)[0];
    if (!k || imgs.has(k)) return false;
    const sj = subjects(x.title).filter((w) => !mdTeams.has(big4Team(w)));
    if (sj.some((w) => subj.has(w))) return false;
    imgs.add(k);
    sj.forEach((w) => subj.add(w));
    return true;
  }).slice(0, 15);
  const used = new Set(hero.map((x) => x.url));
  // alt manşet ve listeler: manşette olmayan en yeni haberler (tarih sırasıyla)
  const rest = [...mine.filter((x) => !used.has(x.url)), ...others.filter((x) => !used.has(x.url))].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  // sayfanın altındaki branş bölümleri: manşet / alt manşet / listede olmayan haberler
  const shown = new Set([...hero, ...rest.slice(0, 9)].map((x) => x.url));
  for (const k of Object.keys(blocks)) blocks[k] = blocks[k].filter((b) => !shown.has(b.url)).slice(0, 5);
  return (
    <LangProvider lang={lang}>
      <HomeClient liveShorts={shorts} heroNews={hero} featNews={rest.slice(0, 5)} listNews={rest.slice(5, 9)} tables={tables} scores={scores} today={today} blocks={blocks} now={Date.now()} />
    </LangProvider>
  );
}

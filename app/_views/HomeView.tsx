// Ana sayfa (İngilizce: /, Türkçe: /tr). Tasarım HomeClient.tsx'te. Sunucu; manşet haberlerini (15),
// canlı puan durumlarını (ülkenin ligi önce), bugünün maçlarını ve 50 Shorts'u hazırlar.
import { headers } from 'next/headers';
import HomeClient from '@/app/HomeClient';
import { LangProvider } from '@/app/_components/Lang';
import { leagueLogo, pageShorts, scoresFor, type ScoreItem } from '@/app/_lib/sports';
import { homeNews, homeTables } from '@/app/_lib/home';
import { trHomeNews } from '@/app/_lib/trnews';
import { tr, type Lang } from '@/app/_lib/i18n';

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

export default async function HomeView({ lang }: { lang: Lang }) {
  const country = lang === 'tr' ? 'TR' : (await headers()).get('x-vercel-ip-country') || undefined;
  const [shorts, news, tables, scores] = await Promise.all([
    pageShorts('home'), lang === 'tr' ? trHomeNews(leagueLogo) : homeNews(country), homeTables(country), homeScores(lang),
  ]);
  return (
    <LangProvider lang={lang}>
      <HomeClient liveShorts={shorts} heroNews={news.slice(0, 15)} featNews={news.slice(15, 20)} listNews={news.slice(20, 24)} tables={tables} scores={scores} now={Date.now()} />
    </LangProvider>
  );
}

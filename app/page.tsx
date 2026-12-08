// Ana sayfa: tasarım HomeClient.tsx'te. Sunucu; ziyaretçinin ülkesine göre manşet haberlerini (15) ve
// canlı puan durumlarını hazırlar (ülkenin ligi önce), canlı Shorts'u (50) ekler.
import { headers } from 'next/headers';
import HomeClient from './HomeClient';
import { pageShorts, scoresFor, type ScoreItem } from '@/app/_lib/sports';
import { homeNews, homeTables } from '@/app/_lib/home';

// ana sayfadaki "Today's Matches" ve alttaki canlı skor bandı: ESPN'den gerçek maçlar
const HOME_SCORES: [string, string][] = [
  ['soccer/uefa.champions', 'UEFA Champions League'], ['soccer/eng.1', 'Premier League'], ['soccer/esp.1', 'LaLiga'], ['soccer/ita.1', 'Serie A'],
  ['soccer/ger.1', 'Bundesliga'], ['soccer/fra.1', 'Ligue 1'], ['soccer/tur.1', 'Süper Lig'], ['soccer/uefa.europa', 'Europa League'],
  ['soccer/uefa.europa.conf', 'Conference League'], ['basketball/nba', 'NBA'], ['football/nfl', 'NFL'], ['hockey/nhl', 'NHL'], ['soccer/usa.1', 'MLS'],
];
const homeScores = async (): Promise<ScoreItem[]> =>
  (await Promise.all(HOME_SCORES.map(([p, label]) => scoresFor([p], 16).then((a) => a.map((x) => ({ ...x, lg: label })))))).flat();

export default async function Page() {
  const country = (await headers()).get('x-vercel-ip-country') || undefined;
  const [shorts, news, tables, scores] = await Promise.all([pageShorts('home'), homeNews(country), homeTables(country), homeScores()]);
  return <HomeClient liveShorts={shorts} heroNews={news.slice(0, 15)} featNews={news.slice(15, 20)} listNews={news.slice(20, 24)} tables={tables} scores={scores} />;
}

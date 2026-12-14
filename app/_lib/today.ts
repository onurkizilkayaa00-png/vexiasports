// "Bugünün maçları" kutusunun verisi (ana sayfa, branş, lig ve takım sayfaları).
import { todayScoresFor, type ScoreItem } from './sports';
import { tr, type Lang } from './i18n';

export const HOME_SCORES: [string, string][] = [
  ['soccer/uefa.champions', 'UEFA Champions League'], ['soccer/eng.1', 'Premier League'], ['soccer/esp.1', 'LaLiga'], ['soccer/ita.1', 'Serie A'],
  ['soccer/ger.1', 'Bundesliga'], ['soccer/fra.1', 'Ligue 1'], ['soccer/uefa.europa', 'Europa League'], // Süper Lig maçları gizli (14 Aralık kararı)
  
  ['soccer/uefa.europa.conf', 'Conference League'], ['basketball/nba', 'NBA'], ['football/nfl', 'NFL'], ['hockey/nhl', 'NHL'], ['soccer/usa.1', 'MLS'],
];

/* sıra: Avrupa kupaları (Şampiyonlar Ligi, Avrupa Ligi, Konferans Ligi) her zaman önce; Türkçede ardından Süper Lig */
export function scoreOrder(lang: Lang): [string, string][] {
  const euro = HOME_SCORES.filter(([p]) => /uefa\./.test(p));
  const sl = HOME_SCORES.filter(([p]) => p === 'soccer/tur.1');
  const rest = HOME_SCORES.filter(([p]) => !/uefa\./.test(p) && p !== 'soccer/tur.1');
  return lang === 'tr' ? [...euro, ...sl, ...rest] : [...euro, ...rest.slice(0, 5), ...sl, ...rest.slice(5)];
}

export async function todayGames(lang: Lang): Promise<ScoreItem[]> {
  return (await Promise.all(scoreOrder(lang).map(([p, label]) => todayScoresFor([p], 150).then((a) => a.map((x) => ({ ...x, lg: tr(lang, label) })))))).flat();
}

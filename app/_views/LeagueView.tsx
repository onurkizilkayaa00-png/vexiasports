// Lig sayfaları (Türkçe: /tr/<lig>). Takım sayfasıyla aynı şablon (lig modu); haberler Türk spor sitelerinden.
import type { Metadata } from 'next';
import TeamClient from '@/app/team/[slug]/TeamClient';
import { LangProvider } from '@/app/_components/Lang';
import { getLeagueLeaders, getLeagueLive } from '@/app/_lib/espn';
import { leagueLogo, leagueLogoLight, pageShorts } from '@/app/_lib/sports';
import { TR_LEAGUE, trNews } from '@/app/_lib/trnews';

/* adres → [ESPN anahtarı, ESPN yolu, görünen ad] */
export const LEAGUES: Record<string, [string, string, string]> = {
  'premier-league': ['pl', 'soccer/eng.1', 'Premier League'], laliga: ['la', 'soccer/esp.1', 'LaLiga'], seria: ['sa', 'soccer/ita.1', 'Serie A'],
  bundesliga: ['bl', 'soccer/ger.1', 'Bundesliga'], ligue1: ['l1', 'soccer/fra.1', 'Ligue 1'], 'turkish-super-league': ['sl', 'soccer/tur.1', 'Süper Lig'],
  'primeira-liga': ['po', 'soccer/por.1', 'Primeira Liga'], eredivisie: ['ne', 'soccer/ned.1', 'Eredivisie'],
  championsleague: ['ucl', 'soccer/uefa.champions', 'Champions League'], 'europa-league': ['uel', 'soccer/uefa.europa', 'Europa League'],
  'conference-league': ['uecl', 'soccer/uefa.europa.conf', 'Conference League'], nba: ['nba', 'basketball/nba', 'NBA'],
};

export function trLeagueMeta(page: string): Metadata {
  const [, path] = LEAGUES[page];
  const n = TR_LEAGUE[path]?.n || LEAGUES[page][2];
  return {
    title: `${n} Haberleri, Fikstür, Puan Durumu, İstatistikler ve Kısa Videolar | The Vexia Sports`,
    description: `${n}: son haberler, fikstür, sonuçlar, puan durumu, istatistik liderleri, takımlar ve kısa videolar.`,
    alternates: { canonical: `/tr/${page}`, languages: { en: `/${page}`, tr: `/tr/${page}` } },
  };
}

export default async function LeagueView({ page }: { page: string }) {
  const [lg, path, name] = LEAGUES[page];
  const L = TR_LEAGUE[path];
  const [live, news, leaders, logo, shorts, logoLight] = await Promise.all([
    getLeagueLive(lg), trNews(L.re, L.q, 30), getLeagueLeaders(lg), leagueLogo(path), pageShorts(lg), leagueLogoLight(path),
  ]);
  return (
    <LangProvider lang="tr">
      <TeamClient liveData={live} liveShorts={shorts} league={{ lg, name, logo, logoLight, news, leaders }} />
    </LangProvider>
  );
}

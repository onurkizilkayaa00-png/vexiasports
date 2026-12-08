// NBA sayfası: takım sayfasıyla aynı şablon (lig modu). Puan durumu, maçlar, haberler, istatistik
// liderleri ESPN'den; 50 Shorts YouTube'dan. Veri gelmezse tasarımdaki sabit veriyle açılır.
import type { Metadata } from 'next';
import TeamClient from '@/app/team/[slug]/TeamClient';
import { getLeagueLeaders, getLeagueLive, getLeagueNews } from '@/app/_lib/espn';
import { leagueLogo, leagueLogoLight, pageShorts } from '@/app/_lib/sports';

export const revalidate = 600;
export const metadata: Metadata = {
  title: 'NBA News, Scores, Standings, Stats & Shorts | The Vexia Sports',
  description: 'Latest NBA news, fixtures, results, standings, stats leaders, teams and short videos.',
  alternates: { canonical: '/nba', languages: { en: '/nba', tr: '/tr/nba' } },
};

export default async function Page() {
  const [live, news, leaders, logo, shorts, logoLight] = await Promise.all([
    getLeagueLive('nba'), getLeagueNews('nba'), getLeagueLeaders('nba'), leagueLogo('basketball/nba'), pageShorts('nba'), leagueLogoLight('basketball/nba'),
  ]);
  return <TeamClient liveData={live} liveShorts={shorts} league={{ lg: 'nba', name: 'NBA', logo, logoLight, news, leaders }} />;
}

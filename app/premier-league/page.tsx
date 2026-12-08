// Premier League sayfası: takım sayfasıyla aynı şablon (lig modu). Puan durumu, maçlar, haberler, istatistik
// liderleri ESPN'den; 50 Shorts YouTube'dan. Veri gelmezse tasarımdaki sabit veriyle açılır.
import type { Metadata } from 'next';
import TeamClient from '@/app/team/[slug]/TeamClient';
import { getLeagueLeaders, getLeagueLive, getLeagueNews } from '@/app/_lib/espn';
import { leagueLogo, leagueLogoLight, pageShorts } from '@/app/_lib/sports';

export const revalidate = 600;
export const metadata: Metadata = {
  title: 'Premier League News, Scores, Standings, Stats & Shorts | The Vexia Sports',
  description: 'Latest Premier League news, fixtures, results, standings, stats leaders, teams and short videos.',
  alternates: { canonical: '/premier-league', languages: { en: '/premier-league', tr: '/tr/premier-league' } },
};

export default async function Page() {
  const [live, news, leaders, logo, shorts, logoLight] = await Promise.all([
    getLeagueLive('pl'), getLeagueNews('pl'), getLeagueLeaders('pl'), leagueLogo('soccer/eng.1'), pageShorts('pl'), leagueLogoLight('soccer/eng.1'),
  ]);
  return <TeamClient liveData={live} liveShorts={shorts} league={{ lg: 'pl', name: 'Premier League', logo, logoLight, news, leaders }} />;
}

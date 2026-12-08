// Europa League sayfası: takım sayfasıyla aynı şablon (lig modu). Puan durumu, maçlar, haberler, istatistik
// liderleri ESPN'den; 50 Shorts YouTube'dan. Veri gelmezse tasarımdaki sabit veriyle açılır.
import type { Metadata } from 'next';
import TeamClient from '@/app/team/[slug]/TeamClient';
import { getLeagueLeaders, getLeagueLive, getLeagueNews } from '@/app/_lib/espn';
import { leagueLogo, leagueLogoLight, pageShorts } from '@/app/_lib/sports';

export const revalidate = 600;
export const metadata: Metadata = {
  title: 'Europa League News, Scores, Standings, Stats & Shorts | The Vexia Sports',
  description: 'Latest Europa League news, fixtures, results, standings, stats leaders, teams and short videos.',
  alternates: { canonical: '/europa-league', languages: { en: '/europa-league', tr: '/tr/europa-league' } },
};

export default async function Page() {
  const [live, news, leaders, logo, shorts, logoLight] = await Promise.all([
    getLeagueLive('uel'), getLeagueNews('uel'), getLeagueLeaders('uel'), leagueLogo('soccer/uefa.europa'), pageShorts('uel'), leagueLogoLight('soccer/uefa.europa'),
  ]);
  return <TeamClient liveData={live} liveShorts={shorts} league={{ lg: 'uel', name: 'Europa League', logo, logoLight, news, leaders }} />;
}

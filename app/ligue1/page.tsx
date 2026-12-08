// Ligue 1 sayfası: takım sayfasıyla aynı şablon (lig modu). Puan durumu, maçlar, haberler, istatistik
// liderleri ESPN'den; 50 Shorts YouTube'dan. Veri gelmezse tasarımdaki sabit veriyle açılır.
import type { Metadata } from 'next';
import TeamClient from '@/app/team/[slug]/TeamClient';
import { getLeagueLeaders, getLeagueLive, getLeagueNews } from '@/app/_lib/espn';
import { leagueLogo, leagueLogoLight, pageShorts } from '@/app/_lib/sports';

export const revalidate = 600;
export const metadata: Metadata = {
  title: 'Ligue 1 News, Scores, Standings, Stats & Shorts | The Vexia Sports',
  description: 'Latest Ligue 1 news, fixtures, results, standings, stats leaders, teams and short videos.',
  alternates: { canonical: '/ligue1', languages: { en: '/ligue1', tr: '/tr/ligue1' } },
};

export default async function Page() {
  const [live, news, leaders, logo, shorts, logoLight] = await Promise.all([
    getLeagueLive('l1'), getLeagueNews('l1'), getLeagueLeaders('l1'), leagueLogo('soccer/fra.1'), pageShorts('l1'), leagueLogoLight('soccer/fra.1'),
  ]);
  return <TeamClient liveData={live} liveShorts={shorts} league={{ lg: 'l1', name: 'Ligue 1', logo, logoLight, news, leaders }} />;
}

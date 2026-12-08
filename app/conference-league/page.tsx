// Conference League sayfası: takım sayfasıyla aynı şablon (lig modu). Puan durumu, maçlar, haberler, istatistik
// liderleri ESPN'den; 50 Shorts YouTube'dan. Veri gelmezse tasarımdaki sabit veriyle açılır.
import type { Metadata } from 'next';
import TeamClient from '@/app/team/[slug]/TeamClient';
import { getLeagueLeaders, getLeagueLive, getLeagueNews } from '@/app/_lib/espn';
import { leagueLogo, leagueLogoLight, pageShorts } from '@/app/_lib/sports';

export const revalidate = 600;
export const metadata: Metadata = {
  title: 'Conference League News, Scores, Standings, Stats & Shorts | The Vexia Sports',
  description: 'Latest Conference League news, fixtures, results, standings, stats leaders, teams and short videos.',
  alternates: { canonical: '/conference-league', languages: { en: '/conference-league', tr: '/tr/conference-league' } },
};

export default async function Page() {
  const [live, news, leaders, logo, shorts, logoLight] = await Promise.all([
    getLeagueLive('uecl'), getLeagueNews('uecl'), getLeagueLeaders('uecl'), leagueLogo('soccer/uefa.europa.conf'), pageShorts('uecl'), leagueLogoLight('soccer/uefa.europa.conf'),
  ]);
  return <TeamClient liveData={live} liveShorts={shorts} league={{ lg: 'uecl', name: 'Conference League', logo, logoLight, news, leaders }} />;
}

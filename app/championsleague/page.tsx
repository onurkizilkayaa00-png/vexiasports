// Champions League sayfası: takım sayfasıyla aynı şablon (lig modu). Puan durumu, maçlar, haberler, istatistik
// liderleri ESPN'den; 50 Shorts YouTube'dan. Veri gelmezse tasarımdaki sabit veriyle açılır.
import type { Metadata } from 'next';
import TeamClient from '@/app/team/[slug]/TeamClient';
import { getLeagueLeaders, getLeagueLive, getLeagueNews } from '@/app/_lib/espn';
import { leagueLogo, leagueLogoLight, pageShorts } from '@/app/_lib/sports';

export const revalidate = 600;
export const metadata: Metadata = {
  title: 'Champions League News, Scores, Standings, Stats & Shorts | The Vexia Sports',
  description: 'Latest Champions League news, fixtures, results, standings, stats leaders, teams and short videos.',
  alternates: { canonical: '/championsleague', languages: { en: '/championsleague', tr: '/tr/championsleague' } },
};

export default async function Page() {
  const [live, news, leaders, logo, shorts, logoLight] = await Promise.all([
    getLeagueLive('ucl'), getLeagueNews('ucl'), getLeagueLeaders('ucl'), leagueLogo('soccer/uefa.champions'), pageShorts('ucl'), leagueLogoLight('soccer/uefa.champions'),
  ]);
  return <TeamClient liveData={live} liveShorts={shorts} league={{ lg: 'ucl', name: 'Champions League', logo, logoLight, news, leaders }} />;
}

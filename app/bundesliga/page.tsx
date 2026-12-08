// Bundesliga sayfası: takım sayfasıyla aynı şablon (lig modu). Puan durumu, maçlar, haberler, istatistik
// liderleri ESPN'den; 50 Shorts YouTube'dan. Veri gelmezse tasarımdaki sabit veriyle açılır.
import type { Metadata } from 'next';
import TeamClient from '@/app/team/[slug]/TeamClient';
import { getLeagueLeaders, getLeagueLive, getLeagueNews } from '@/app/_lib/espn';
import { leagueLogo, leagueLogoLight, pageShorts } from '@/app/_lib/sports';

export const revalidate = 600;
export const metadata: Metadata = {
  title: 'Bundesliga News, Scores, Standings, Stats & Shorts | The Vexia Sports',
  description: 'Latest Bundesliga news, fixtures, results, standings, stats leaders, teams and short videos.',
  alternates: { canonical: '/bundesliga', languages: { en: '/bundesliga', tr: '/tr/bundesliga' } },
};

export default async function Page() {
  const [live, news, leaders, logo, shorts, logoLight] = await Promise.all([
    getLeagueLive('bl'), getLeagueNews('bl'), getLeagueLeaders('bl'), leagueLogo('soccer/ger.1'), pageShorts('bl'), leagueLogoLight('soccer/ger.1'),
  ]);
  return <TeamClient liveData={live} liveShorts={shorts} league={{ lg: 'bl', name: 'Bundesliga', logo, logoLight, news, leaders }} />;
}

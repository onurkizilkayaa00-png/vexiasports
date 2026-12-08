// Serie A sayfası: takım sayfasıyla aynı şablon (lig modu). Puan durumu, maçlar, haberler, istatistik
// liderleri ESPN'den; 50 Shorts YouTube'dan. Veri gelmezse tasarımdaki sabit veriyle açılır.
import type { Metadata } from 'next';
import TeamClient from '@/app/team/[slug]/TeamClient';
import { getLeagueLeaders, getLeagueLive, getLeagueNews } from '@/app/_lib/espn';
import { leagueLogo, leagueLogoLight, pageShorts } from '@/app/_lib/sports';

export const revalidate = 600;
export const metadata: Metadata = {
  title: 'Serie A News, Scores, Standings, Stats & Shorts | The Vexia Sports',
  description: 'Latest Serie A news, fixtures, results, standings, stats leaders, teams and short videos.',
  alternates: { canonical: '/seria', languages: { en: '/seria', tr: '/tr/seria' } },
};

export default async function Page() {
  const [live, news, leaders, logo, shorts, logoLight] = await Promise.all([
    getLeagueLive('sa'), getLeagueNews('sa'), getLeagueLeaders('sa'), leagueLogo('soccer/ita.1'), pageShorts('sa'), leagueLogoLight('soccer/ita.1'),
  ]);
  return <TeamClient liveData={live} liveShorts={shorts} league={{ lg: 'sa', name: 'Serie A', logo, logoLight, news, leaders }} />;
}

// Primeira Liga sayfası: takım sayfasıyla aynı şablon (lig modu). Puan durumu, maçlar, haberler, istatistik
// liderleri ESPN'den; 50 Shorts YouTube'dan. Veri gelmezse tasarımdaki sabit veriyle açılır.
import type { Metadata } from 'next';
import TeamClient from '@/app/team/[slug]/TeamClient';
import { getLeagueLeaders, getLeagueLive, getLeagueNews } from '@/app/_lib/espn';
import { leagueLogo, pageShorts } from '@/app/_lib/sports';

export const revalidate = 600;
export const metadata: Metadata = {
  title: 'Primeira Liga News, Scores, Standings, Stats & Shorts | The Vexia Sports',
  description: 'Latest Primeira Liga news, fixtures, results, standings, stats leaders, teams and short videos.',
  alternates: { canonical: '/primeira-liga' },
};

export default async function Page() {
  const [live, news, leaders, logo, shorts] = await Promise.all([
    getLeagueLive('po'), getLeagueNews('po'), getLeagueLeaders('po'), leagueLogo('soccer/por.1'), pageShorts('po'),
  ]);
  return <TeamClient liveData={live} liveShorts={shorts} league={{ lg: 'po', name: 'Primeira Liga', logo, news, leaders }} />;
}

// Süper Lig sayfası: takım sayfasıyla aynı şablon (lig modu). Puan durumu, maçlar, haberler, istatistik
// liderleri ESPN'den; 50 Shorts YouTube'dan. Veri gelmezse tasarımdaki sabit veriyle açılır.
import type { Metadata } from 'next';
import TeamClient from '@/app/team/[slug]/TeamClient';
import { getLeagueLeaders, getLeagueLive, getLeagueNews } from '@/app/_lib/espn';
import { leagueLogo, leagueLogoLight, pageShorts } from '@/app/_lib/sports';

export const revalidate = 600;
export const metadata: Metadata = {
  title: 'Süper Lig News, Scores, Standings, Stats & Shorts | The Vexia Sports',
  description: 'Latest Süper Lig news, fixtures, results, standings, stats leaders, teams and short videos.',
  alternates: { canonical: '/turkish-super-league', languages: { en: '/turkish-super-league', tr: '/tr/turkish-super-league' } },
};

export default async function Page() {
  const [live, news, leaders, logo, shorts, logoLight] = await Promise.all([
    getLeagueLive('sl'), getLeagueNews('sl'), getLeagueLeaders('sl'), leagueLogo('soccer/tur.1'), pageShorts('sl'), leagueLogoLight('soccer/tur.1'),
  ]);
  return <TeamClient liveData={live} liveShorts={shorts} league={{ lg: 'sl', name: 'Süper Lig', logo, logoLight, news, leaders }} />;
}

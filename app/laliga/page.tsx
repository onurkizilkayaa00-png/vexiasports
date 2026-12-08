// LaLiga sayfası: takım sayfasıyla aynı şablon (lig modu). Puan durumu, maçlar, haberler, istatistik
// liderleri ESPN'den; 50 Shorts YouTube'dan. Veri gelmezse tasarımdaki sabit veriyle açılır.
import type { Metadata } from 'next';
import TeamClient from '@/app/team/[slug]/TeamClient';
import { getLeagueLeaders, getLeagueLive, getLeagueNews } from '@/app/_lib/espn';
import { leagueLogo, leagueLogoLight, pageShorts } from '@/app/_lib/sports';

export const revalidate = 600;
export const metadata: Metadata = {
  title: 'LaLiga News, Scores, Standings, Stats & Shorts | The Vexia Sports',
  description: 'Latest LaLiga news, fixtures, results, standings, stats leaders, teams and short videos.',
  alternates: { canonical: '/laliga', languages: { en: '/laliga', tr: '/tr/laliga' } },
};

export default async function Page() {
  const [live, news, leaders, logo, shorts, logoLight] = await Promise.all([
    getLeagueLive('la'), getLeagueNews('la'), getLeagueLeaders('la'), leagueLogo('soccer/esp.1'), pageShorts('la'), leagueLogoLight('soccer/esp.1'),
  ]);
  return <TeamClient liveData={live} liveShorts={shorts} league={{ lg: 'la', name: 'LaLiga', logo, logoLight, news, leaders }} />;
}

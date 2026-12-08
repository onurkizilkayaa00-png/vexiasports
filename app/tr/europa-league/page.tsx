// /tr/europa-league (Türkçe lig sayfası)
import LeagueView, { trLeagueMeta } from '@/app/_views/LeagueView';

export const revalidate = 600;
export const metadata = trLeagueMeta('europa-league');

export default function Page() {
  return <LeagueView page="europa-league" />;
}

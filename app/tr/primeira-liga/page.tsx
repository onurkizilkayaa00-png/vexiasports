// /tr/primeira-liga (Türkçe lig sayfası)
import LeagueView, { trLeagueMeta } from '@/app/_views/LeagueView';

export const revalidate = 600;
export const metadata = trLeagueMeta('primeira-liga');

export default function Page() {
  return <LeagueView page="primeira-liga" />;
}

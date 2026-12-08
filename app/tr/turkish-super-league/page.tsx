// /tr/turkish-super-league (Türkçe lig sayfası)
import LeagueView, { trLeagueMeta } from '@/app/_views/LeagueView';

export const revalidate = 600;
export const metadata = trLeagueMeta('turkish-super-league');

export default function Page() {
  return <LeagueView page="turkish-super-league" />;
}

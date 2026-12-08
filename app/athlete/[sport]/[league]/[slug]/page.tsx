// /athlete/<spor>/<lig>/<ad>-<espnNo>: diğer sporların sporcu sayfası (İngilizce). Ortak görünüm: app/_views/AthleteView.tsx
import type { Metadata } from 'next';
import AthleteView, { athleteMeta } from '@/app/_views/AthleteView';

export const revalidate = 3600;
type Props = { params: Promise<{ sport: string; league: string; slug: string }> };

export async function generateMetadata(props: Props): Promise<Metadata> {
  return athleteMeta(props, 'en');
}

export default async function Page(props: Props) {
  return AthleteView(props, 'en');
}

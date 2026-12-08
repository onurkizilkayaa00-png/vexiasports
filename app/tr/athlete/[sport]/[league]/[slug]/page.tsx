// /tr/athlete/<spor>/<lig>/<ad>-<espnNo>: diğer sporların sporcu sayfası (Türkçe). Ortak görünüm: app/_views/AthleteView.tsx
import type { Metadata } from 'next';
import AthleteView, { athleteMeta } from '@/app/_views/AthleteView';

export const revalidate = 3600;
type Props = { params: Promise<{ sport: string; league: string; slug: string }> };

export async function generateMetadata(props: Props): Promise<Metadata> {
  return athleteMeta(props, 'tr');
}

export default async function Page(props: Props) {
  return AthleteView(props, 'tr');
}

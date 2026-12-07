// Turkish Süper Lig sayfası: tasarım Client.tsx'te; sunucu canlı Shorts'u (50) hazırlar.
import type { Metadata } from 'next';
import Client from './Client';
import { pageShorts } from '@/app/_lib/sports';

export const revalidate = 1800;
export const metadata: Metadata = {
  title: 'Turkish Süper Lig News, Scores, Standings & Shorts | The Vexia Sports',
  description: 'Latest Turkish Süper Lig news, fixtures, results, standings, teams and short videos.',
  alternates: { canonical: '/turkish-super-league' },
};

export default async function Page() {
  return <Client liveShorts={await pageShorts('sl')} />;
}

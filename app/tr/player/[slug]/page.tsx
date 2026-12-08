// /tr/player/<ad>-<espnNo>: oyuncu sayfası (Türkçe). Ortak görünüm: app/_views/PlayerView.tsx
import type { Metadata } from 'next';
import PlayerView, { playerMeta } from '@/app/_views/PlayerView';

export const revalidate = 3600;
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ team?: string; lg?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return playerMeta((await params).slug, 'tr');
}

export default async function Page({ params, searchParams }: Props) {
  return <PlayerView slug={(await params).slug} query={await searchParams} lang="tr" />;
}

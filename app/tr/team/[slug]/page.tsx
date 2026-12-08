// /tr/team/<slug>: takım sayfası (Türkçe). Ortak görünüm: app/_views/TeamView.tsx
import type { Metadata } from 'next';
import TeamView, { teamMeta } from '@/app/_views/TeamView';

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return teamMeta((await params).slug, 'tr');
}

export default async function TeamPage({ params }: Props) {
  return <TeamView slug={(await params).slug} lang="tr" />;
}

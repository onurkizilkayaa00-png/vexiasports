// /team/<slug>: takım sayfası (İngilizce). Ortak görünüm: app/_views/TeamView.tsx
import type { Metadata } from 'next';
import TeamView, { teamMeta } from '@/app/_views/TeamView';

export const revalidate = 300;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return teamMeta((await params).slug, 'en');
}

export default async function TeamPage({ params }: Props) {
  return <TeamView slug={(await params).slug} lang="en" />;
}

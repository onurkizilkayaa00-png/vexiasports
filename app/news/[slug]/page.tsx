// Haber detayı (en). Ortak görünüm: app/_views/NewsView.tsx
import type { Metadata } from 'next';
import NewsView, { newsMeta } from '@/app/_views/NewsView';

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return newsMeta('en', (await params).slug);
}

export default async function Page({ params }: Props) {
  return <NewsView lang="en" slug={(await params).slug} />;
}

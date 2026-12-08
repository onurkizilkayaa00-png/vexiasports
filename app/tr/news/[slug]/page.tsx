// Haber detayı (tr). Ortak görünüm: app/_views/NewsView.tsx
import type { Metadata } from 'next';
import NewsView, { newsMeta } from '@/app/_views/NewsView';

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return newsMeta('tr', (await params).slug);
}

export default async function Page({ params }: Props) {
  return <NewsView lang="tr" slug={(await params).slug} />;
}

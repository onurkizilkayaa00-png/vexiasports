// /live: canlı skorlar ve sonuçlar (İngilizce). Ortak görünüm: app/_views/LiveView.tsx
import type { Metadata } from 'next';
import LiveView from '@/app/_views/LiveView';

export const metadata: Metadata = {
  title: 'Live Scores & Results – All Sports | The Vexia Sports',
  description: 'Live scores and latest results from football, basketball, American football, hockey, baseball, tennis, MMA and more.',
  alternates: { canonical: '/live', languages: { en: '/live', tr: '/tr/live' } },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  return <LiveView lang="en" date={(await searchParams).d} />;
}

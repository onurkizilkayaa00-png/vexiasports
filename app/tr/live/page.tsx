// /tr/live: canlı skorlar ve sonuçlar (Türkçe)
import type { Metadata } from 'next';
import LiveView from '@/app/_views/LiveView';

export const metadata: Metadata = {
  title: 'Canlı Skorlar ve Sonuçlar – Tüm Sporlar | The Vexia Sports',
  description: 'Futbol, basketbol, Amerikan futbolu, hokey, beyzbol, tenis, MMA ve daha fazlasından canlı skorlar ve son sonuçlar.',
  alternates: { canonical: '/tr/live', languages: { en: '/live', tr: '/tr/live' } },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  return <LiveView lang="tr" date={(await searchParams).d} />;
}

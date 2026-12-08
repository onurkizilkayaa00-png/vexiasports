// Ana sayfa (Türkçe)
import type { Metadata } from 'next';
import HomeView from '@/app/_views/HomeView';

export const metadata: Metadata = {
  title: 'The Vexia Sports | Canlı Skorlar, Puan Durumları, Haberler ve Kısa Videolar',
  description: 'Futbol, basketbol ve daha fazlasından canlı skorlar, puan durumları, takım ve oyuncu sayfaları, son dakika spor haberleri ve kısa videolar.',
  alternates: { canonical: '/tr', languages: { en: '/', tr: '/tr' } },
};

export default function Page() {
  return <HomeView lang="tr" />;
}

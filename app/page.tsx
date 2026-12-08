// Ana sayfa (İngilizce). Türkçesi: app/tr/page.tsx. Ortak görünüm: app/_views/HomeView.tsx
import type { Metadata } from 'next';
import HomeView from '@/app/_views/HomeView';

export const metadata: Metadata = {
  alternates: { canonical: '/', languages: { en: '/', tr: '/tr' } },
};

export default function Page() {
  return <HomeView lang="en" />;
}

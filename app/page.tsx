// Ana sayfa. Ortak görünüm: app/_views/HomeView.tsx
import type { Metadata } from 'next';
import HomeView from '@/app/_views/HomeView';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

export default function Page() {
  return <HomeView lang="en" />;
}

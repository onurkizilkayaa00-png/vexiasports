// /tr/football: futbol ana sayfası (Türkçe)
import type { Metadata } from 'next';
import BranchView from '@/app/_components/BranchView';
import { branchBySlug } from '@/app/_lib/sports';

export const revalidate = 900;
export const metadata: Metadata = {
  title: 'Futbol Haberleri, Skorlar, Puan Durumları ve Kısa Videolar | The Vexia Sports',
  description: 'Süper Lig, Premier Lig, LaLiga, Serie A, Bundesliga, Ligue 1 ve Şampiyonlar Ligi’nden futbol haberleri, canlı skorlar ve puan durumları.',
  alternates: { canonical: '/tr/football', languages: { en: '/football', tr: '/tr/football' } },
};

export default function Page() {
  return <BranchView b={branchBySlug('football')!} lang="tr" />;
}

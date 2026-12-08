// /football: futbol ana sayfası. Popüler liglerden küresel haberler, lig seçmeli puan durumu, skorlar, 50 Shorts.
import type { Metadata } from 'next';
import BranchView from '@/app/_components/BranchView';
import { branchBySlug } from '@/app/_lib/sports';

export const revalidate = 900;
export const metadata: Metadata = {
  title: 'Football News, Scores, Standings & Shorts | The Vexia Sports',
  description: 'Global football news from the Premier League, LaLiga, Serie A, Bundesliga, Ligue 1, Süper Lig and the Champions League, with live scores and standings.',
  alternates: { canonical: '/football', languages: { en: '/football', tr: '/tr/football' } },
};

export default function FootballPage() {
  return <BranchView b={branchBySlug('football')!} />;
}

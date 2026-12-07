// /sport/<branş>: branş ana sayfası (ortak şablon: BranchView)
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import BranchView from '@/app/_components/BranchView';
import { ALL_BRANCHES, branchBySlug } from '@/app/_lib/sports';

export const revalidate = 900;
export const dynamicParams = false;
export function generateStaticParams() {
  return ALL_BRANCHES.map((b) => ({ slug: b.slug }));
}
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = branchBySlug((await params).slug);
  if (!b) return {};
  return {
    title: `${b.name} News, Scores, Standings & Shorts | The Vexia Sports`,
    description: `Latest ${b.name.toLowerCase()} news, live scores, standings and short videos, updated throughout the day.`,
    alternates: { canonical: b.href || `/sport/${b.slug}` },
  };
}

export default async function SportPage({ params }: Props) {
  const b = branchBySlug((await params).slug);
  if (!b) notFound();
  if (b.href) permanentRedirect(b.href);
  return <BranchView b={b} />;
}

// /tr/sport/<branş>: branş ana sayfası (Türkçe). İlk ziyarette oluşturulur, sonra önbellekten gelir.
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import BranchView from '@/app/_components/BranchView';
import { branchBySlug } from '@/app/_lib/sports';
import { TR_BRANCH } from '@/app/_lib/trnews';

export const revalidate = 900;
export function generateStaticParams() {
  return [];
}
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = branchBySlug((await params).slug);
  if (!b) return {};
  const n = TR_BRANCH[b.slug]?.n || b.name;
  return {
    title: `${n} Haberleri, Skorlar, Puan Durumları ve Kısa Videolar | The Vexia Sports`,
    description: `Gün boyu güncellenen ${n.toLocaleLowerCase('tr')} haberleri, canlı skorlar, puan durumları ve kısa videolar.`,
    alternates: { canonical: `/tr/sport/${b.slug}`, languages: { en: `/sport/${b.slug}`, tr: `/tr/sport/${b.slug}` } },
  };
}

export default async function Page({ params }: Props) {
  const b = branchBySlug((await params).slug);
  if (!b) notFound();
  if (b.href) permanentRedirect('/tr' + b.href);
  return <BranchView b={b} lang="tr" />;
}

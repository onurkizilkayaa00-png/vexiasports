// /tr/sport/<branş>/<alt kategori>: lig, turnuva veya konu sayfası (Türkçe)
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import BranchView from '@/app/_components/BranchView';
import { branchBySlug, compOf } from '@/app/_lib/sports';
import { tr } from '@/app/_lib/i18n';

export const revalidate = 900;
export function generateStaticParams() {
  return [];
}
type Props = { params: Promise<{ slug: string; comp: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, comp } = await params;
  const b = branchBySlug(slug);
  const c = b && compOf(b, comp);
  if (!b || !c) return {};
  const n = tr('tr', c.name);
  return {
    title: `${n} Haberleri, Skorlar${c.table ? ', Puan Durumu' : ''} ve Kısa Videolar | The Vexia Sports`,
    description: `${n} ile ilgili son haberler, sonuçlar${c.table ? ', puan durumu' : ''} ve kısa videolar.`,
    alternates: { canonical: `/tr/sport/${b.slug}/${c.slug}`, languages: { en: `/sport/${b.slug}/${c.slug}`, tr: `/tr/sport/${b.slug}/${c.slug}` } },
  };
}

export default async function Page({ params }: Props) {
  const { slug, comp } = await params;
  const b = branchBySlug(slug);
  const c = b && compOf(b, comp);
  if (!b || !c) notFound();
  if (c.href) permanentRedirect('/tr' + c.href);
  return <BranchView b={b} c={c} lang="tr" />;
}

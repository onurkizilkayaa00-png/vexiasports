// /sport/<branş>/<alt kategori>: lig, turnuva veya konu sayfası (ortak şablon: BranchView)
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import BranchView from '@/app/_components/BranchView';
import { ALL_BRANCHES, branchBySlug, compOf } from '@/app/_lib/sports';

export const revalidate = 900;
export const dynamicParams = false;
export function generateStaticParams() {
  return ALL_BRANCHES.flatMap((b) => (b.comps || []).filter((c) => !c.href).map((c) => ({ slug: b.slug, comp: c.slug })));
}
type Props = { params: Promise<{ slug: string; comp: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, comp } = await params;
  const b = branchBySlug(slug);
  const c = b && compOf(b, comp);
  if (!b || !c) return {};
  return {
    title: `${c.name} News, Scores${c.table ? ', Standings' : ''} & Shorts | The Vexia Sports`,
    description: `Latest ${c.name} news, results${c.table ? ', standings' : ''} and short videos.`,
    alternates: { canonical: `/sport/${b.slug}/${c.slug}` },
  };
}

export default async function CompPage({ params }: Props) {
  const { slug, comp } = await params;
  const b = branchBySlug(slug);
  const c = b && compOf(b, comp);
  if (!b || !c) notFound();
  if (c.href) permanentRedirect(c.href);
  return <BranchView b={b} c={c} />;
}

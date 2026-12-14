// Süper Lig sayfası: yalnızca puan durumu (kullanıcı kararı, 14 Aralık). Haber, maç, video ve istatistik liderleri gizlendi.
import type { Metadata } from 'next';
import SportsHeader from '@/app/_components/SportsHeader';
import SportsFooter from '@/app/_components/SportsFooter';
import StandingsBox from '@/app/_components/StandingsBox';
import { LangProvider } from '@/app/_components/Lang';
import { THEME_BOOT } from '@/app/_lib/theme';
import { ALL_BRANCHES, branchBySlug, branchHref, compOf, tableFor, type Table } from '@/app/_lib/sports';

export const revalidate = 600;
export const metadata: Metadata = {
  title: 'Süper Lig Standings | The Vexia Sports',
  description: 'Süper Lig standings.',
  alternates: { canonical: '/turkish-super-league' },
};

export default async function Page() {
  const b = branchBySlug('football');
  const c = b && compOf(b, 'super-lig');
  const table: Table | null = c ? await tableFor(c) : null;
  return (
    <LangProvider lang="en">
      <div data-vx-root>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
        <SportsHeader badge="Süper Lig" nav={ALL_BRANCHES.filter((x) => !x.group).slice(0, 12).map((x) => ({ name: x.short, href: branchHref(x) }))} />
        <main style={{ maxWidth: 900, margin: '0 auto', padding: '24px 16px 48px', minHeight: '60vh' }}>
          <h1 style={{ fontSize: 24, margin: '0 0 16px' }}>Süper Lig Standings</h1>
          {table ? <StandingsBox tables={[table]} bare /> : <p>Standings are not available right now.</p>}
        </main>
        <SportsFooter lang="en" />
      </div>
    </LangProvider>
  );
}

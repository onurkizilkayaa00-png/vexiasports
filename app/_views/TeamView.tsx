// Takım sayfası (İngilizce: /team/<slug>, Türkçe: /tr/team/<slug>). Sunucu, takımın ligini bulur ve ESPN'den
// güncel veriyi (puan durumu, maçlar, kadro) alıp tasarıma (TeamClient.tsx) verir. Türkçede haberler Türk sitelerinden.
import type { Metadata } from 'next';
import TeamClient from '@/app/team/[slug]/TeamClient';
import { TEAM_INDEX } from '@/app/team/[slug]/teamIndex';
import { resolve } from '@/app/team/[slug]/resolve';
import { LangProvider } from '@/app/_components/Lang';
import { ESPN_LEAGUES, euroFor, getLeagueLive, getTeamExtra } from '@/app/_lib/espn';
import { pageShorts } from '@/app/_lib/sports';
import { teamNews } from '@/app/_lib/news';

/* takım haberleri: önce takımın adı geçenler; azsa sitenin diğer güncel futbol / basketbol haberleriyle tamamlanır (örnek içerik yok) */
async function teamStories(lang: Lang, name: string, lg?: string) {
  // takımın kendi haberleri (maç içi anlık haberler yok); azsa 14 gün, sonra takımın liginin haberleri
  return teamNews(lang, name, lg ? [lg] : [], 40);
}
import type { Lang } from '@/app/_lib/i18n';

export async function teamMeta(slug: string, lang: Lang): Promise<Metadata> {
  const r = await resolve(slug);
  const name = r.team?.name || TEAM_INDEX[r.slug]?.[2] || slug;
  return lang === 'tr'
    ? {
        title: `${name} | Vexia Sports`,
        description: `${name}: son haberler, kadro, fikstür, sonuçlar ve puan durumu.`,
        alternates: { canonical: `/tr/team/${r.slug}`, languages: { en: `/team/${r.slug}`, tr: `/tr/team/${r.slug}` } },
      }
    : {
        title: `${name} | Vexia Sports`,
        description: `${name}: latest news, squad, fixtures, results and standings.`,
        alternates: { canonical: `/team/${r.slug}`, languages: { en: `/team/${r.slug}`, tr: `/tr/team/${r.slug}` } },
      };
}

export default async function TeamView({ slug, lang }: { slug: string; lang: Lang }) {
  const r = await resolve(slug);
  // Takımın adı geçen Shorts önce gelir (ör. "Galatasaray", "Real Madrid")
  const nm = (r.team?.name || TEAM_INDEX[r.slug]?.[2] || '').replace(/[.*+?^${}()|[\]\\]/g, '');
  const kw = nm ? new RegExp(nm.split(' ').filter((w) => w.length > 3).join('|') || nm, 'i') : undefined;
  const soccer = r.lg && ESPN_LEAGUES[r.lg]?.sport === 'soccer' && !['ucl', 'uel', 'uecl'].includes(r.lg);
  const [live, extra0, shorts, euro, trn] = r.lg
    ? await Promise.all([
        getLeagueLive(r.lg), r.team ? getTeamExtra(r.lg, r.team.id) : Promise.resolve(null), pageShorts(lang === 'tr' && r.lg === 'sl' ? 'home_tr' : r.lg, kw),
        soccer && r.team ? euroFor(r.team.id) : Promise.resolve(null), nm ? teamStories(lang, nm, r.lg) : Promise.resolve([]),
      ])
    : [null, null, [], null, null];
  // takım haberleri: sitenin kendi haberleri (başka sitelere bağlantı yok)
  // Türk takımları (Süper Lig): haber ve kısa videolar gizli (kullanıcı kararı, 14 Aralık); kadro, fikstür, puan durumu kalır
  const trTeam = r.lg === 'sl';
  const extra = extra0 ? { ...extra0, news: trTeam ? [] : trn || [] } : extra0;
  return (
    <LangProvider lang={lang}>
      <TeamClient liveData={live} extra={extra} loc={r.lg ? { lg: r.lg, key: r.key } : null} liveShorts={trTeam ? [] : shorts} euro={euro} />
    </LangProvider>
  );
}

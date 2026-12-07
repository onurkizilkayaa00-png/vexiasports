// /team/<slug>: takım sayfası. Sunucu, takımın ligini bulur ve ESPN'den güncel veriyi (puan durumu, maçlar,
// kadro, haberler) alıp tasarıma (TeamClient.tsx) verir. Veri alınamazsa sayfa sabit tasarım verisiyle açılır.
import type { Metadata } from 'next';
import TeamClient from './TeamClient';
import { TEAM_INDEX } from './teamIndex';
import { ESPN_LEAGUES, euroFor, getLeagueLive, getTeamExtra, leagueTeams, LEAGUE_ORDER, slugOf, type LiveTeam } from '@/app/_lib/espn';
import { pageShorts } from '@/app/_lib/sports';

export const revalidate = 300;

type Props = { params: Promise<{ slug: string }> };

const compact = (s: string) => slugOf(s).replace(/-/g, '');

// ESPN takımını bul: önce tasarımdaki ad, sonra adresin kendisi
function match(teams: LiveTeam[], want: string[]): LiveTeam | undefined {
  const ws = want.map(compact).filter(Boolean);
  return (
    teams.find((t) => ws.includes(compact(t.name)) || ws.includes(t.slug.replace(/-/g, ''))) ||
    teams.find((t) => ws.some((w) => w.length > 3 && (compact(t.name).includes(w) || w.includes(compact(t.name)))))
  );
}

async function resolve(rawSlug: string) {
  const slug = slugOf(decodeURIComponent(rawSlug));
  const known = TEAM_INDEX[slug];
  if (known) {
    const [lg, key, name] = known;
    const teams = await leagueTeams(lg);
    return { slug, lg, key, team: match(teams, [name, key, slug]) };
  }
  for (const lg of LEAGUE_ORDER) {
    const team = match(await leagueTeams(lg), [slug]);
    if (team) return { slug, lg, key: compact(team.name), team };
  }
  return { slug, lg: '', key: '', team: undefined };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const r = await resolve(slug);
  const name = r.team?.name || TEAM_INDEX[r.slug]?.[2] || slug;
  return {
    title: `${name} | Vexia Sports`,
    description: `${name}: latest news, squad, fixtures, results and standings.`,
    alternates: { canonical: `/team/${r.slug}` },
  };
}

export default async function TeamPage({ params }: Props) {
  const { slug } = await params;
  const r = await resolve(slug);
  // Takımın adı geçen Shorts önce gelir (ör. "Galatasaray", "Real Madrid")
  const nm = (r.team?.name || TEAM_INDEX[r.slug]?.[2] || '').replace(/[.*+?^${}()|[\]\\]/g, '');
  const kw = nm ? new RegExp(nm.split(' ').filter((w) => w.length > 3).join('|') || nm, 'i') : undefined;
  const soccer = r.lg && ESPN_LEAGUES[r.lg]?.sport === 'soccer' && !['ucl', 'uel', 'uecl'].includes(r.lg);
  const [live, extra, shorts, euro] = r.lg
    ? await Promise.all([getLeagueLive(r.lg), r.team ? getTeamExtra(r.lg, r.team.id) : Promise.resolve(null), pageShorts(r.lg, kw), soccer && r.team ? euroFor(r.team.id) : Promise.resolve(null)])
    : [null, null, [], null];
  return <TeamClient liveData={live} extra={extra} loc={r.lg ? { lg: r.lg, key: r.key } : null} liveShorts={shorts} euro={euro} />;
}

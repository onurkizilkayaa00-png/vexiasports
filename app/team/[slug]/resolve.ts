// Takım adresini (slug) ESPN takımına çevirir: önce tasarımdaki takım listesi, sonra tüm liglerde arama.
import { TEAM_INDEX } from './teamIndex';
import { leagueTeams, LEAGUE_ORDER, slugOf, type LiveTeam } from '@/app/_lib/espn';

const compact = (s: string) => slugOf(s).replace(/-/g, '');

// ESPN takımını bul: önce tasarımdaki ad, sonra adresin kendisi
function match(teams: LiveTeam[], want: string[]): LiveTeam | undefined {
  const ws = want.map(compact).filter(Boolean);
  return (
    teams.find((t) => ws.includes(compact(t.name)) || ws.includes(t.slug.replace(/-/g, ''))) ||
    teams.find((t) => ws.some((w) => w.length > 3 && (compact(t.name).includes(w) || w.includes(compact(t.name)))))
  );
}

export async function resolve(rawSlug: string) {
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


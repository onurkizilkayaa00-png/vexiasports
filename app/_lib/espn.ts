// ESPN'in herkese açık veri adreslerinden lig, takım ve oyuncu verisi (yalnızca sunucuda).
// Resmî bir servis değildir; bir uç çalışmazsa sayfa eldeki sabit veriyle açılmaya devam eder.

const SITE = 'https://site.api.espn.com/apis/site/v2/sports';
const V2 = 'https://site.api.espn.com/apis/v2/sports';
const WEB = 'https://site.web.api.espn.com/apis/common/v3/sports';

// Sitedeki lig anahtarı → ESPN yolu
export const ESPN_LEAGUES: Record<string, { sport: 'soccer' | 'basketball'; code: string; name: string }> = {
  sl: { sport: 'soccer', code: 'tur.1', name: 'Turkish Super League' },
  pl: { sport: 'soccer', code: 'eng.1', name: 'Premier League' },
  la: { sport: 'soccer', code: 'esp.1', name: 'LaLiga' },
  sa: { sport: 'soccer', code: 'ita.1', name: 'Serie A' },
  bl: { sport: 'soccer', code: 'ger.1', name: 'Bundesliga' },
  l1: { sport: 'soccer', code: 'fra.1', name: 'Ligue 1' },
  ucl: { sport: 'soccer', code: 'uefa.champions', name: 'Champions League' },
  nba: { sport: 'basketball', code: 'nba', name: 'NBA' },
};
// Bir takım hangi ligin sayfasında gösterilsin (ulusal lig önce, Şampiyonlar Ligi en son)
export const LEAGUE_ORDER = ['sl', 'pl', 'la', 'sa', 'bl', 'l1', 'nba', 'ucl'];

export const slugOf = (name: string) =>
  name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function get<T = any>(url: string, revalidate: number): Promise<T | null> {
  try {
    const res = await fetch(url, { next: { revalidate }, headers: { accept: 'application/json' } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/* ---------- tipler (istemciye gönderilir: düz JSON) ---------- */
export type LiveTeam = { id: string; slug: string; name: string; abbr: string; color: string; logo: string; conf?: 'E' | 'W' };
export type LiveStand = { id: string; pos: number; mp: number; w: number; d: number; l: number; gf: number; ga: number; pts: number; streak?: string; home?: string; road?: string; l10?: string };
export type LiveGame = {
  id: string; date: string; state: 'pre' | 'in' | 'post'; clock: string; detail: string;
  home: string; away: string; hs?: number; as?: number; venue?: string; city?: string; tv?: string;
};
export type LiveLeague = { lg: string; teams: LiveTeam[]; stand: LiveStand[]; east?: LiveStand[]; west?: LiveStand[]; days: LiveGame[][] };
export type Player = {
  id: string; slug: string; name: string; jersey?: string; pos?: string; posAbbr?: string; age?: number; height?: string; weight?: string;
  nat?: string; flag?: string; photo?: string; college?: string; exp?: string;
};
export type News = { title: string; desc: string; url: string; img?: string; date?: string };
export type TeamExtra = { roster: Player[]; news: News[]; record?: string; standing?: string };

export const playerSlug = (name: string, id: string) => `${slugOf(name)}-${id}`;
export const playerIdOf = (slug: string) => slug.match(/-(\d+)$/)?.[1] || null;

/* ---------- takımlar ---------- */
export async function leagueTeams(lg: string): Promise<LiveTeam[]> {
  const L = ESPN_LEAGUES[lg];
  if (!L) return [];
  const d = await get<any>(`${SITE}/${L.sport}/${L.code}/teams`, 86400);
  const list = d?.sports?.[0]?.leagues?.[0]?.teams || [];
  return list.map(({ team: t }: any) => ({
    id: String(t.id),
    slug: slugOf(t.displayName),
    name: t.displayName,
    abbr: t.abbreviation,
    color: `#${t.color || '111111'}`,
    logo: t.logos?.[0]?.href || `https://a.espncdn.com/i/teamlogos/${L.sport === 'soccer' ? 'soccer' : 'nba'}/500/${t.id}.png`,
  }));
}

const stat = (e: any, name: string) => e.stats?.find((s: any) => s.name === name || s.type === name);
const num = (e: any, name: string) => Number(stat(e, name)?.value ?? stat(e, name)?.displayValue ?? 0) || 0;
const disp = (e: any, name: string) => String(stat(e, name)?.displayValue ?? '');

function toStand(e: any, i: number): LiveStand {
  return {
    id: String(e.team.id),
    pos: num(e, 'rank') || num(e, 'playoffSeed') || i + 1,
    mp: num(e, 'gamesPlayed'),
    w: num(e, 'wins'),
    d: num(e, 'ties'),
    l: num(e, 'losses'),
    gf: num(e, 'pointsFor'),
    ga: num(e, 'pointsAgainst'),
    pts: num(e, 'points'),
    streak: disp(e, 'streak'),
    home: disp(e, 'Home') || disp(e, 'home'),
    road: disp(e, 'Road') || disp(e, 'road'),
    l10: disp(e, 'Last Ten Games') || disp(e, 'lasttengames'),
  };
}

/* ---------- maçlar ---------- */
const ymd = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, '');
function toGame(e: any): LiveGame | null {
  const c = e.competitions?.[0];
  if (!c) return null;
  const home = c.competitors?.find((x: any) => x.homeAway === 'home');
  const away = c.competitors?.find((x: any) => x.homeAway === 'away');
  if (!home || !away) return null;
  const st = e.status?.type || c.status?.type || {};
  const sc = (x: any) => (typeof x.score === 'object' ? Number(x.score?.value) : Number(x.score));
  return {
    id: String(e.id),
    date: e.date,
    state: st.state === 'in' ? 'in' : st.state === 'post' ? 'post' : 'pre',
    clock: e.status?.displayClock || '',
    detail: st.shortDetail || st.detail || '',
    home: String(home.team.id),
    away: String(away.team.id),
    hs: st.state === 'pre' ? undefined : sc(home),
    as: st.state === 'pre' ? undefined : sc(away),
    venue: c.venue?.fullName,
    city: [c.venue?.address?.city, c.venue?.address?.country].filter(Boolean).join(', '),
    tv: (c.broadcasts || []).flatMap((b: any) => b.names || [])[0],
  };
}

// -3 … +3 gün: 0-2 geçmiş günler, 3 bugün, 4-6 sonraki günler (tasarımdaki gün şeridiyle aynı sıra)
async function weekGames(lg: string): Promise<LiveGame[][]> {
  const L = ESPN_LEAGUES[lg];
  const days = await Promise.all(
    [-3, -2, -1, 0, 1, 2, 3].map(async (off) => {
      const d = new Date(Date.now() + off * 86400000);
      const r = await get<any>(`${SITE}/${L.sport}/${L.code}/scoreboard?dates=${ymd(d)}`, off < 0 ? 3600 : 120);
      return ((r?.events || []).map(toGame).filter(Boolean) as LiveGame[]).sort((a, b) => a.date.localeCompare(b.date));
    })
  );
  return days;
}

export async function getLeagueLive(lg: string): Promise<LiveLeague | null> {
  const L = ESPN_LEAGUES[lg];
  if (!L) return null;
  const [teams, st, days] = await Promise.all([
    leagueTeams(lg),
    get<any>(`${V2}/${L.sport}/${L.code}/standings`, 900),
    weekGames(lg),
  ]);
  if (!teams.length) return null;
  const groups: any[] = st?.children || [];
  const out: LiveLeague = { lg, teams, stand: [], days };
  if (L.sport === 'basketball') {
    const east = groups.find((g) => /east/i.test(g.name));
    const west = groups.find((g) => /west/i.test(g.name));
    const conf = (g: any) => (g?.standings?.entries || []).map(toStand).sort((a: LiveStand, b: LiveStand) => b.w / Math.max(1, b.w + b.l) - a.w / Math.max(1, a.w + a.l));
    out.east = conf(east);
    out.west = conf(west);
    const e = new Set(out.east!.map((r) => r.id));
    out.teams = teams.map((t) => ({ ...t, conf: e.has(t.id) ? 'E' : 'W' }));
  } else {
    // Şampiyonlar Ligi lig aşaması tek grup; ulusal ligler tek tablo
    const entries = groups.flatMap((g) => g?.standings?.entries || []);
    out.stand = entries.map(toStand).sort((a: LiveStand, b: LiveStand) => a.pos - b.pos);
  }
  return out;
}

/* ---------- takımın kadrosu ve haberleri ---------- */
function toPlayer(a: any): Player {
  return {
    id: String(a.id),
    slug: playerSlug(a.displayName || a.fullName, String(a.id)),
    name: a.displayName || a.fullName,
    jersey: a.jersey,
    pos: a.position?.displayName,
    posAbbr: a.position?.abbreviation,
    age: a.age,
    height: a.displayHeight,
    weight: a.displayWeight,
    nat: a.citizenship || a.birthPlace?.country,
    flag: a.flag?.href,
    photo: a.headshot?.href,
    college: a.college?.name,
    exp: a.experience?.years != null ? String(a.experience.years) : undefined,
  };
}

export async function getTeamExtra(lg: string, teamId: string): Promise<TeamExtra> {
  const L = ESPN_LEAGUES[lg];
  const [ro, news, info] = await Promise.all([
    get<any>(`${SITE}/${L.sport}/${L.code}/teams/${teamId}/roster`, 21600),
    get<any>(`${SITE}/${L.sport}/${L.code}/news?team=${teamId}&limit=12`, 1800),
    get<any>(`${SITE}/${L.sport}/${L.code}/teams/${teamId}`, 3600),
  ]);
  // Futbolda kadro düz liste; NBA'de pozisyon gruplarına bölünmüş olabilir
  const raw: any[] = (ro?.athletes || []).flatMap((x: any) => (Array.isArray(x.items) ? x.items : [x]));
  return {
    roster: raw.map(toPlayer),
    news: (news?.articles || []).map((a: any) => ({
      title: a.headline,
      desc: a.description || '',
      url: a.links?.web?.href || '',
      img: a.images?.[0]?.url,
      date: a.published || a.lastModified,
    })).filter((n: News) => n.url),
    record: info?.team?.record?.items?.[0]?.summary,
    standing: info?.team?.standingSummary,
  };
}

/* ---------- adres çözümü: /team/<slug> hangi ligin hangi takımı? ---------- */
export async function findTeam(slug: string, aliases: Record<string, string> = {}): Promise<{ lg: string; team: LiveTeam } | null> {
  const want = aliases[slug] || slug;
  for (const lg of LEAGUE_ORDER) {
    const teams = await leagueTeams(lg);
    const t = teams.find((x) => x.slug === want || x.slug.replace(/-/g, '') === want.replace(/-/g, ''));
    if (t) return { lg, team: t };
  }
  return null;
}

/* ---------- oyuncu ---------- */
export type PlayerPage = {
  player: Player & { birth?: string; birthPlace?: string; debut?: number };
  lg: string;
  team?: LiveTeam;
  stats?: { labels: string[]; names: string[]; rows: { label: string; values: string[] }[] };
  news: News[];
};

export async function getPlayer(slug: string): Promise<PlayerPage | null> {
  const id = playerIdOf(slug);
  if (!id) return null;
  // Oyuncu kaydı lig fark etmeksizin spor dalına göre açılır: önce futbol, sonra NBA
  for (const probe of ['pl', 'nba']) {
    const L = ESPN_LEAGUES[probe];
    const d = await get<any>(`${WEB}/${L.sport}/${L.code}/athletes/${id}`, 21600);
    const a = d?.athlete;
    if (!a) continue;
    const teamId = String(a.team?.id || '');
    let team: LiveTeam | undefined;
    let teamLg = probe;
    if (teamId) {
      for (const l2 of LEAGUE_ORDER) {
        if (ESPN_LEAGUES[l2].sport !== L.sport) continue;
        const t2 = (await leagueTeams(l2)).find((t) => t.id === teamId);
        if (t2) { team = t2; teamLg = l2; break; }
      }
    }
    const ov = await get<any>(
      L.sport === 'soccer' ? `${WEB}/soccer/athletes/${id}/overview` : `${WEB}/basketball/nba/athletes/${id}/overview`,
      3600
    );
    const s = ov?.statistics;
    return {
      lg: teamLg,
      team,
      player: {
        ...toPlayer(a),
        pos: a.position?.displayName,
        posAbbr: a.position?.abbreviation,
        height: a.displayHeight,
        weight: a.displayWeight,
        age: a.age,
        nat: a.citizenship || a.flag?.alt,
        flag: a.flag?.href,
        photo: a.headshot?.href,
        birth: a.displayDOB || a.dateOfBirth,
        birthPlace: [a.birthPlace?.city, a.birthPlace?.country].filter(Boolean).join(', '),
        debut: a.debutYear,
      },
      stats: s?.labels
        ? { labels: s.labels, names: s.displayNames || s.names || s.labels, rows: (s.splits || []).map((x: any) => ({ label: x.displayName, values: x.stats })) }
        : undefined,
      news: (ov?.news || []).slice(0, 8).map((n: any) => ({
        title: n.headline,
        desc: n.description || '',
        url: n.links?.web?.href || '',
        img: n.images?.[0]?.url,
        date: n.published || n.lastModified,
      })).filter((n: News) => n.url),
    };
  }
  return null;
}

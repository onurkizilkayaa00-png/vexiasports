import { fixLogo, fixLogos } from './logos';
import { soccerStandRevalidate } from './sports';
import PDATA from '@/app/_data/players.json';

// ESPN'in herkese açık veri adreslerinden lig, takım ve oyuncu verisi (yalnızca sunucuda).
// Resmî bir servis değildir; bir uç çalışmazsa sayfa eldeki sabit veriyle açılmaya devam eder.

const SITE = 'https://site.api.espn.com/apis/site/v2/sports';
const V2 = 'https://site.api.espn.com/apis/v2/sports';
const WEB = 'https://site.web.api.espn.com/apis/common/v3/sports';
const CORE = 'https://sports.core.api.espn.com/v2/sports';

// Sitedeki lig anahtarı → ESPN yolu
export const ESPN_LEAGUES: Record<string, { sport: 'soccer' | 'basketball'; code: string; name: string }> = {
  sl: { sport: 'soccer', code: 'tur.1', name: 'Turkish Super League' },
  pl: { sport: 'soccer', code: 'eng.1', name: 'Premier League' },
  la: { sport: 'soccer', code: 'esp.1', name: 'LaLiga' },
  sa: { sport: 'soccer', code: 'ita.1', name: 'Serie A' },
  bl: { sport: 'soccer', code: 'ger.1', name: 'Bundesliga' },
  l1: { sport: 'soccer', code: 'fra.1', name: 'Ligue 1' },
  ucl: { sport: 'soccer', code: 'uefa.champions', name: 'Champions League' },
  uel: { sport: 'soccer', code: 'uefa.europa', name: 'Europa League' },
  uecl: { sport: 'soccer', code: 'uefa.europa.conf', name: 'Conference League' },
  po: { sport: 'soccer', code: 'por.1', name: 'Primeira Liga' },
  ne: { sport: 'soccer', code: 'ned.1', name: 'Eredivisie' },
  nba: { sport: 'basketball', code: 'nba', name: 'NBA' },
};
// Bir takım hangi ligin sayfasında gösterilsin (ulusal lig önce, Şampiyonlar Ligi en son)
export const LEAGUE_ORDER = ['sl', 'pl', 'la', 'sa', 'bl', 'l1', 'po', 'ne', 'nba', 'ucl', 'uel', 'uecl'];

export const slugOf = (name: string) =>
  name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function get<T = any>(url: string, revalidate: number): Promise<T | null> {
  try {
    const res = await fetch(url, { next: { revalidate }, headers: { accept: 'application/json' } });
    if (!res.ok) return null;
    return JSON.parse(fixLogos(await res.text())) as T;
  } catch {
    return null;
  }
}

/* ---------- tipler (istemciye gönderilir: düz JSON) ---------- */
export type LiveTeam = { id: string; slug: string; name: string; abbr: string; color: string; logo: string; logoDark?: string; conf?: 'E' | 'W' };

/* Haftalık hazırlanan oyuncu verisi (piyasa değeri + fotoğraf): .github/workflows/players.yml */
type PRow = [number, string, number?, number?, string?, string?, number?, string?, string?];
const PD = PDATA as unknown as { updated: string | null; p: Record<string, PRow>; t: Record<string, number> };
/* haftalık veri setinden oyuncu ayrıntıları (milli maç, ayak, sözleşme, en yüksek değer) */
export const playerExtra = (id: string) => {
  const r = PD.p[id];
  return r ? { caps: r[2], intlGoals: r[3], foot: r[4], contractEnd: r[5], peak: r[6], birthCity: r[7], subPos: r[8] } : null;
};
export const playersUpdated = PD.updated;
export type LiveStand = { id: string; pos: number; mp: number; w: number; d: number; l: number; gf: number; ga: number; pts: number; streak?: string; home?: string; road?: string; l10?: string };
export type LiveGame = {
  id: string; date: string; state: 'pre' | 'in' | 'post'; clock: string; detail: string;
  home: string; away: string; hs?: number; as?: number; venue?: string; city?: string; tv?: string;
};
export type LiveLeague = { lg: string; teams: LiveTeam[]; stand: LiveStand[]; east?: LiveStand[]; west?: LiveStand[]; days: LiveGame[][]; next: { date: string; games: LiveGame[] }[] };
export type Player = {
  id: string; slug: string; name: string; jersey?: string; pos?: string; posAbbr?: string; age?: number; height?: string; weight?: string;
  nat?: string; flag?: string; photo?: string; college?: string; exp?: string; value?: number; salary?: number;
};
export type News = { title: string; desc: string; url: string; img?: string; date?: string };
export type TeamGame = {
  id: string; date: string; state: 'pre' | 'in' | 'post'; detail: string; comp: string; home: boolean;
  opp: { id: string; name: string; abbr: string; logo: string; slug: string };
  us?: number; them?: number; res?: 'W' | 'D' | 'L'; venue?: string; tv?: string;
};
/* oyuncu satırı: değerler ekranda gösterilecek metin (ör. "12", "45.3") */
export type PlayerLine = { id: string; slug: string; name: string; pos?: string; jersey?: string; v: Record<string, string> };
export type TeamExtra = {
  roster: Player[]; news: News[]; record?: string; standing?: string;
  results: TeamGame[]; fixtures: TeamGame[];
  cols: { k: string; l: string; t: string }[]; lines: PlayerLine[];
  tstats: { l: string; v: string }[];
  teamValue?: number; payroll?: number;
};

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
    logo: fixLogo(t.logos?.[0]?.href || `https://a.espncdn.com/i/teamlogos/${L.sport === 'soccer' ? 'soccer' : 'nba'}/500/${t.id}.png`),
    logoDark: t.logos?.find((l: any) => l.rel?.includes('dark') && !l.rel?.includes('scoreboard'))?.href,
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

// Önümüzdeki 14 gün içinde maç olan ilk 4 gün (bugün/yarın maç yoksa hafta sonu gibi)
async function nextMatchDays(lg: string): Promise<{ date: string; games: LiveGame[] }[]> {
  const L = ESPN_LEAGUES[lg];
  const days = await Promise.all(
    Array.from({ length: 14 }, (_, off) => off).map(async (off) => {
      const d = new Date(Date.now() + off * 86400000);
      const r = await get<any>(`${SITE}/${L.sport}/${L.code}/scoreboard?dates=${ymd(d)}`, off < 2 ? 120 : 1800);
      const games = ((r?.events || []).map(toGame).filter(Boolean) as LiveGame[]).filter((g) => g.state !== 'post').sort((a, b) => a.date.localeCompare(b.date));
      return { date: d.toISOString().slice(0, 10), games };
    })
  );
  return days.filter((d) => d.games.length).slice(0, 4);
}

export async function getLeagueLive(lg: string): Promise<LiveLeague | null> {
  const L = ESPN_LEAGUES[lg];
  if (!L) return null;
  const [teams, st, days, next] = await Promise.all([
    leagueTeams(lg),
    get<any>(`${V2}/${L.sport}/${L.code}/standings`, L.sport === 'soccer' ? soccerStandRevalidate() : 3600),
    weekGames(lg),
    nextMatchDays(lg),
  ]);
  if (!teams.length) return null;
  const groups: any[] = st?.children || [];
  const out: LiveLeague = { lg, teams, stand: [], days, next };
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
  const pd = PD.p[String(a.id)];
  return {
    value: pd?.[0] || undefined,
    salary: a.contract?.salary || undefined,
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
    photo: a.headshot?.href || pd?.[1] || undefined,
    college: a.college?.name,
    exp: a.experience?.years != null ? String(a.experience.years) : undefined,
  };
}

function toTeamGame(e: any, teamId: string): TeamGame | null {
  const c = e.competitions?.[0];
  if (!c) return null;
  const me = c.competitors?.find((x: any) => String(x.team?.id) === teamId);
  const op = c.competitors?.find((x: any) => String(x.team?.id) !== teamId);
  if (!me || !op) return null;
  const st = c.status?.type || e.status?.type || {};
  const sc = (x: any) => (x.score == null ? undefined : typeof x.score === 'object' ? Number(x.score.value ?? x.score.displayValue) : Number(x.score));
  const state: TeamGame['state'] = st.state === 'in' ? 'in' : st.state === 'post' ? 'post' : 'pre';
  const us = state === 'pre' ? undefined : sc(me);
  const them = state === 'pre' ? undefined : sc(op);
  const t = op.team || {};
  return {
    id: String(e.id), date: e.date, state, detail: st.shortDetail || st.detail || '',
    comp: e.league?.abbreviation || e.league?.name || ({ reg: 'NBA', post: 'Playoffs', pre: 'Preseason' } as Record<string, string>)[e.seasonType?.abbreviation] || e.seasonType?.abbreviation || '',
    home: me.homeAway === 'home',
    opp: {
      id: String(t.id), name: t.displayName || t.name || '', abbr: t.abbreviation || '',
      logo: t.logos?.[0]?.href || t.logo || '', slug: slugOf(t.displayName || t.name || ''),
    },
    us, them,
    res: state === 'post' && us != null && them != null ? (me.winner === true || us > them ? 'W' : op.winner === true || us < them ? 'L' : 'D') : undefined,
    venue: c.venue?.fullName,
    tv: (c.broadcasts || []).flatMap((b: any) => b.names || (b.media?.shortName ? [b.media.shortName] : []))[0],
  };
}

// Sezon yılı: futbolda sezon başladığı yıl (2026-27 → 2026), NBA'de bittiği yıl (2026-27 → 2027)
const seasonYear = (sport: 'soccer' | 'basketball') => {
  const d = new Date();
  const y = d.getUTCFullYear(), m = d.getUTCMonth() + 1;
  return sport === 'soccer' ? (m >= 7 ? y : y - 1) : m >= 9 ? y + 1 : y;
};

const SOCCER_COLS = [
  { k: 'app', l: 'APP', t: 'Appearances', n: ['appearances'] },
  { k: 'g', l: 'G', t: 'Goals', n: ['totalGoals', 'goals'] },
  { k: 'a', l: 'A', t: 'Assists', n: ['goalAssists', 'assists'] },
  { k: 'sh', l: 'SH', t: 'Shots', n: ['totalShots'] },
  { k: 'sot', l: 'SOT', t: 'Shots on target', n: ['shotsOnTarget'] },
  { k: 'yc', l: 'YC', t: 'Yellow cards', n: ['yellowCards'] },
  { k: 'rc', l: 'RC', t: 'Red cards', n: ['redCards'] },
  { k: 'sv', l: 'SV', t: 'Saves', n: ['saves'] },
  { k: 'cs', l: 'CS', t: 'Clean sheets', n: ['cleanSheet'] },
];
const NBA_COLS = [
  { k: 'min', l: 'MIN', t: 'Minutes per game', n: 'minutesPerGame' },
  { k: 'pts', l: 'PTS', t: 'Points per game', n: 'pointsPerGame' },
  { k: 'reb', l: 'REB', t: 'Rebounds per game', n: 'reboundsPerGame' },
  { k: 'ast', l: 'AST', t: 'Assists per game', n: 'assistsPerGame' },
  { k: 'stl', l: 'STL', t: 'Steals per game', n: 'stealsPerGame' },
  { k: 'blk', l: 'BLK', t: 'Blocks per game', n: 'blocksPerGame' },
  { k: 'fg', l: 'FG%', t: 'Field goal percentage', n: 'fieldGoalPercentage' },
  { k: '3pm', l: '3PM', t: '3-pointers made per game', n: '3PointMadePerGame' },
];
const NBA_TEAM = [
  ['Points per game', 'avgPoints'], ['Rebounds per game', 'avgRebounds'], ['Assists per game', 'avgAssists'],
  ['Field goal %', 'fieldGoalPct'], ['3-point %', 'threePointFieldGoalPct'], ['Free throw %', 'freeThrowPct'],
  ['Steals per game', 'avgSteals'], ['Blocks per game', 'avgBlocks'], ['Turnovers per game', 'avgTurnovers'],
];

export async function getTeamExtra(lg: string, teamId: string): Promise<TeamExtra> {
  const L = ESPN_LEAGUES[lg];
  const soccer = L.sport === 'soccer';
  const base = `${SITE}/${L.sport}/${L.code}/teams/${teamId}`;
  // Futbolda tüm kupalar dahil program ("all"), olmazsa yalnız lig
  const allBase = soccer ? `${SITE}/soccer/all/teams/${teamId}` : base;
  const [ro, news, info, past, next, pastL, nextL, tst, lead] = await Promise.all([
    get<any>(`${base}/roster${soccer ? '?enable=stats' : ''}`, 21600),
    get<any>(`${SITE}/${L.sport}/${L.code}/news?team=${teamId}&limit=12`, 1800),
    get<any>(base, 3600),
    get<any>(`${allBase}/schedule`, 900),
    soccer ? get<any>(`${allBase}/schedule?fixture=true`, 900) : Promise.resolve(null),
    soccer ? get<any>(`${base}/schedule`, 900) : Promise.resolve(null),
    soccer ? get<any>(`${base}/schedule?fixture=true`, 900) : Promise.resolve(null),
    soccer ? Promise.resolve(null) : get<any>(`${base}/statistics`, 3600),
    soccer ? Promise.resolve(null) : get<any>(`${CORE}/basketball/leagues/nba/seasons/${seasonYear('basketball')}/types/2/teams/${teamId}/leaders`, 3600),
  ]);
  // Futbolda kadro düz liste; NBA'de pozisyon gruplarına bölünmüş olabilir
  const raw: any[] = (ro?.athletes || []).flatMap((x: any) => (Array.isArray(x.items) ? x.items : [x]));
  const roster = raw.map(toPlayer);

  /* maçlar */
  const evs = (d: any) => (d?.events || []).map((e: any) => toTeamGame(e, teamId)).filter(Boolean) as TeamGame[];
  const uniq = (a: TeamGame[]) => [...new Map(a.map((g) => [g.id, g])).values()];
  const all = uniq([...evs(past), ...evs(next), ...evs(pastL), ...evs(nextL)]);
  const results = all.filter((g) => g.state !== 'pre').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12);
  const fixtures = all.filter((g) => g.state === 'pre').sort((a, b) => a.date.localeCompare(b.date)).slice(0, 12);

  /* oyuncu istatistikleri */
  let cols: TeamExtra['cols'] = [];
  let lines: PlayerLine[] = [];
  const tstats: TeamExtra['tstats'] = [];
  if (soccer) {
    cols = SOCCER_COLS.map(({ k, l, t }) => ({ k, l, t }));
    lines = raw.map((a) => {
      const flat: Record<string, any> = {};
      for (const c of a.statistics?.splits?.categories || []) for (const x of c.stats || []) flat[x.name] = x;
      const v: Record<string, string> = {};
      for (const c of SOCCER_COLS) {
        const hit = c.n.map((n) => flat[n]).find(Boolean);
        v[c.k] = hit ? String(hit.displayValue ?? hit.value ?? '') : '';
      }
      const p = toPlayer(a);
      return { id: p.id, slug: p.slug, name: p.name, pos: p.posAbbr, jersey: p.jersey, v };
    }).filter((r) => Number(r.v.app || 0) > 0)
      .sort((a, b) => Number(b.v.g || 0) - Number(a.v.g || 0) || Number(b.v.a || 0) - Number(a.v.a || 0) || Number(b.v.app || 0) - Number(a.v.app || 0));
    const sum = (k: string) => lines.reduce((n, r) => n + (Number(r.v[k]) || 0), 0);
    cols = cols.filter((c) => lines.some((r) => r.v[c.k] !== ''));
    const cs = Math.max(0, ...lines.map((r) => Number(r.v.cs) || 0));
    if (lines.length) {
      tstats.push({ l: 'Shots', v: String(sum('sh')) }, { l: 'Shots on target', v: String(sum('sot')) }, { l: 'Saves', v: String(sum('sv')) },
        ...(cs ? [{ l: 'Clean sheets', v: String(cs) }] : []), { l: 'Yellow cards', v: String(sum('yc')) }, { l: 'Red cards', v: String(sum('rc')) });
    }
  } else {
    cols = NBA_COLS.map(({ k, l, t }) => ({ k, l, t }));
    const byId: Record<string, Record<string, string>> = {};
    for (const c of lead?.categories || []) {
      const col = NBA_COLS.find((x) => x.n === c.name);
      if (!col) continue;
      for (const l of c.leaders || []) {
        const id = l.athlete?.$ref?.match(/athletes\/(\d+)/)?.[1];
        if (!id) continue;
        (byId[id] ||= {})[col.k] = Number(l.value).toFixed(1);
      }
    }
    lines = roster.filter((p) => byId[p.id]).map((p) => ({ id: p.id, slug: p.slug, name: p.name, pos: p.posAbbr, jersey: p.jersey, v: byId[p.id] }))
      .sort((a, b) => Number(b.v.pts || 0) - Number(a.v.pts || 0));
    const flat: Record<string, any> = {};
    for (const c of tst?.results?.stats?.categories || []) for (const x of c.stats || []) flat[x.name] = x;
    for (const [l, n] of NBA_TEAM) if (flat[n]) tstats.push({ l, v: String(flat[n].displayValue) });
  }

  return {
    roster,
    news: (news?.articles || []).map((a: any) => ({
      title: a.headline,
      desc: a.description || '',
      url: a.links?.web?.href || '',
      img: a.images?.[0]?.url,
      date: a.published || a.lastModified,
    })).filter((n: News) => n.url),
    record: info?.team?.record?.items?.[0]?.summary,
    standing: info?.team?.standingSummary,
    results, fixtures, cols, lines, tstats,
    teamValue: PD.t[teamId] || (soccer ? roster.reduce((n, p) => n + (p.value || 0), 0) || undefined : undefined),
    payroll: soccer ? undefined : roster.reduce((n, p) => n + (p.salary || 0), 0) || undefined,
  };
}

/* ---------- takım Avrupa'da oynuyorsa: o kupanın puan durumu ---------- */
export type EuroRow = { pos: number; id: string; name: string; logo: string; slug: string; mp: number; w: number; d: number; l: number; gd: number; pts: number };
export type EuroTable = { lg: string; name: string; rows: EuroRow[] };
export async function euroFor(teamId: string): Promise<EuroTable | null> {
  for (const lg of ['ucl', 'uel', 'uecl']) {
    const L = ESPN_LEAGUES[lg];
    const st = await get<any>(`${V2}/soccer/${L.code}/standings`, soccerStandRevalidate());
    const entries: any[] = (st?.children || []).flatMap((g: any) => g?.standings?.entries || []);
    if (!entries.some((e) => String(e.team?.id) === teamId)) continue;
    const rows = entries.map((e: any, i: number) => {
      const s = toStand(e, i);
      return { pos: s.pos, id: s.id, name: e.team.displayName, logo: e.team.logos?.[0]?.href || `https://a.espncdn.com/i/teamlogos/soccer/500/${s.id}.png`, slug: slugOf(e.team.displayName), mp: s.mp, w: s.w, d: s.d, l: s.l, gd: s.gf - s.ga, pts: s.pts };
    }).sort((a, b) => a.pos - b.pos);
    return { lg, name: L.name, rows };
  }
  return null;
}

/* ---------- lig sayfaları: haberler ve istatistik liderleri ---------- */
// lig haberleri: sitenin kendi haberleri (başka sitelere bağlantı yok)
export async function getLeagueNews(lg: string, lang: 'en' | 'tr' = 'en'): Promise<News[]> {
  const { ownNewsFor, POPULAR } = await import('./news');
  const mine = await ownNewsFor(lang, { lgs: [lg] }, 30);
  if (mine.length >= 8) return mine;
  // azsa sitenin diğer güncel haberleriyle tamamlanır (örnek içerik gösterilmez)
  const more = await ownNewsFor(lang, { lgs: POPULAR[lang] }, 30);
  return [...mine, ...more.filter((m) => !mine.some((x) => x.url === m.url))].slice(0, 30);
}
export type Leader = { label: string; unit: string; name: string; slug: string; teamId: string; value: string; rest: { name: string; slug: string; value: string }[] };
const LEAGUE_LEADS: Record<string, [string, string, string][]> = {
  soccer: [['goals', 'Goals', 'GOALS'], ['assists', 'Assists', 'AST'], ['shotsOnTarget', 'Shots on Target', 'SOT'], ['totalShots', 'Shots', 'SHOTS'], ['accuratePasses', 'Accurate Passes', 'PASSES'], ['foulsSuffered', 'Fouls Won', 'FW'], ['saves', 'Saves', 'SAVES'], ['yellowCards', 'Yellow Cards', 'YC']],
  basketball: [['pointsPerGame', 'Points', 'PPG'], ['reboundsPerGame', 'Rebounds', 'RPG'], ['assistsPerGame', 'Assists', 'APG'], ['stealsPerGame', 'Steals', 'SPG'], ['blocksPerGame', 'Blocks', 'BPG'], ['fieldGoalPercentage', 'Field Goal %', 'FG%'], ['3PointMadePerGame', '3-Pointers', '3PM'], ['doubleDouble', 'Double-Doubles', 'DD']],
};
export async function getLeagueLeaders(lg: string): Promise<Leader[]> {
  const L = ESPN_LEAGUES[lg];
  const yr = seasonYear(L.sport);
  const ty = L.sport === 'soccer' ? 1 : 2;
  const d = await get<any>(`${CORE}/${L.sport}/leagues/${L.code}/seasons/${yr}/types/${ty}/leaders`, 21600);
  const cats: any[] = d?.categories || [];
  const out = await Promise.all(LEAGUE_LEADS[L.sport].map(async ([n, label, unit]): Promise<Leader | null> => {
    const list = cats.find((c) => c.name === n)?.leaders || [];
    const top = list[0];
    if (!top?.athlete?.$ref) return null;
    const fmt = (x: any) => { const v = Number(x); return Number.isInteger(v) ? String(v) : v.toFixed(1); };
    const [a, ...others] = await Promise.all(list.slice(0, 3).map((l: any) => (l.athlete?.$ref ? get<any>(l.athlete.$ref.replace(/^http:/, 'https:'), 86400) : Promise.resolve(null))));
    const rest = others.map((o: any, i: number) => (o?.displayName ? { name: o.displayName, slug: playerSlug(o.displayName, String(o.id)), value: fmt(list[i + 1].value) } : null)).filter(Boolean) as Leader['rest'];
    const teamId = top.team?.$ref?.match(/teams\/(\d+)/)?.[1] || String(a?.team?.$ref?.match(/teams\/(\d+)/)?.[1] || '');
    if (!a?.displayName || !teamId) return null;
    const v = Number(top.value);
    return { label, unit, name: a.displayName, slug: playerSlug(a.displayName, String(a.id)), teamId, value: Number.isInteger(v) ? String(v) : v.toFixed(1), rest };
  }));
  return out.filter(Boolean) as Leader[];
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
  detail: { cat: string; items: { l: string; v: string }[] }[]; // sezonun ayrıntılı istatistikleri (kategori bazında)
  career?: { labels: string[]; names: string[]; rows: { season: string; comp: string; team: string; teamId?: string; v: string[] }[]; total: string[] };
  injury?: { status: string; short: string; long?: string; date?: string };
  heightIn?: number; weightLb?: number;
  action?: { src: string; credit: string };
  news: News[];
  teamNews: News[];
  extra: ReturnType<typeof playerExtra>;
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
    // ayrıntılı sezon istatistikleri: futbolda takım kadrosundaki istatistik kategorileri
    const [ro, tn] = await Promise.all([
      team && L.sport === 'soccer' ? get<any>(`${SITE}/soccer/${ESPN_LEAGUES[teamLg].code}/teams/${team.id}/roster?enable=stats`, 21600) : Promise.resolve(null),
      team ? get<any>(`${SITE}/${L.sport}/${ESPN_LEAGUES[teamLg].code}/news?team=${team.id}&limit=12`, 1800) : Promise.resolve(null),
    ]);
    const me = (ro?.athletes || []).find((x: any) => String(x.id) === id);
    const SKIP = /rating|avgRating|^dnp$|partialCleenSheet|shootOut|^draws$|^losses$|^wins$|goalDifference/i;
    const isGK = /goal/i.test(a.position?.displayName || '') || a.position?.abbreviation === 'G';
    /* mevkiye göre 3 kutu: kaleci → genel, kalecilik, savunma; diğerleri → genel, hücum, savunma */
    const want = ['general'];
    let cats: any[] = [];
    if (team && L.sport === 'soccer') {
      const core = await get<any>(`${CORE}/soccer/leagues/${ESPN_LEAGUES[teamLg].code}/seasons/${seasonYear('soccer')}/types/1/athletes/${id}/statistics/0`, 21600);
      cats = core?.splits?.categories || [];
    }
    if (!cats.length) cats = me?.statistics?.splits?.categories || [];
    const label = (n: string) => n.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase());
    /* her oyuncuda aynı satırlar, aynı sırada (kutu boyları eşit olsun) */
    const FIXED: [string, string][] = [
      ['appearances', 'Appearances'], ['starts', 'Starts'], ['subIns', 'Substitute Appearances'], ['minutes', 'Minutes'],
      ['foulsCommitted', 'Fouls Committed'], ['foulsSuffered', 'Fouls Suffered'], ['yellowCards', 'Yellow Cards'], ['redCards', 'Red Cards'],
      ['ownGoals', 'Own Goals'], ['passPct', 'Pass Accuracy'], ['subOuts', 'Subbed Off'], ['suspensions', 'Suspensions'],
    ];
    const gen = cats.find((c: any) => c.name === 'general');
    const statMap: Record<string, any> = {};
    for (const c of cats) for (const x of c.stats || []) statMap[x.name] = x;
    const pick = (k: string) => statMap[k] || statMap[{ passPct: 'passPercentage', subOuts: 'subOut' }[k] || ''] || null;
    const detail = gen || cats.length ? [{
      cat: 'General',
      items: FIXED.map(([k, l]) => {
        const x = pick(k);
        let v = x ? String(x.displayValue ?? x.value ?? 0) : '0';
        if (k === 'passPct' && x) { const n = Number(x.value ?? x.displayValue); v = n <= 1 ? `${Math.round(n * 100)}%` : `${Math.round(n)}%`; }
        return { l, v };
      }),
    }] : [];
    /* kariyer: kulüp bazında, sezon sezon tüm turnuvaların toplamı (milli takımlar hariç) + genel toplam */
    let career: PlayerPage['career'];
    let curExtra: { labels: string[]; rows: { label: string; values: string[] }[] } | undefined;
    const seenSn = new Set<string>(((s as any)?.splits || []).map((x: any) => String(x.displayName)));
    try {
      const base = L.sport === 'soccer' ? `${WEB}/soccer/athletes/${id}/stats` : `${WEB}/basketball/nba/athletes/${id}/stats`;
      const first = await get<any>(base, 21600);
      const cat0 = first?.categories?.[0];
      if (cat0?.labels) {
        type R = { season: string; comp: string; team: string; teamId?: string; v: string[]; sn?: string; nt?: boolean };
        const raw: R[] = [];
        const teamName: Record<string, string> = {};
        const nat = (n: string) => /\bU\d{2}\b|olympic/i.test(n) || [a.citizenship, a.flag?.alt, a.citizenshipCountry?.name].filter(Boolean).some((c: string) => n.startsWith(c));
        const take = (doc: any) => {
          for (const f of doc?.filters || []) if (f.name === 'team') for (const o of f.options || []) teamName[String(o.value)] = o.displayValue;
          const c = (doc?.categories || []).find((x: any) => x.name === cat0.name) || doc?.categories?.[0];
          if (!c || c.labels?.join() !== cat0.labels.join()) return;
          for (const r of c.statistics || []) {
            const sn = r.season?.displayName || '';
            if (/friendly|emirates cup|audi cup|champions cup|trofeo|amistoso/i.test(sn)) continue; // hazırlık maçları kariyere girmez
            // sezon: önce turnuva adındaki "2026-27" (ESPN'in kısa etiketi ön eleme gibi yaz maçlarında yanlış yılı gösterebiliyor)
            const ym = sn.match(/\b(\d{4})[-/](\d{2}|\d{4})\b/);
            const ab = r.season?.abbreviation || '';
            const season = ym ? `${ym[1]}-${ym[2].slice(-2)}` : /^\d{4}-\d{2}$/.test(ab) ? ab : ab || sn.slice(0, 7);
            const nt = /^[a-z]{3}(\.(w|u\d{2}))?$/.test(String(r.teamSlug || ''));
            raw.push({ season, sn, nt, comp: sn.replace(/^\d{4}(-\d{2})?\s*/, ''), team: teamName[String(r.teamId)] || r.teamSlug || '', teamId: r.teamId ? String(r.teamId) : undefined, v: (r.stats || []).map(String) });
          }
        };
        take(first);
        if (L.sport === 'soccer') {
          const teamOpts: { value: string; displayValue: string }[] = (first?.filters || []).find((f: any) => f.name === 'team')?.options || [];
          const clubs = teamOpts.filter((o) => !nat(o.displayValue)).slice(0, 8);
          // her kulüp için lig listesi, sonra her (kulüp, lig) için sezonlar
          const perTeam = await Promise.all(clubs.map((o) => get<any>(`${base}?team=${o.value}`, 86400)));
          const jobs: Promise<any>[] = [];
          perTeam.forEach((doc, k) => {
            take(doc);
            const cur = (doc?.filters || []).find((f: any) => f.name === 'league')?.value;
            for (const lo of ((doc?.filters || []).find((f: any) => f.name === 'league')?.options || []).filter((x: any) => x.value !== cur).slice(0, 6))
              jobs.push(get<any>(`${base}?team=${clubs[k].value}&league=${lo.value}`, 86400));
          });
          (await Promise.all(jobs)).forEach(take);
        }
        // tek yıllık turnuvalar (ör. 2025 Kulüpler Dünya Kupası) o yaz biten sezona yazılır
        const seasonOf = (x: string) => /^\d{4}$/.test(x) ? `${+x - 1}-${String(x).slice(2)}` : x;
        const isNum = (x: string) => /^-?\d+$/.test(x);
        const seen = new Set<string>();
        const groups = new Map<string, R>();
        for (const r of raw) {
          if (L.sport === 'soccer' && (r.nt || nat(r.team))) continue;
          const sig = `${r.season}|${r.comp}|${r.teamId}`;
          if (seen.has(sig)) continue;
          seen.add(sig);
          const key = `${seasonOf(r.season)}|${r.teamId || r.team}`;
          const g = groups.get(key);
          if (!g) groups.set(key, { ...r, season: seasonOf(r.season), comp: 'All competitions', v: [...r.v] });
          else g.v = g.v.map((x, i) => (isNum(x) && isNum(r.v[i] || '') ? String(Number(x) + Number(r.v[i])) : x));
        }
        const rows = L.sport === 'soccer' ? [...groups.values()] : raw.map((r) => ({ ...r, comp: 'NBA' }));
        rows.sort((x, y) => y.season.localeCompare(x.season));
        const sumCol = (i: number) => {
          const nums = rows.map((r) => r.v[i]).filter((x) => x !== undefined && isNum(x));
          return nums.length === rows.length ? String(nums.reduce((n, x) => n + Number(x), 0)) : '';
        };
        const total = L.sport === 'basketball' && cat0.totals ? cat0.totals.map(String) : cat0.labels.map((_: string, i: number) => sumCol(i));
        // bu sezonun, ESPN özetinde olmayan maçları (ör. Şampiyonlar Ligi ön elemesi) sezon tablosuna da eklenir
        if (L.sport === 'soccer' && rows.length) {
          const top = rows[0].season;
          curExtra = { labels: cat0.labels, rows: raw.filter((r) => r.season === top && r.sn && /qualif|play-?off/i.test(r.sn) && !r.nt && !nat(r.team) && !seenSn.has(r.sn)).filter((r, i, arr) => arr.findIndex((q) => q.sn === r.sn && q.teamId === r.teamId) === i).map((r) => ({ label: r.sn!, values: r.v })) };
        }
        if (rows.length) career = { labels: cat0.labels, names: cat0.displayNames || cat0.names || cat0.labels, rows, total };
      }
    } catch {}
    /* geniş (wallpaper tarzı) maç fotoğrafı: önce Wikimedia Commons'ta yatay, büyük, kulüp adı geçen dosya;
       yoksa takım haberlerinden başlığında oyuncunun adı geçen haberin fotoğrafı (yalnızca görsel) */
    let action: PlayerPage['action'];
    const lastN = (a.lastName || a.displayName.split(' ').pop() || '').toLowerCase();
    try {
      const club = team?.name || '';
      const nat = [a.citizenship, a.flag?.alt].filter(Boolean).map((x: string) => x.toLowerCase());
      const search = async (q: string) => {
        const r = await fetch(`https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=30&gsrsearch=${encodeURIComponent(q)}&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=1600`, {
          headers: { 'user-agent': 'VexiaSportsBot/1.0 (https://thevexia.com; contact@thevexia.com)' }, next: { revalidate: 604800 },
        });
        const d = r.ok ? await r.json() : null;
        return Object.values(d?.query?.pages || {}) as any[];
      };
      const ok = (pg: any) => {
        const t = String(pg.title || '').toLowerCase();
        const ii = pg.imageinfo?.[0];
        return /\.(jpe?g|webp)$/.test(t) && t.includes(lastN) && !nat.some((n: string) => t.includes(n)) && !/crop|portrait|signature|logo|kit|headshot|national|team photo/.test(t)
          && ii && ii.width >= 1200 && ii.width > ii.height * 1.2;
      };
      const pages = club ? (await search(`${a.displayName} ${club}`)).filter(ok) : [];
      const pick = pages.find((pg) => String(pg.title).toLowerCase().includes(club.toLowerCase().split(' ')[0])) || pages[0];
      const ii = pick?.imageinfo?.[0];
      if (ii) {
        const artist = String(ii.extmetadata?.Artist?.value || '').replace(/<[^>]+>/g, '').trim().slice(0, 60);
        action = { src: ii.thumburl || ii.url, credit: `${artist ? artist + ' · ' : ''}Wikimedia Commons` };
      }
    } catch {}
    /* güncel sakatlık (ESPN yalnızca NBA için veriyor) */
    let injury: PlayerPage['injury'];
    if (L.sport === 'basketball') {
      const inj = await get<any>(`${SITE}/basketball/nba/injuries`, 1800);
      for (const t of inj?.injuries || []) for (const x of t.injuries || []) {
        if (x.athlete?.displayName === a.displayName || (x.athlete?.links || []).some((l: any) => String(l.href || '').includes(`/id/${id}/`)))
          injury = { status: x.status, short: x.shortComment || '', long: x.longComment, date: x.date };
      }
    }
    const mapNews = (arr: any[]) => arr.map((n: any) => ({
      title: n.headline, desc: n.description || '', url: n.links?.web?.href || '', img: n.images?.[0]?.url, date: n.published || n.lastModified,
    })).filter((n: News) => n.url);
    // profil fotoğrafı yoksa Wikipedia'dan
    let wikiPic: string | undefined;
    if (!a.headshot?.href && !PD.p[id]?.[1]) {
      try {
        const r = await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&pithumbsize=500&redirects=1&titles=${encodeURIComponent(a.displayName)}`, {
          headers: { 'user-agent': 'VexiaSportsBot/1.0 (https://thevexia.com; contact@thevexia.com)' }, next: { revalidate: 604800 },
        });
        const w = r.ok ? await r.json() : null;
        wikiPic = (Object.values(w?.query?.pages || {})[0] as any)?.thumbnail?.source;
      } catch {}
    }
    {
      // ESPN fotoğraf altyazısı fotoğraftaki kişiyi yazar: altyazıda oyuncunun adı geçen, tercihen kulübüyle olan büyük fotoğraf
      const full = a.displayName.toLowerCase();
      const club = (team?.name || '').toLowerCase().split(' ')[0];
      const natN = [a.citizenship, a.flag?.alt].filter(Boolean).map((x: string) => x.toLowerCase());
      const imgs = [...(ov?.news || []), ...(tn?.articles || [])].flatMap((n: any) => n.images || [])
        .filter((im: any) => im.url && (im.width || 0) >= 900 && (im.width || 0) >= (im.height || 0));
      const cap = (im: any) => String(im.caption || im.alt || '').toLowerCase();
      const named = imgs.filter((im: any) => cap(im).includes(lastN) && (cap(im).includes(full) || cap(im).split(lastN).length > 1));
      const best = named.find((im: any) => club && cap(im).includes(club) && !natN.some((c: string) => cap(im).includes(c)))
        || named.find((im: any) => !natN.some((c: string) => cap(im).includes(c)));
      if (best) action = { src: best.url, credit: String(best.credit || 'ESPN') };
    }
    return {
      detail, career, injury, action,
      heightIn: typeof a.height === 'number' ? a.height : undefined,
      weightLb: typeof a.weight === 'number' ? a.weight : undefined,
      teamNews: mapNews(tn?.articles || []),
      extra: playerExtra(id),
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
        photo: a.headshot?.href || PD.p[id]?.[1] || wikiPic || undefined,
        value: PD.p[id]?.[0] || undefined,
        birth: a.displayDOB || a.dateOfBirth,
        birthPlace: [a.birthPlace?.city, a.birthPlace?.country].filter(Boolean).join(', '),
        debut: a.debutYear,
      },
      stats: s?.labels
        ? { labels: s.labels, names: s.displayNames || s.names || s.labels, rows: [...(s.splits || []).map((x: any) => ({ label: x.displayName, values: x.stats })), ...(curExtra && curExtra.labels.join() === s.labels.join() ? curExtra.rows : [])] }
        : undefined,
      news: mapNews((ov?.news || []).slice(0, 12)),
    };
  }
  return null;
}

export { money } from './money';

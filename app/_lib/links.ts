// Sitedeki bağlantılar tek yerde: lig sayfaları, branş ve alt kategori sayfaları, menü anahtarları.
import { ALL_BRANCHES, BRANCHES, branchHref, compHref, type Branch } from '@/app/_lib/sports';

export const LEAGUE_PAGE: Record<string, string> = {
  pl: '/premier-league', la: '/laliga', sa: '/seria', bl: '/bundesliga', l1: '/ligue1', ucl: '/championsleague', nba: '/nba', sl: '/turkish-super-league',
  po: '/primeira-liga', ne: '/eredivisie', uel: '/europa-league', uecl: '/conference-league',
};
/* menü anahtarı (ana sayfadaki L[k]) → sayfa */
const KEY: Record<string, string> = {
  football: '/football', mls: '/sport/football/mls', el: '/sport/basketball/euroleague', euroleague: '/sport/basketball/euroleague', esports: '/sport/esports',
  mlb: '/sport/baseball/mlb', nhl: '/sport/hockey/nhl', hockey: '/sport/hockey', cricket: '/sport/cricket', volleyball: '/sport/volleyball', wnba: '/sport/basketball/wnba',
  ufc: '/sport/mma/ufc', rugby: '/sport/rugby', pga: '/sport/golf/pga-tour', boxing: '/sport/boxing', athletics: '/sport/athletics', badminton: '/sport/badminton',
  tabletennis: '/sport/table-tennis', nascar: '/sport/motor-racing/nascar', swimming: '/sport/swimming', motogp: '/sport/motor-racing/motogp', f1: '/sport/motor-racing/formula-1',
  nfl: '/sport/american-football/nfl', atp: '/sport/tennis/atp', wta: '/sport/tennis/wta', combat: '/sport/combat', indoor: '/sport/indoor', action: '/sport/outdoor',
};
export const keyHref = (k: string) => LEAGUE_PAGE[k] || KEY[k] || '/';

const n = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const ALIAS: Record<string, string> = { 'formula 1 motor racing': 'motor racing', 'football soccer': 'football', 'field hockey ice hockey': 'hockey', 'athletics track and field': 'athletics',
  'mixed martial arts mma': 'mma', 'equestrian horse riding': 'equestrian', 'snooker billiard': 'snooker', mma: 'mma', ufc: 'ufc', hockey: 'hockey', 'formula 1': 'formula 1' };

/* ad → branş */
function branchByName(name: string): Branch | undefined {
  const k = ALIAS[n(name)] || n(name);
  return (
    ALL_BRANCHES.find((b) => n(b.name) === k || n(b.short) === k || b.slug.replace(/-/g, ' ') === k) ||
    ALL_BRANCHES.find((b) => !b.group && (n(b.name).includes(k) || k.includes(n(b.short)) || k.includes(b.slug.replace(/-/g, ' '))))
  );
}
/* ad → sayfa (branş, alt kategori ya da lig) */
export function nameHref(name: string): string {
  const k = n(name);
  for (const b of BRANCHES) for (const c of b.comps || []) if (n(c.name) === k && k !== 'olympics' && k !== 'champions league') return compHref(b, c);
  if (k === 'champions league') return '/championsleague';
  const b = branchByName(name);
  return b ? branchHref(b) : '/';
}
/* ana sayfadaki branş bloğunun etiketi: önce o branşın alt kategorisi, sonra diğer branşlar */
export function chipHref(block: string, chip: string): string {
  const b = branchByName(block);
  const k = n(chip);
  const c = b?.comps?.find((x) => n(x.name) === k);
  if (b && c) return compHref(b, c);
  const asBranch = ALL_BRANCHES.find((x) => !x.group && (n(x.name) === k || n(x.short) === k));
  if (asBranch) return branchHref(asBranch);
  return nameHref(chip) !== '/' ? nameHref(chip) : b ? branchHref(b) : '/';
}

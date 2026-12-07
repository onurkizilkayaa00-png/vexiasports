// Sitedeki tüm bağlantılar tek yerde: lig sayfaları, branş sayfaları, menü anahtarları.
export const LEAGUE_PAGE: Record<string, string> = {
  pl: '/premier-league', la: '/laliga', sa: '/seria', bl: '/bundesliga', l1: '/ligue1', ucl: '/championsleague', nba: '/nba', sl: '/turkish-super-league',
};
const LEAGUE_NAME: Record<string, string> = {
  'premier league': '/premier-league', laliga: '/laliga', 'la liga': '/laliga', 'serie a': '/seria', bundesliga: '/bundesliga', 'ligue 1': '/ligue1',
  'champions league': '/championsleague', nba: '/nba', 'süper lig': '/turkish-super-league', 'super lig': '/turkish-super-league', 'turkish super league': '/turkish-super-league',
};
/* menü anahtarı (L[k]) → sayfa */
const KEY_BRANCH: Record<string, string> = {
  football: '/football', mls: '/football', el: 'basketball', euroleague: 'basketball', esports: 'esports', mlb: 'baseball', nhl: 'hockey', hockey: 'hockey', cricket: 'cricket',
  volleyball: 'volleyball', wnba: 'basketball', ufc: 'mma', rugby: 'rugby', pga: 'golf', boxing: 'boxing', athletics: 'athletics', badminton: 'badminton',
  tabletennis: 'table-tennis', nascar: 'motor-racing', swimming: 'swimming', motogp: 'motor-racing', f1: 'motor-racing', nfl: 'american-football',
  atp: 'tennis', wta: 'tennis', combat: 'mma', indoor: 'snooker', action: 'surfing',
};
const toHref = (v: string) => (v.startsWith('/') ? v : `/sport/${v}`);
export const keyHref = (k: string) => LEAGUE_PAGE[k] || (KEY_BRANCH[k] ? toHref(KEY_BRANCH[k]) : '/');

/* ad (alt bilgi, bölüm başlığı, etiket) → sayfa */
const WORDS: [RegExp, string][] = [
  [/football|soccer|mls|fifa|world cup$/i, '/football'],
  [/american football|nfl|college football|super bowl|cfl|ufl/i, 'american-football'],
  [/basket|wnba|euroleague|fiba|bsl/i, 'basketball'],
  [/baseball|mlb|world series|npb|kbo|minor league/i, 'baseball'],
  [/hockey|nhl|stanley|khl|iihf|fih/i, 'hockey'],
  [/cricket|ipl|test|odi|t20|big bash|hundred/i, 'cricket'],
  [/tennis$|^tennis|atp|wta|australian open|roland|wimbledon|us open/i, 'tennis'],
  [/table tennis|wtt|ittf/i, 'table-tennis'],
  [/boxing|kickboxing|muay/i, 'boxing'],
  [/formula|motor|motogp|nascar|indycar|grand prix/i, 'motor-racing'],
  [/volleyball|sultanlar|efeler|cev|nations league/i, 'volleyball'],
  [/rugby|six nations|premiership|top 14|super rugby/i, 'rugby'],
  [/golf|pga|lpga|dp world|liv|majors/i, 'golf'],
  [/athletics|marathon|diamond league|track/i, 'athletics'],
  [/badminton|bwf|all england|thomas cup|uber cup/i, 'badminton'],
  [/swim|aquatics/i, 'swimming'],
  [/gymnastics/i, 'gymnastics'],
  [/cycling|tour de france/i, 'cycling'],
  [/wrestling/i, 'wrestling'],
  [/mma|mixed martial|ufc|pfl|combat/i, 'mma'],
  [/ski|winter/i, 'skiing'],
  [/surf|outdoor/i, 'surfing'],
  [/handball/i, 'handball'],
  [/equestrian|horse/i, 'equestrian'],
  [/skate/i, 'skateboarding'],
  [/bowling/i, 'bowling'],
  [/judo/i, 'judo'],
  [/archery/i, 'archery'],
  [/weightlifting|strength/i, 'weightlifting'],
  [/snooker|billiard|indoor|precision/i, 'snooker'],
  [/esport/i, 'esports'],
];
export function nameHref(name: string): string {
  const n = name.trim().toLowerCase();
  if (LEAGUE_NAME[n]) return LEAGUE_NAME[n];
  // "Table Tennis" ve "American Football" gibi özel adlar önce
  for (const [re, v] of [WORDS[7], WORDS[1], ...WORDS]) if (re.test(n)) return toHref(v);
  return '/';
}

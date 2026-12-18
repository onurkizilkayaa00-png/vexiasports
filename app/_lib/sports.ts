import { fixLogos } from './logos';
import { fixCaps } from './text';
import { DAY, CAL } from './ttl';
// Branş sayfaları (/sport/<slug>) için veri: haberler (ESPN, BBC Sport, Google News), skorlar (ESPN) ve Shorts (YouTube).
// Hepsi ücretsiz ve anahtarsız kaynaklardır; sunucuda alınır ve önbelleğe konur. Bir kaynak çalışmazsa diğerleriyle devam edilir.

const SITE = 'https://site.api.espn.com/apis/site/v2/sports';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

/* Alt kategori (lig, turnuva veya konu). table: puan durumu / sıralama kaynağı */
export type TableSrc =
  | { k: 'std'; p: string } // ESPN puan durumu (takım sporları, F1, IndyCar, NASCAR)
  | { k: 'tennis'; p: 'atp' | 'wta' }
  | { k: 'golf'; p: string }
  | { k: 'ufc' }
  | { k: 'el'; p: 'E' | 'U' } // EuroLeague / EuroCup (resmî veri akışı)
  | { k: 'empty'; p: string; note: string } // sezon başlamadı: takımlar 0 puanla
  | { k: 'poll'; p: string }; // kolej sıralaması (AP / Playoff)
export type Comp = {
  slug: string; name: string; short?: string;
  espn?: string; // haber + skor yolu
  gn?: string; // Google News araması
  bbc?: string[];
  table?: TableSrc;
  href?: string; // kendi özel sayfası
  logo?: string;
  kw?: RegExp; // Shorts başlığında aranacak kelimeler
};
export type Branch = {
  slug: string;
  comps?: Comp[];
  group?: boolean; // ana sayfadaki toplu bloklar (ör. Indoor & Precision Sports)
  extraTables?: [string, string][]; // başka branştan sıralama (ör. boks sayfasında UFC): [branş, alt kategori]
  name: string;
  short: string; // menüde görünen kısa ad
  espn?: string[]; // ESPN yolu: haber + skor (ör. 'football/nfl')
  bbc?: string[]; // BBC Sport RSS bölümü
  gn?: string; // Google News araması (diğer kaynak yoksa / az ise)
  yt: string[]; // YouTube kanal kimlikleri (Shorts listesi)
  href?: string; // kendi özel sayfası varsa (ör. futbol)
  color: string;
};

/* YouTube kanal kimlikleri (Shorts listesi herkese açık akıştan okunur; anahtar gerekmez) */
const Y = {
  premierleague: 'UCG5qGWdu8nIRZqJ_GgDwQ-w', ESPNFC: 'UC6c1z7bA__85CIWZ_jpCK-Q', SkySportsFootball: 'UCZ7wY7MRDSygp63HIEfdQZA', LaLiga: 'UCTv-XvfzLX3i4IGWAm4sbmA',
  Bundesliga: 'UC6UL29enLNe4mqwTfAyeNuw', seriea: 'UCBJeMCIeLQos7wacox4hmLQ', Ligue1: 'UCQsH5XtIc9hONE1BQjucM0g', FIFA: 'UCpcTrCXblq78GZrTUTLWeBw', f433: 'UCcclZ7Nbh0U383eP0N-nV0g',
  UEFA: 'UCyGa1YEx9ST66rYrJTGIKOw', CBSSportsGolazo: 'UCET00YnetHT7tOpu12v8jxg', DAZNFootball: 'UCSZ21xyG8w_33KriMM69IxQ', TNTSportsFootball: 'UC4i_9WvfPRTuRWEaWyfKuFw', FOXSoccer: 'UCooTLkxcpnTNx6vfOovfBFA',
  NFL: 'UCDVYQ4Zhbm3S2dlz7P1GBDg', NFLNetwork: 'UC_1H9v258pXiyLDaW0R5exw', NFLonFOX: 'UCvQrivswRDGK0lZ_AcUHp8g', NFLFilms: 'UCY3NEq2LYrmdoGkevo9BH5A',
  NBA: 'UCWJ2lWNubArHWmf3FIHbfcQ', houseofhighlights: 'UCqQo7ewe87aYAe7ub5UqXMw', EuroLeague: 'UCGr3nR_XH9r6E5b09ZJAT9w', FIBA: 'UCtInrnU3QbWqFGsdKT1GZtg', WNBA: 'UCO9a_ryN_l7DIDS-VIt-zmw', BleacherReport: 'UC9-OpMMVoNP5o10_Iyq7Ndw',
  MLB: 'UCoLrcjPV5PbUrUyXq5mjc_A', MLBNetwork: 'UCnfdlSStduhKXE9Qp9-edsA', JomboyMedia: 'UCl9E4Zxa8CVr2LBLD0_TaNg',
  NHL: 'UCqFMzb-4AUf6WAIbl132QKA', NHLNetwork: 'UCRsrhXtzXmzYX_fiyNHHxbw', FIHockey: 'UCsRwclNMmdK1Kiy2O3eL6hg',
  ICC: 'UCt2JXOLNxqry7B_4rRZME3Q', cricketcomau: 'UCkBY0aHJP9BwjZLDYxAQrKg', SkySportsCricket: 'UCkd4takjjF1EGD1TKIK2QiA',
  ATPTour: 'UCY_5h5zaSwN7Or4kIJDYNXA', WTA: 'UCaBIVVpHjq6j3tSyxwTE-8Q', usopen: 'UCXbboag48Qlr78zzz6SkzkQ', rolandgarros: 'UCF3K1Jf8hjFW8qliei8fQ3A', Wimbledon: 'UCNa8NxMgSm7m4Ii9d4QGk1Q', tennischannel: 'UCDitdIjOjS9Myza9I21IqzQ',
  MatchroomBoxing: 'UC7LReVje9aPB4B6XAsXX8WQ', TopRank: 'UCbzRzJNHx7ZLlJML9BjZQVQ', DAZNBoxing: 'UCurvRE5fGcdUgCYWgh-BDsg', Queensberry: 'UCP3MOjimNiqqkhBcuXzO0RA', PBC: 'UCWXYAGB9SadlL6p5Bb66wWw', SkySportsBoxing: 'UC_JQGBtA7P0RwkRxd7xpJcA',
  Formula1: 'UCB_qr75-ydFVKSF9Dmo6izg', MotoGP: 'UC8pYaQzbBBXg9GIOHRvTmDQ', NASCAR: 'UCuN9hYw2RpoAW8rZ3VK3isA', INDYCAR: 'UCy1F61QvUUQXAXi2Voa_fUw', WRC: 'UC5G6kTnHXDz0WIBC2VGBOqg', FIAWEC: 'UCwU7U7PiarcJKLjDJTnANjw', SkySportsF1: 'UC3kxJQ9RfaS5CKeYbbFMi4Q',
  VolleyballWorld: 'UCNMg6XDhRZI2QzL4pWOvP_w', CEVolleyball: 'UC8XRC858pOERvclUDb_d7rg', WTTGlobal: 'UC9ckyA_A3MfXUa0ttxMoIZw', ITTFWorld: 'UC2ySPiV4DZp58qQ4KES2o1g',
  WorldRugby: 'UCE28rwYoaV7jvU6GVzdu_GQ', SixNations: 'UCL5bAcVfbxSAs-UM5f5ncWg', RugbyPass: 'UCbzpLjxymlYhxPgKJwrtJuw', NRL: 'UC33-OkQ6VCYk8xtml8Pk4-g',
  PGATOUR: 'UCKwGZZMrhNYKzucCtTPY2Nw', DPWorldTour: 'UCvZwbZt6YZQ4wj_7qyjPDZw', LPGA: 'UCWZbPo5_riXyCFDyaMl2yRA', LIVGolf: 'UCuC-Is0pVH9RudfZJw-LSmw', RickShielsPGA: 'UCFHZHhZaH7Rc_FOMIzUziJA', SkySportsGolf: 'UCa98aY7eenHS_YhehF-vuEQ',
  WorldAthletics: 'UCQk7fWv15ChjMJLCRVmtApw', DiamondLeague: 'UC6PZm2HZT3uOL1Z9F203K4g', Olympics: 'UCTl3QQTvqHFjurroKxexy2Q', BWF: 'UChh-akEbUM8_6ghGVnJd6cQ', WorldAquatics: 'UCZko_COpTM4_d2kPrxZfzFg', USAGymnastics: 'UCNCY2HGNRiXPqWejJDaWY8w',
  gcn: 'UCuTaETsuCOkJ0H_GAztWt0Q', WWE: 'UCJ5v_MCY6GNUBTO8-D3XoAg', AEW: 'UCFN4JkGP_bVhAdBsoV9xftA', UWW: 'UCi8PYovluicFUUD_YxJIcMA', FloWrestling: 'UC0OFPvrlWV-FiAVIYjBHkQg',
  UFC: 'UCvgfXK4nTYKudb0rFR6noLA', PFL: 'UCPrONRG9hO1f-OrxW-WH-xg', ONE: 'UCiormkBf3jm6mfb7k0yPbKA', Bellator: 'UCnkMTsKYqhHm6l6GQzg4szg',
  FISskijumping: 'UCYH4lDJKbTq2YTGQC76mkcQ', RedBullSnow: 'UCTtEhdlWz5erVK734-Gn0VQ', redbull: 'UCblfuW_4rakIf2h6aqANefA', WSL: 'UChuLeaTGRcfzo0UjL-2qSbQ', surfline: 'UC4i3-yfVazfuqwoz71T79Sw',
  GCT: 'UC_4CZiDJW1pdtSYT7QezsWg', braille: 'UC9PgszLOAWhQC6orYejcJlw', PBATour: 'UCy-taFzDCV-XcpTBa3pF68w', pbatv: 'UCuXTHFVxa6tPC_jmqwpyOUA', Judo: 'UCeYa3QaP2n7I8SpGSqD-kUQ',
  WorldArcheryTV: 'UCb467UvO4jRgKxWX1oqtkzA', WorldSnookerTour: 'UC5lTEvtwu6SR3LMSmU9VZ2Q', LoLesports: 'UCvqRdlKsE5Q8mf8YXbdIJLw', ValorantEsports: 'UCA1d3HFGFUmkKr2JIUA5Vlw',
  espn: 'UCiWLfSweyRNmLpgEHekhoAg', CBSSports: 'UCja8sZ2T4ylIqjggA1Zuukg', FoxSports: 'UCwNqHDsnBCKT-olwJwIFyfg', SkySportsNews: 'UCcw05gGzjLIs5dnxGkQHMvw', BBCSport: 'UCW6-BQWFA70Dyyc7ZpZ9Xlg',
};

/* sayfa bazında Shorts kanalları (ana sayfa, lig sayfaları, takım sayfaları) */
const FB = [Y.ESPNFC, Y.CBSSportsGolazo, Y.f433, Y.UEFA, Y.DAZNFootball, Y.TNTSportsFootball, Y.FOXSoccer];
export const PAGE_SHORTS: Record<string, { ch: string[]; kw?: RegExp }> = {
  // global: en çok izlenen spor kanalları, NBA ağırlıklı
  home: { ch: [Y.NBA, Y.houseofhighlights, 'UCgZgm6v8ENPzFTgzLjgipRQ' /* NBA TV */, 'UCelJn8OI283lFpgqRHoj7sg' /* NBA on Prime */, Y.espn, Y.BleacherReport, Y.ESPNFC, Y.premierleague, Y.NFL, Y.UFC, Y.Formula1, Y.ATPTour] },
  // Türkçe: en çok izlenen Türk spor kanalları
  home_tr: { ch: ['UCPe9vNjHF1kEExT5kHwc7aw' /* beIN SPORTS Türkiye */, 'UCpdSUUHlxMjO0c5824FGcsA' /* S Sport */, 'UCJElRTCNEmLemgirqvsW63Q' /* A Spor */, 'UCfYNqluOf8EbQkL44otydMw' /* TRT SPOR */, 'UCHjbBVD4yRI7vU-S9Pwpnkw' /* Kontraspor */, 'UC4zFh-UMghh8zzTiZMOYVRQ' /* NEO Spor */, 'UCmEgRY1A2263UXrQhjDuU0Q' /* Sports Digitale */, 'UCFr6uAPwrG040QAWDKY0nnA' /* HTalks */, 'UCvgwLFmnppZoPVBQJwPaNsA' /* Socrates Dergi */] },
  pl: { ch: [Y.premierleague, Y.SkySportsFootball, Y.SkySportsNews, ...FB], kw: /premier league|EPL|arsenal|chelsea|liverpool|man city|manchester|tottenham|spurs|newcastle|villa/i },
  la: { ch: [Y.LaLiga, ...FB, Y.FIFA], kw: /laliga|la liga|madrid|barcelona|barça|atl[eé]tico|sevilla|betis|villarreal|mbapp|yamal/i },
  sa: { ch: [Y.seriea, ...FB, Y.FIFA], kw: /serie a|inter|milan|juventus|napoli|roma|lazio|atalanta/i },
  bl: { ch: [Y.Bundesliga, ...FB, Y.FIFA], kw: /bundesliga|bayern|dortmund|leverkusen|leipzig|kane/i },
  l1: { ch: [Y.Ligue1, ...FB, Y.FIFA], kw: /ligue 1|psg|paris|marseille|monaco|lyon|lille/i },
  sl: { ch: [...FB, Y.FIFA, Y.SkySportsFootball], kw: /galatasaray|fenerbah|be[sş]ikta[sş]|trabzon|osimhen|s[uü]per lig|turkish|turkey|t[uü]rkiye/i },
  po: { ch: [...FB, Y.FIFA], kw: /benfica|porto|sporting|portugal/i },
  ne: { ch: [...FB, Y.FIFA], kw: /ajax|psv|feyenoord|eredivisie|netherlands/i },
  uel: { ch: [Y.UEFA, Y.CBSSportsGolazo, Y.TNTSportsFootball, Y.ESPNFC, Y.f433, ...FB], kw: /europa league|UEL/i },
  uecl: { ch: [Y.UEFA, Y.CBSSportsGolazo, Y.ESPNFC, Y.f433, ...FB], kw: /conference league|UECL/i },
  ucl: { ch: [Y.UEFA, Y.CBSSportsGolazo, Y.TNTSportsFootball, Y.ESPNFC, Y.f433, Y.premierleague, Y.LaLiga, Y.Bundesliga, Y.seriea, Y.Ligue1], kw: /champions league|UCL/i },
  nba: { ch: [Y.NBA, Y.houseofhighlights, Y.BleacherReport, Y.espn, Y.CBSSports, Y.FoxSports], kw: /NBA/i },
};
export const pageShorts = (k: string, extraKw?: RegExp) => {
  const p = PAGE_SHORTS[k] || PAGE_SHORTS.home;
  return shortsFor(p.ch, 50, extraKw || p.kw);
};

export const BRANCHES: Branch[] = [
  { slug: 'football', name: 'Football', short: 'Football', href: '/football', espn: ['soccer/eng.1', 'soccer/esp.1', 'soccer/ita.1', 'soccer/ger.1', 'soccer/uefa.champions', 'soccer/fra.1'], bbc: ['football'], yt: [Y.premierleague, Y.ESPNFC, Y.UEFA, Y.LaLiga, Y.Bundesliga, Y.seriea, Y.Ligue1, Y.FIFA, Y.f433, Y.CBSSportsGolazo], color: '#0f7a3a' },
  { slug: 'american-football', name: 'American Football', short: 'NFL', espn: ['football/nfl', 'football/college-football'], bbc: ['american-football'], yt: [Y.NFL, Y.NFLNetwork, Y.NFLonFOX, Y.NFLFilms, Y.CBSSports, Y.FoxSports, Y.espn, Y.BleacherReport], color: '#013369' },
  { slug: 'basketball', name: 'Basketball', short: 'Basketball', espn: ['basketball/nba', 'basketball/wnba', 'basketball/mens-college-basketball'], bbc: ['basketball'], yt: [Y.NBA, Y.houseofhighlights, Y.EuroLeague, Y.FIBA, Y.WNBA, Y.BleacherReport, Y.espn], color: '#c9082a' },
  { slug: 'baseball', name: 'Baseball', short: 'MLB', espn: ['baseball/mlb'], yt: [Y.MLB, Y.MLBNetwork, Y.JomboyMedia, Y.espn, Y.FoxSports], color: '#041e42' },
  { slug: 'hockey', name: 'Ice & Field Hockey', short: 'Hockey', espn: ['hockey/nhl'], gn: 'field hockey FIH', yt: [Y.NHL, Y.NHLNetwork, Y.FIHockey, Y.espn], color: '#111827' },
  { slug: 'cricket', name: 'Cricket', short: 'Cricket', espn: ['cricket/8048'], bbc: ['cricket'], gn: 'cricket ICC', yt: [Y.ICC, Y.cricketcomau, Y.SkySportsCricket], color: '#1b5e20' },
  { slug: 'tennis', name: 'Tennis', short: 'Tennis', espn: ['tennis/atp', 'tennis/wta'], bbc: ['tennis'], yt: [Y.ATPTour, Y.WTA, Y.usopen, Y.rolandgarros, Y.Wimbledon, Y.tennischannel], color: '#4d7c0f' },
  { slug: 'boxing', name: 'Boxing', short: 'Boxing', extraTables: [['mma', 'ufc']], bbc: ['boxing'], yt: [Y.MatchroomBoxing, Y.TopRank, Y.DAZNBoxing, Y.Queensberry, Y.PBC, Y.SkySportsBoxing], color: '#7f1d1d' },
  { slug: 'motor-racing', name: 'Formula 1 & Motor Racing', short: 'Motorsport', espn: ['racing/f1', 'racing/irl'], bbc: ['formula1', 'motorsport'], yt: [Y.Formula1, Y.SkySportsF1, Y.MotoGP, Y.NASCAR, Y.INDYCAR, Y.WRC, Y.FIAWEC], color: '#e10600' },
  { slug: 'volleyball', name: 'Volleyball', short: 'Volleyball', gn: 'volleyball FIVB OR CEV OR VNL', yt: [Y.VolleyballWorld, Y.CEVolleyball, Y.Olympics], color: '#0369a1' },
  { slug: 'table-tennis', name: 'Table Tennis', short: 'Table Tennis', gn: '"table tennis" WTT OR ITTF', yt: [Y.WTTGlobal, Y.ITTFWorld, Y.Olympics], color: '#b91c1c' },
  { slug: 'rugby', name: 'Rugby', short: 'Rugby', espn: ['rugby-league/3'], bbc: ['rugby-union', 'rugby-league'], yt: [Y.WorldRugby, Y.SixNations, Y.RugbyPass, Y.NRL], color: '#14532d' },
  { slug: 'golf', name: 'Golf', short: 'Golf', espn: ['golf/pga', 'golf/lpga', 'golf/eur'], bbc: ['golf'], yt: [Y.PGATOUR, Y.DPWorldTour, Y.LPGA, Y.LIVGolf, Y.RickShielsPGA, Y.SkySportsGolf], color: '#166534' },
  { slug: 'athletics', name: 'Athletics', short: 'Athletics', bbc: ['athletics'], yt: [Y.WorldAthletics, Y.DiamondLeague, Y.Olympics], color: '#9a3412' },
  { slug: 'badminton', name: 'Badminton', short: 'Badminton', gn: 'badminton BWF', yt: [Y.BWF, Y.Olympics], color: '#0e7490' },
  { slug: 'swimming', name: 'Swimming', short: 'Swimming', bbc: ['swimming'], gn: 'swimming World Aquatics', yt: [Y.WorldAquatics, Y.Olympics], color: '#0284c7' },
  { slug: 'gymnastics', name: 'Gymnastics', short: 'Gymnastics', gn: 'gymnastics world championships OR FIG', yt: [Y.USAGymnastics, Y.Olympics], color: '#7e22ce' },
  { slug: 'cycling', name: 'Cycling', short: 'Cycling', bbc: ['cycling'], yt: [Y.gcn, Y.redbull], color: '#ca8a04' },
  { slug: 'wrestling', name: 'Wrestling', short: 'Wrestling', gn: 'wrestling WWE OR UWW', yt: [Y.WWE, Y.AEW, Y.UWW, Y.FloWrestling], color: '#1f2937' },
  { slug: 'mma', name: 'Mixed Martial Arts', short: 'UFC & MMA', espn: ['mma/ufc'], bbc: ['mixed-martial-arts'], yt: [Y.UFC, Y.PFL, Y.ONE, Y.Bellator, Y.espn], color: '#d20a0a' },
  { slug: 'skiing', name: 'Skiing & Winter Sports', short: 'Skiing', bbc: ['winter-sports'], yt: [Y.FISskijumping, Y.RedBullSnow, Y.Olympics], color: '#1d4ed8' },
  { slug: 'surfing', name: 'Surfing', short: 'Surfing', gn: 'surfing WSL', yt: [Y.WSL, Y.surfline, Y.redbull], color: '#0891b2' },
  { slug: 'handball', name: 'Handball', short: 'Handball', gn: 'handball EHF OR IHF', yt: [Y.Olympics], color: '#c2410c' },
  { slug: 'equestrian', name: 'Equestrian', short: 'Equestrian', gn: 'equestrian "show jumping" OR dressage OR eventing', yt: [Y.GCT, Y.Olympics], color: '#78350f' },
  { slug: 'skateboarding', name: 'Skateboarding', short: 'Skateboarding', gn: 'skateboarding', yt: [Y.braille, Y.redbull, Y.Olympics], color: '#374151' },
  { slug: 'bowling', name: 'Bowling', short: 'Bowling', gn: 'bowling PBA', yt: [Y.PBATour, Y.pbatv], color: '#4338ca' },
  { slug: 'judo', name: 'Judo', short: 'Judo', gn: 'judo IJF', yt: [Y.Judo, Y.Olympics], color: '#1e3a8a' },
  { slug: 'archery', name: 'Archery', short: 'Archery', gn: 'archery "World Archery"', yt: [Y.WorldArcheryTV, Y.Olympics], color: '#a16207' },
  { slug: 'weightlifting', name: 'Weightlifting', short: 'Weightlifting', gn: 'weightlifting IWF', yt: [Y.Olympics], color: '#57534e' },
  { slug: 'snooker', name: 'Snooker & Billiards', short: 'Snooker', bbc: ['snooker'], yt: [Y.WorldSnookerTour, Y.BBCSport], color: '#065f46' },
  { slug: 'esports', name: 'Esports', short: 'Esports', gn: 'esports', yt: [Y.LoLesports, Y.ValorantEsports], color: '#6d28d9' },
];

/* ---------- alt kategoriler (ligler, turnuvalar, konular) ---------- */
const g = (slug: string, name: string, gn: string, extra: Partial<Comp> = {}): Comp => ({ slug, name, gn, ...extra });
const COMPS: Record<string, Comp[]> = {
  football: [
    { slug: 'premier-league', name: 'Premier League', espn: 'soccer/eng.1', table: { k: 'std', p: 'soccer/eng.1' }, href: '/premier-league', kw: /premier league|EPL/i },
    { slug: 'laliga', name: 'LaLiga', espn: 'soccer/esp.1', table: { k: 'std', p: 'soccer/esp.1' }, href: '/laliga', kw: /laliga|la liga/i },
    { slug: 'serie-a', name: 'Serie A', espn: 'soccer/ita.1', table: { k: 'std', p: 'soccer/ita.1' }, href: '/seria', kw: /serie a/i },
    { slug: 'bundesliga', name: 'Bundesliga', espn: 'soccer/ger.1', table: { k: 'std', p: 'soccer/ger.1' }, href: '/bundesliga', kw: /bundesliga/i },
    { slug: 'ligue-1', name: 'Ligue 1', espn: 'soccer/fra.1', table: { k: 'std', p: 'soccer/fra.1' }, href: '/ligue1', kw: /ligue 1/i },
    { slug: 'super-lig', name: 'Süper Lig', espn: 'soccer/tur.1', table: { k: 'std', p: 'soccer/tur.1' }, href: '/turkish-super-league', kw: /süper lig|super lig|galatasaray|fenerbah|besiktas|beşiktaş/i },
    { slug: 'primeira-liga', name: 'Primeira Liga', espn: 'soccer/por.1', table: { k: 'std', p: 'soccer/por.1' }, href: '/primeira-liga', gn: 'Primeira Liga Benfica OR Porto OR Sporting', kw: /benfica|porto|sporting|primeira/i },
    { slug: 'eredivisie', name: 'Eredivisie', espn: 'soccer/ned.1', table: { k: 'std', p: 'soccer/ned.1' }, href: '/eredivisie', gn: 'Eredivisie Ajax OR PSV OR Feyenoord', kw: /ajax|psv|feyenoord|eredivisie/i },
    { slug: 'champions-league', name: 'Champions League', espn: 'soccer/uefa.champions', table: { k: 'std', p: 'soccer/uefa.champions' }, href: '/championsleague', kw: /champions league|UCL/i },
    { slug: 'europa-league', name: 'Europa League', espn: 'soccer/uefa.europa', table: { k: 'std', p: 'soccer/uefa.europa' }, href: '/europa-league', kw: /europa league|UEL/i },
    { slug: 'conference-league', name: 'Conference League', espn: 'soccer/uefa.europa.conf', table: { k: 'std', p: 'soccer/uefa.europa.conf' }, href: '/conference-league', kw: /conference league|UECL/i },
    { slug: 'mls', name: 'MLS', espn: 'soccer/usa.1', table: { k: 'std', p: 'soccer/usa.1' }, kw: /MLS|messi|inter miami/i },
    { slug: 'world-cup', name: 'World Cup', espn: 'soccer/fifa.world', gn: 'FIFA World Cup 2030 OR qualifiers', kw: /world cup/i },
  ],
  'american-football': [
    { slug: 'nfl', name: 'NFL', espn: 'football/nfl', table: { k: 'std', p: 'football/nfl' }, kw: /NFL/i },
    { slug: 'college-football', name: 'College Football', espn: 'football/college-football', table: { k: 'poll', p: 'football/college-football' }, kw: /college|CFB|NCAA/i },
    g('super-bowl', 'Super Bowl', '"Super Bowl"', { kw: /super bowl/i }),
    g('cfl', 'CFL', 'CFL Canadian Football League'),
    g('ufl', 'UFL', 'UFL football league'),
  ],
  basketball: [
    { slug: 'nba', name: 'NBA', espn: 'basketball/nba', table: { k: 'std', p: 'basketball/nba' }, href: '/nba', kw: /NBA/i },
    { slug: 'wnba', name: 'WNBA', espn: 'basketball/wnba', table: { k: 'std', p: 'basketball/wnba' }, kw: /WNBA/i },
    g('euroleague', 'EuroLeague', 'EuroLeague basketball', { kw: /euroleague/i, table: { k: 'el', p: 'E' } }),
    g('eurocup', 'EuroCup', 'EuroCup basketball', { kw: /eurocup/i, table: { k: 'el', p: 'U' } }),
    g('fiba', 'FIBA', 'FIBA basketball', { kw: /FIBA/i }),
    g('bsl', 'BSL', 'Turkish Basketball Super League Fenerbahce OR Anadolu Efes OR Galatasaray basketball', { kw: /efes|fenerbah/i }),
    { slug: 'ncaa', name: 'NCAA', espn: 'basketball/mens-college-basketball', table: { k: 'poll', p: 'basketball/mens-college-basketball' }, kw: /college|NCAA|march madness/i },
  ],
  baseball: [
    { slug: 'mlb', name: 'MLB', espn: 'baseball/mlb', table: { k: 'std', p: 'baseball/mlb' }, kw: /MLB/i },
    g('world-series', 'World Series', '"World Series" MLB', { kw: /world series/i }),
    g('npb', 'NPB', 'NPB Nippon Professional Baseball'),
    g('kbo', 'KBO', 'KBO League baseball'),
    g('minor-league', 'Minor League', '"Minor League Baseball" OR MiLB'),
  ],
  hockey: [
    { slug: 'nhl', name: 'NHL', espn: 'hockey/nhl', table: { k: 'std', p: 'hockey/nhl' }, kw: /NHL/i },
    g('stanley-cup', 'Stanley Cup', '"Stanley Cup"', { kw: /stanley cup/i }),
    g('khl', 'KHL', 'KHL hockey'),
    g('iihf', 'IIHF', 'IIHF ice hockey'),
    g('fih-pro-league', 'FIH Pro League', '"FIH Pro League"'),
    g('field-hockey', 'Field Hockey', '"field hockey"'),
  ],
  cricket: [
    g('ipl', 'IPL', 'IPL cricket', { kw: /IPL/i, espn: 'cricket/8048', table: { k: 'empty', p: 'cricket/8048', note: 'Season starts in March' } }),
    g('test-cricket', 'Test Cricket', '"Test match" cricket', { kw: /test/i }),
    g('odi', 'ODI', 'ODI cricket', { kw: /ODI/i }),
    g('t20-world-cup', 'T20 World Cup', '"T20 World Cup"', { kw: /T20/i }),
    g('big-bash', 'Big Bash', '"Big Bash" BBL', { kw: /big bash|BBL/i }),
    g('the-hundred', 'The Hundred', '"The Hundred" cricket', { kw: /hundred/i }),
  ],
  tennis: [
    { slug: 'atp', name: 'ATP', espn: 'tennis/atp', table: { k: 'tennis', p: 'atp' }, kw: /ATP/i },
    { slug: 'wta', name: 'WTA', espn: 'tennis/wta', table: { k: 'tennis', p: 'wta' }, kw: /WTA/i },
    g('australian-open', 'Australian Open', '"Australian Open" tennis', { kw: /australian open|AO/i }),
    g('roland-garros', 'Roland Garros', '"Roland Garros" OR "French Open" tennis', { kw: /roland|french open/i }),
    g('wimbledon', 'Wimbledon', 'Wimbledon tennis', { kw: /wimbledon/i }),
    g('us-open', 'US Open', '"US Open" tennis', { kw: /us open/i }),
  ],
  boxing: [
    g('world-titles', 'World Titles', 'boxing "world title"'),
    g('heavyweight', 'Heavyweight', 'heavyweight boxing', { kw: /heavyweight/i }),
    g('kickboxing', 'Kickboxing', 'kickboxing GLORY OR ONE'),
    g('muay-thai', 'Muay Thai', '"Muay Thai"'),
  ],
  'motor-racing': [
    { slug: 'formula-1', name: 'Formula 1', espn: 'racing/f1', table: { k: 'std', p: 'racing/f1' }, bbc: ['formula1'], kw: /F1|formula 1|grand prix/i },
    g('formula-2', 'Formula 2', '"Formula 2" F2 FIA'),
    g('formula-e', 'Formula E', '"Formula E"', { kw: /formula e/i }),
    g('motogp', 'MotoGP', 'MotoGP', { kw: /motogp/i }),
    { slug: 'nascar', name: 'NASCAR', gn: 'NASCAR Cup Series', table: { k: 'std', p: 'racing/nascar-premier' }, kw: /NASCAR/i },
    { slug: 'indycar', name: 'IndyCar', espn: 'racing/irl', table: { k: 'std', p: 'racing/irl' }, kw: /indycar|indy 500/i },
  ],
  volleyball: [
    g('nations-league', 'Nations League', '"Volleyball Nations League" OR VNL'),
    g('sultanlar-ligi', 'Sultanlar Ligi', '"Sultanlar Ligi" OR "Turkish women\'s volleyball league"'),
    g('efeler-ligi', 'Efeler Ligi', '"Efeler Ligi" OR "Turkish men\'s volleyball league"'),
    g('cev-champions-league', 'CEV Champions League', '"CEV Champions League" volleyball'),
    g('world-championship', 'World Championship', '"Volleyball World Championship"'),
  ],
  'table-tennis': [
    g('wtt', 'WTT', 'WTT table tennis', { kw: /WTT/i }),
    g('ittf-world-cup', 'ITTF World Cup', '"ITTF" table tennis World Cup'),
    g('olympics', 'Olympics', 'Olympic table tennis'),
    g('champions-league', 'Champions League', 'table tennis "Champions League"'),
  ],
  rugby: [
    { slug: 'six-nations', name: 'Six Nations', gn: '"Six Nations" rugby', table: { k: 'std', p: 'rugby/180659' }, kw: /six nations/i },
    g('rugby-championship', 'Rugby Championship', '"Rugby Championship" All Blacks OR Springboks OR Wallabies OR Pumas'),
    { slug: 'premiership', name: 'Premiership', gn: '"Premiership Rugby"', table: { k: 'std', p: 'rugby/267979' } },
    g('top-14', 'Top 14', '"Top 14" rugby'),
    { slug: 'urc', name: 'URC', gn: '"United Rugby Championship"', table: { k: 'std', p: 'rugby/270557' } },
    { slug: 'super-rugby', name: 'Super Rugby', gn: '"Super Rugby"', table: { k: 'std', p: 'rugby/242041' } },
    { slug: 'nrl', name: 'NRL', espn: 'rugby-league/3', table: { k: 'std', p: 'rugby-league/3' }, kw: /NRL/i },
    g('rugby-world-cup', 'Rugby World Cup', '"Rugby World Cup" 2027'),
  ],
  golf: [
    { slug: 'pga-tour', name: 'PGA Tour', espn: 'golf/pga', table: { k: 'golf', p: 'golf/pga' }, kw: /PGA/i },
    { slug: 'lpga', name: 'LPGA', espn: 'golf/lpga', table: { k: 'golf', p: 'golf/lpga' }, kw: /LPGA/i },
    { slug: 'dp-world-tour', name: 'DP World Tour', espn: 'golf/eur', table: { k: 'golf', p: 'golf/eur' }, kw: /DP World/i },
    g('liv-golf', 'LIV Golf', '"LIV Golf"', { kw: /LIV/i }),
    g('majors', 'Majors', 'golf Masters OR "US Open" OR "The Open" OR "PGA Championship" major'),
  ],
  athletics: [
    g('diamond-league', 'Diamond League', '"Diamond League" athletics', { kw: /diamond league/i }),
    g('marathon', 'Marathon', 'marathon race elite', { kw: /marathon/i }),
    g('world-athletics', 'World Athletics', '"World Athletics"'),
    g('olympics', 'Olympics', 'Olympic athletics track'),
    g('indoor', 'Indoor', 'indoor athletics championships'),
  ],
  badminton: [
    g('bwf-world-tour', 'BWF World Tour', '"BWF World Tour"'),
    g('all-england', 'All England', '"All England" badminton'),
    g('thomas-cup', 'Thomas Cup', '"Thomas Cup" badminton'),
    g('uber-cup', 'Uber Cup', '"Uber Cup" badminton'),
    g('olympics', 'Olympics', 'Olympic badminton'),
  ],
  swimming: [
    g('world-aquatics', 'World Aquatics', '"World Aquatics" swimming'),
    g('olympics', 'Olympics', 'Olympic swimming'),
    g('european-aquatics', 'European Aquatics', '"European Aquatics" swimming'),
    g('world-cup-series', 'World Cup Series', 'swimming "World Cup"'),
  ],
  cycling: [g('tour-de-france', 'Tour de France', '"Tour de France"', { kw: /tour de france/i }), g('giro-d-italia', "Giro d'Italia", '"Giro d\'Italia"'), g('vuelta', 'Vuelta', '"Vuelta a España"')],
  snooker: [g('world-championship', 'World Championship', 'snooker "World Championship" Crucible'), g('billiards', 'Billiards', 'pool billiards "Mosconi Cup" OR "World Pool"')],
  mma: [
    { slug: 'ufc', name: 'UFC', espn: 'mma/ufc', table: { k: 'ufc' }, kw: /UFC/i },
    g('pfl', 'PFL', 'PFL MMA', { kw: /PFL/i }),
    g('one-championship', 'ONE Championship', '"ONE Championship"', { kw: /ONE/ }),
  ],
  wrestling: [g('wwe', 'WWE', 'WWE', { kw: /WWE|raw|smackdown/i }), g('aew', 'AEW', 'AEW wrestling', { kw: /AEW/i }), g('olympic-wrestling', 'Olympic Wrestling', 'UWW wrestling freestyle OR greco-roman')],
  skiing: [g('alpine', 'Alpine Skiing', '"alpine skiing" World Cup'), g('ski-jumping', 'Ski Jumping', '"ski jumping"'), g('snowboard', 'Snowboard', 'snowboard World Cup')],
};

/* ana sayfadaki toplu bloklar: üyeleri ayrı branş sayfaları */
const member = (slug: string): Comp => {
  const b = BRANCHES.find((x) => x.slug === slug)!;
  return { slug, name: b.name, href: `/sport/${slug}` };
};
const GROUPS: Branch[] = [
  { slug: 'indoor', name: 'Indoor & Precision Sports', short: 'Indoor', group: true, gn: 'gymnastics OR handball OR archery OR bowling OR snooker', bbc: ['snooker'], yt: [Y.WorldSnookerTour, Y.Judo, Y.WorldArcheryTV, Y.PBATour, Y.USAGymnastics, Y.Olympics], color: '#4338ca',
    comps: ['gymnastics', 'handball', 'archery', 'bowling', 'snooker'].map(member) },
  { slug: 'outdoor', name: 'Outdoor & Action Sports', short: 'Outdoor', group: true, gn: 'surfing OR skateboarding OR equestrian OR "alpine skiing"', bbc: ['cycling', 'winter-sports'], yt: [Y.gcn, Y.WSL, Y.redbull, Y.RedBullSnow, Y.GCT, Y.braille, Y.FISskijumping], color: '#0f766e',
    comps: ['cycling', 'skiing', 'surfing', 'equestrian', 'skateboarding'].map(member) },
  { slug: 'combat', name: 'Combat & Strength Sports', short: 'Combat', group: true, extraTables: [['mma', 'ufc']], espn: ['mma/ufc'], bbc: ['boxing', 'mixed-martial-arts'], yt: [Y.UFC, Y.WWE, Y.ONE, Y.PFL, Y.MatchroomBoxing, Y.Judo, Y.FloWrestling], color: '#7f1d1d',
    comps: ['wrestling', 'mma', 'boxing', 'judo', 'weightlifting'].map(member) },
];
for (const b of BRANCHES) b.comps = COMPS[b.slug] || [];
export const ALL_BRANCHES: Branch[] = [...BRANCHES, ...GROUPS];
export const compOf = (b: Branch, slug: string) => b.comps?.find((c) => c.slug === slug);
export const compHref = (b: Branch, c: Comp) => c.href || `/sport/${b.slug}/${c.slug}`;
export const branchHref = (b: Branch) => b.href || `/sport/${b.slug}`;
export const branchBySlug = (slug: string) => ALL_BRANCHES.find((b) => b.slug === slug);

/* Eski menü anahtarları ve alt bilgi adları → branş adresi */
export const MENU_TO_BRANCH: Record<string, string> = {
  esports: 'esports', mlb: 'baseball', nhl: 'hockey', cricket: 'cricket', volleyball: 'volleyball', wnba: 'basketball', ufc: 'mma', rugby: 'rugby',
  pga: 'golf', boxing: 'boxing', athletics: 'athletics', badminton: 'badminton', tabletennis: 'table-tennis', nascar: 'motor-racing', swimming: 'swimming',
  motogp: 'motor-racing', f1: 'motor-racing', nfl: 'american-football', atp: 'tennis', wta: 'tennis', euroleague: 'basketball', tennis: 'tennis', golf: 'golf',
};

/* ---------- haberler ---------- */
export type Story = { title: string; desc: string; url: string; img?: string; date?: string; source: string };

async function getText(url: string, revalidate: number): Promise<string | null> {
  try {
    const r = await fetch(url, { next: { revalidate }, headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9' } });
    return r.ok ? await r.text() : null;
  } catch {
    return null;
  }
}
async function getJson(url: string, revalidate: number): Promise<any | null> {
  const t = await getText(url, revalidate);
  try {
    return t ? JSON.parse(fixLogos(t)) : null;
  } catch {
    return null;
  }
}
const ent = (s: string) =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).trim();
const tag = (x: string, t: string) => ent(x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))?.[1] || '');

async function espnNews(path: string): Promise<Story[]> {
  const d = await getJson(`${SITE}/${path}/news?limit=20`, 1800);
  return (d?.articles || [])
    .map((a: any) => ({
      title: fixCaps(a.headline || ''), desc: a.description || '', url: a.links?.web?.href || '',
      img: a.images?.find((i: any) => i.width >= 500)?.url || a.images?.[0]?.url, date: a.published, source: 'ESPN',
    }))
    .filter((s: Story) => s.title && s.url);
}
async function bbcNews(section: string): Promise<Story[]> {
  const x = await getText(`https://feeds.bbci.co.uk/sport/${section}/rss.xml`, 1800);
  if (!x) return [];
  return (x.match(/<item>[\s\S]*?<\/item>/g) || []).map((it) => ({
    title: fixCaps(tag(it, 'title')), desc: tag(it, 'description'), url: tag(it, 'link'),
    img: it.match(/media:thumbnail[^>]*url="([^"]+)"/)?.[1]?.replace(/\/standard\/\d+\//, '/standard/976/'),
    date: tag(it, 'pubDate'), source: 'BBC Sport',
  })).filter((s) => s.title && s.url);
}
async function googleNews(q: string): Promise<Story[]> {
  const x = await getText(`https://news.google.com/rss/search?q=${encodeURIComponent(q + ' when:7d')}&hl=en-US&gl=US&ceid=US:en`, 1800);
  if (!x) return [];
  return (x.match(/<item>[\s\S]*?<\/item>/g) || []).map((it) => {
    const src = tag(it, 'source');
    const t = tag(it, 'title');
    return { title: fixCaps(src && t.endsWith(` - ${src}`) ? t.slice(0, -(src.length + 3)) : t), desc: '', url: tag(it, 'link'), date: tag(it, 'pubDate'), source: src || 'News' };
  }).filter((s) => s.title && s.url);
}

async function bingNews(q: string): Promise<Story[]> {
  const x = await getText(`https://www.bing.com/news/search?q=${encodeURIComponent(q.replace(/"/g, ''))}&format=rss`, 1800);
  if (!x) return [];
  return (x.match(/<item>[\s\S]*?<\/item>/g) || []).map((it) => {
    const link = tag(it, 'link');
    const real = decodeURIComponent(link.match(/[?&]url=([^&]+)/)?.[1] || '') || link;
    const img = it.match(/<News:Image>([^<]+)/)?.[1];
    return { title: fixCaps(tag(it, 'title')), desc: tag(it, 'description'), url: real, img: img ? ent(img).replace(/^http:/, 'https:') + '&w=800&h=450&c=14' : undefined, date: tag(it, 'pubDate'), source: tag(it, 'News:Source') || 'News' };
  }).filter((s) => s.title && s.url);
}
/* Google News sonuç vermezse Bing News */
async function webNews(q: string): Promise<Story[]> {
  const g = await googleNews(q);
  return g.length >= 6 ? g : [...g, ...(await bingNews(q))];
}
/* az haber gelirse genel web haberleriyle tamamlanır (alt bloklar ve boşluklar dolsun) */
async function enough(list: Promise<Story[]>, q: string): Promise<Story[]> {
  const l = await list;
  if (l.length >= 40) return l;
  const more = await webNews(q);
  const seen = new Set(l.map((x) => x.title.toLowerCase().slice(0, 50)));
  return [...l, ...more.filter((x) => !seen.has(x.title.toLowerCase().slice(0, 50)))].slice(0, 50);
}
export async function compNews(b: Branch, c: Comp): Promise<Story[]> {
  return enough(compNewsRaw(b, c), `${c.name} ${b.name}`);
}
export async function branchNews(b: Branch): Promise<Story[]> {
  return enough(branchNewsRaw(b), `${b.name} news`);
}
async function compNewsRaw(b: Branch, c: Comp): Promise<Story[]> {
  return mixNews([
    ...(c.espn ? [espnNews(c.espn)] : []),
    ...(c.bbc || []).map(bbcNews),
    webNews(c.gn || `"${c.name}" ${b.name}`),
  ]);
}
async function branchNewsRaw(b: Branch): Promise<Story[]> {
  return mixNews([
    ...(b.espn || []).map(espnNews),
    ...(b.bbc || []).map(bbcNews),
    ...(b.gn ? [webNews(b.gn)] : []),
  ]);
}
async function mixNews(srcs: Promise<Story[]>[]): Promise<Story[]> {
  const lists = await Promise.all(srcs);
  // Kaynakları sırayla karıştır, aynı başlıkları ele, en yeniden eskiye
  const seen = new Set<string>();
  const out: Story[] = [];
  const max = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < max; i++)
    for (const l of lists) {
      const s = l[i];
      if (!s) continue;
      const k = s.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 60);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(s);
    }
  const t = (s: Story) => (s.date ? Date.parse(s.date) || 0 : 0);
  return out.sort((a, b) => t(b) - t(a)).slice(0, 50);
}

/* ---------- skorlar (ESPN'in takım sporları) ---------- */
export type ScoreItem = {
  id: string; lg: string; state: 'pre' | 'in' | 'post'; detail: string; date: string; name?: string; tv?: string;
  teams?: { name: string; abbr: string; logo?: string; score?: string; win?: boolean }[];
};
export async function scoresFor(paths: string[], max = 24, date?: string, rev = CAL): Promise<ScoreItem[]> {
  const lists = await Promise.all(
    paths.map(async (p): Promise<ScoreItem[]> => {
      const d = await getJson(`${SITE}/${p}/scoreboard${date ? `?dates=${date}` : ''}`, rev);
      const lg = d?.leagues?.[0]?.abbreviation || p.split('/')[1].toUpperCase();
      return (d?.events || []).map((e: any): ScoreItem => {
        const c = e.competitions?.[0] || {};
        const st = e.status?.type || c.status?.type || {};
        const two = (c.competitors || []).length === 2 && (c.competitors[0]?.team || c.competitors[0]?.athlete);
        return {
          id: String(e.id), lg, date: e.date, state: st.state === 'in' ? 'in' : st.state === 'post' ? 'post' : 'pre', detail: st.shortDetail || st.detail || '',
          name: two ? undefined : e.name || e.shortName,
          tv: (c.broadcasts || []).flatMap((b: any) => b.names || [])[0] || (c.geoBroadcasts || []).map((b: any) => b.media?.shortName).filter(Boolean)[0] || (p === 'soccer/tur.1' ? 'beIN SPORTS' : undefined),
          teams: two
            ? [...c.competitors].sort((x: any) => (x.homeAway === 'home' ? -1 : 1)).map((x: any) => ({
                name: x.team?.shortDisplayName || x.team?.displayName || x.athlete?.displayName || '',
                abbr: x.team?.abbreviation || '',
                logo: x.team?.logo || x.team?.logos?.[0]?.href || x.athlete?.flag?.href,
                score: st.state === 'pre' ? undefined : String(typeof x.score === 'object' ? x.score?.displayValue ?? '' : x.score ?? ''),
                win: x.winner === true,
              }))
            : undefined,
        };
      });
    })
  );
  const order = { in: 0, pre: 1, post: 2 } as const;
  // ertelenen / iptal edilen maçlar gösterilmez (ESPN bunları "bitti" gibi verebiliyor)
  return lists.flat().filter((g) => !/postpon|cancel|abandon|suspend|ertelen|iptal/i.test(g.detail || '')).sort((a, b) => order[a.state] - order[b.state] || a.date.localeCompare(b.date)).slice(0, max);
}
/* "Bugünün maçları" için: Türkiye tarihine göre dün, bugün ve yarının ESPN günleri birlikte çekilir; hangi maçın
   ziyaretçinin "bugün"üne düştüğünü MatchBox ziyaretçinin saat dilimine göre ayıklar (ESPN gün sınırı ABD saatine göre). */
/* Maç takvimi (dün → 8 gün sonrası). Sonuç, çalışan sunucuda 1 saat hafızada tutulur: sezon dışı ligler (boş dönenler) her sayfa açılışında 3 kez ESPN'e gitmesin. */
const todayMemo = new Map<string, { t: number; v: Promise<ScoreItem[]> }>();
export async function todayScoresFor(paths: string[], max = 150): Promise<ScoreItem[]> {
  const key = paths.join(',') + '|' + max;
  const hit = todayMemo.get(key);
  if (hit && Date.now() - hit.t < 7200000) return hit.v;
  const v = (async () => {
    const ist = new Date(Date.now() + 3 * 3600000);
    const ymd = (k: number) => new Date(ist.getTime() + k * 86400000).toISOString().slice(0, 10).replace(/-/g, '');
    // 1) tek istekte dünden 8 gün sonrasına kadar; 2) olmazsa aralık limitsiz; 3) olmazsa dün/bugün/yarın ayrı ayrı (2 ve 3 aynı anda denenir)
    let all = await scoresFor(paths, max, `${ymd(-1)}-${ymd(8)}&limit=300`, CAL);
    if (!all.length) {
      const [b, c] = await Promise.all([scoresFor(paths, max, `${ymd(-1)}-${ymd(8)}`, CAL), Promise.all([-1, 0, 1].map((k) => scoresFor(paths, max, ymd(k), CAL))).then((x) => x.flat())]);
      all = b.length ? b : c;
    }
    return all.filter((g, i) => all.findIndex((o) => o.id === g.id) === i).sort((a, b) => a.date.localeCompare(b.date));
  })();
  todayMemo.set(key, { t: Date.now(), v });
  v.catch(() => todayMemo.delete(key));
  return v;
}
export const branchScores = (b: Branch) =>
  todayScoresFor(b.slug === 'football' ? ['soccer/eng.1', 'soccer/esp.1', 'soccer/ita.1', 'soccer/ger.1', 'soccer/fra.1', 'soccer/uefa.champions'] : (b.espn || []).filter((p) => !p.startsWith('soccer/')));

/* ---------- Shorts: her kanaldan en yeni 5, toplam en fazla 50 ---------- */
export type Short = { id: string; title: string; channel: string; date: string };
async function channelShorts(cid: string): Promise<Short[]> {
  const x = await getText(`https://www.youtube.com/feeds/videos.xml?playlist_id=UUSH${cid.slice(2)}`, 3600);
  if (!x) return [];
  const ch = ent(x.match(/<author>\s*<name>([^<]*)<\/name>/)?.[1] || '');
  return (x.match(/<entry>[\s\S]*?<\/entry>/g) || []).map((e) => ({
    id: e.match(/<yt:videoId>([^<]+)/)?.[1] || '', title: tag(e, 'title'), channel: ch, date: e.match(/<published>([^<]+)/)?.[1] || '',
  })).filter((v) => v.id);
}
export async function shortsFor(channels: string[], max = 50, kw?: RegExp): Promise<Short[]> {
  const lists = (await Promise.all(channels.slice(0, 10).map(channelShorts))).map((l) => (kw ? [...l.filter((v) => kw.test(v.title)), ...l.filter((v) => !kw.test(v.title))] : l));
  // Kanal başına en fazla 5; kanal sayısı azsa kalan yer, aynı kanalların sıradaki videolarıyla dolar
  const per = Math.max(5, Math.ceil(max / Math.max(1, lists.filter((l) => l.length).length)));
  const out: Short[] = [];
  for (let i = 0; i < per && out.length < max; i++)
    for (const l of lists) if (l[i] && out.length < max) out.push(l[i]);
  if (kw) out.sort((a, b) => Number(kw.test(b.title)) - Number(kw.test(a.title)));
  return out;
}
export const branchShorts = (b: Branch, max = 50, kw?: RegExp) => shortsFor(b.yt, max, kw);

/* ---------- puan durumu ve sıralamalar ---------- */
const V2 = 'https://site.api.espn.com/apis/v2/sports';
const CORE = 'https://sports.core.api.espn.com/v2/sports';
export type TRow = { pos: string; name: string; logo?: string; href?: string; vals: string[] };
export type TGroup = { name: string; cols: string[]; rows: TRow[] };
export type Table = { key: string; title: string; groups: TGroup[] };

const slugify = (n: string) => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const TEAM_PAGES = new Set(['soccer/eng.1', 'soccer/esp.1', 'soccer/ita.1', 'soccer/ger.1', 'soccer/fra.1', 'soccer/tur.1', 'soccer/por.1', 'soccer/ned.1', 'soccer/uefa.champions', 'soccer/uefa.europa', 'soccer/uefa.europa.conf', 'basketball/nba']);
const COLS: [RegExp, string[], string[], 'rank' | 'pct' | 'pts' | 'seed'][] = [
  [/^soccer\//, ['MP', 'W', 'D', 'L', 'GD', 'PTS'], ['gamesPlayed', 'wins', 'ties', 'losses', 'pointDifferential', 'points'], 'rank'],
  [/^basketball\//, ['W', 'L', 'PCT', 'GB'], ['wins', 'losses', 'winPercent', 'gamesBehind'], 'pct'],
  [/^football\//, ['W', 'L', 'T', 'PCT'], ['wins', 'losses', 'ties', 'winPercent'], 'seed'],
  [/^hockey\//, ['GP', 'W', 'L', 'OTL', 'PTS'], ['gamesPlayed', 'wins', 'losses', 'otLosses', 'points'], 'pts'],
  [/^baseball\//, ['W', 'L', 'PCT', 'GB'], ['wins', 'losses', 'winPercent', 'gamesBehind'], 'pct'],
  [/^rugby/, ['P', 'W', 'D', 'L', 'PD', 'PTS'], ['gamesPlayed', 'gamesWon', 'gamesDrawn', 'gamesLost', 'pointsDifference', 'points'], 'rank'],
  [/^racing\//, ['PTS'], ['championshipPts', 'points'], 'rank'],
];
const stv = (e: any, n: string) => e.stats?.find((x: any) => x.name === n || x.type === n);
async function standingsTable(key: string, p: string, title: string): Promise<Table | null> {
  const d = await getJson(`${V2}/${p}/standings`, DAY);
  if (!d) return null;
  const spec = COLS.find(([re]) => re.test(p));
  if (!spec) return null;
  const [, cols, names, sort] = spec;
  const racing = p.startsWith('racing/');
  const groups: any[] = d.children?.length ? d.children : [d];
  const out: TGroup[] = groups.map((gp: any) => {
    let entries: any[] = gp.standings?.entries || [];
    const num = (e: any, n: string) => Number(stv(e, n)?.value) || 0;
    if (sort === 'rank') entries = [...entries].sort((a, b) => (num(a, 'rank') || 999) - (num(b, 'rank') || 999) || num(b, 'points') - num(a, 'points'));
    if (sort === 'pct') entries = [...entries].sort((a, b) => num(b, 'winPercent') - num(a, 'winPercent'));
    if (sort === 'pts') entries = [...entries].sort((a, b) => num(b, 'points') - num(a, 'points'));
    if (sort === 'seed') entries = [...entries].sort((a, b) => (num(a, 'playoffSeed') || 99) - (num(b, 'playoffSeed') || 99));
    const vcols = racing ? ['PTS'] : cols;
    return {
      name: gp.name || title,
      cols: vcols,
      rows: entries.slice(0, 40).map((e, i) => {
        const t = e.team, a = e.athlete;
        const name = a?.displayName || t?.displayName || t?.name || '';
        const vals = racing ? [String(stv(e, 'championshipPts')?.displayValue ?? stv(e, 'points')?.displayValue ?? '')] : names.map((n) => String(stv(e, n)?.displayValue ?? '–'));
        return {
          pos: String(num(e, 'rank') && sort === 'rank' ? num(e, 'rank') : i + 1),
          name,
          logo: a ? a.flag?.href : t?.logos?.[0]?.href,
          href: a?.id ? athleteHref(p, a.id, name) : t && TEAM_PAGES.has(p) ? `/team/${slugify(t.displayName)}` : undefined,
          vals,
        };
      }),
    };
  }).filter((g) => g.rows.length);
  return out.length ? { key, title, groups: racing ? out.map((g) => ({ ...g, name: g.name.replace(' Standings', 's').replace('Driverss', 'Drivers') })) : out } : null;
}
async function tennisTable(key: string, p: string, title: string): Promise<Table | null> {
  const d = await getJson(`${SITE}/tennis/${p}/rankings`, DAY);
  const r = d?.rankings?.[0];
  if (!r?.ranks?.length) return null;
  return { key, title, groups: [{ name: `${title} Rankings`, cols: ['PTS'], rows: r.ranks.slice(0, 50).map((x: any) => ({ pos: String(x.current), name: x.athlete?.displayName || '', logo: x.athlete?.flag?.href, href: x.athlete?.id ? athleteHref(`tennis/${p}`, x.athlete.id, x.athlete.displayName) : undefined, vals: [String(x.points ?? '')] })) }] };
}
async function golfTable(key: string, p: string, title: string): Promise<Table | null> {
  const d = await getJson(`${SITE}/${p}/scoreboard`, CAL);
  const e = d?.events?.[0];
  const cs: any[] = e?.competitions?.[0]?.competitors || [];
  if (!cs.length) return null;
  const rows = [...cs].sort((a, b) => (a.order || 999) - (b.order || 999)).slice(0, 40).map((x: any) => ({
    pos: String(x.status?.position?.displayName || x.order || ''), name: x.athlete?.displayName || '', logo: x.athlete?.flag?.href,
    href: (x.athlete?.id || x.id) ? athleteHref(p, x.athlete?.id || x.id, x.athlete?.displayName || '') : undefined,
    vals: [String(typeof x.score === 'object' ? x.score?.displayValue ?? '' : x.score ?? '')],
  }));
  return { key, title, groups: [{ name: e.name || title, cols: ['TO PAR'], rows }] };
}
async function pollTable(key: string, p: string, title: string): Promise<Table | null> {
  const d = await getJson(`${SITE}/${p}/rankings`, DAY);
  const r = d?.rankings?.[0];
  if (!r?.ranks?.length) return null;
  return { key, title, groups: [{ name: r.name || 'Top 25', cols: ['REC'], rows: r.ranks.slice(0, 25).map((x: any) => ({
    pos: String(x.current), name: [x.team?.location, x.team?.name].filter(Boolean).join(' ') || x.team?.nickname || '', logo: x.team?.logos?.[0]?.href, vals: [String(x.recordSummary || '')],
  })) }] };
}
const UFC_DIVS = ['pound-for-pound', 'heavyweight', 'light-heavyweight', 'middleweight', 'welterweight', 'lightweight', 'featherweight', 'bantamweight', 'flyweight', 'womens-pound-for-pound'];
async function ufcTable(key: string, title: string): Promise<Table | null> {
  const https = (u: string) => u.replace(/^http:/, 'https:');
  const groups = await Promise.all(UFC_DIVS.map(async (dv): Promise<TGroup | null> => {
    const d = await getJson(`${CORE}/mma/leagues/ufc/rankings/${dv}`, 86400);
    if (!d?.ranks?.length) return null;
    const rows = await Promise.all(d.ranks.slice(0, 11).map(async (r: any): Promise<TRow> => {
      const a = r.athlete?.$ref ? await getJson(https(r.athlete.$ref), 86400) : null;
      return { pos: r.current === 0 ? 'C' : String(r.current), name: a?.displayName || a?.fullName || '', logo: a?.flag?.href, href: a?.id ? athleteHref('mma/ufc', a.id, a.displayName || '') : undefined, vals: [r.hasAccolade && r.current <= 1 ? 'Champion' : ''] };
    }));
    return { name: (d.shortName || d.name || dv).replace(' Division Rankings', '').replace(' Rankings', ''), cols: [''], rows: rows.filter((x) => x.name) };
  }));
  const gs = groups.filter(Boolean) as TGroup[];
  return gs.length ? { key, title, groups: gs } : null;
}
const ELF = 'https://feeds.incrowdsports.com/provider/euroleague-feeds';
async function elTable(key: string, comp: 'E' | 'U', title: string): Promise<Table | null> {
  const d = new Date();
  const yr = d.getUTCMonth() + 1 >= 8 ? d.getUTCFullYear() : d.getUTCFullYear() - 1;
  const season = `${comp}${yr}`;
  // güncel tur: herhangi bir takımın maç listesinden, oynanmış en son tur
  const clubs = await getJson(`${ELF}/v2/competitions/${comp}/seasons/${season}/clubs`, 86400);
  const code = clubs?.data?.[0]?.code;
  if (!code) return null;
  const games = await getJson(`${ELF}/v2/competitions/${comp}/seasons/${season}/games?teamCode=${code}`, CAL);
  const played = (games?.data || []).filter((g: any) => Date.parse(g.date) < Date.now() - 3 * 3600e3).map((g: any) => Number(g.round?.round) || 0);
  const round = Math.max(1, ...played);
  const st = await getJson(`${ELF}/v3/competitions/${comp}/seasons/${season}/rounds/${round}/basicstandings`, DAY);
  const teams: any[] = st?.teams || [];
  if (!teams.length) return null;
  return { key, title, groups: [{ name: `Regular Season · Round ${round}`, cols: ['GP', 'W', 'L', '+/-'], rows: teams.map((t) => ({
    pos: String(t.position), name: t.club?.name || '', logo: t.club?.images?.crest, vals: [String(t.gamesPlayed), String(t.gamesWon), String(t.gamesLost), String(t.pointsDifference ?? '')],
  })) }] };
}
/* kriket gibi sezonu başlayınca dolan puan durumları */
async function standingsTableAny(key: string, p: string, title: string): Promise<Table | null> {
  const d = await getJson(`${V2}/${p}/standings`, DAY);
  const entries: any[] = (d?.children || []).flatMap((g: any) => g?.standings?.entries || []);
  if (!entries.length) return null;
  const v = (e: any, n: string) => String(e.stats?.find((x: any) => x.name === n || x.abbreviation === n)?.displayValue ?? '–');
  return { key, title, groups: [{ name: d.name || title, cols: ['M', 'W', 'L', 'NRR', 'PTS'], rows: entries.map((e, i) => ({ pos: String(i + 1), name: e.team?.displayName || '', logo: e.team?.logos?.[0]?.href, vals: [v(e, 'gamesPlayed'), v(e, 'wins'), v(e, 'losses'), v(e, 'netRunRate'), v(e, 'points')] })) }] };
}
export async function tableFor(c: Comp): Promise<Table | null> {
  const t = c.table;
  if (!t) return null;
  try {
    if (t.k === 'std') return await standingsTable(c.slug, t.p, c.name);
    if (t.k === 'tennis') return await tennisTable(c.slug, t.p, c.name);
    if (t.k === 'golf') return await golfTable(c.slug, t.p, c.name);
    if (t.k === 'poll') return await pollTable(c.slug, t.p, c.name);
    if (t.k === 'ufc') return await ufcTable(c.slug, c.name);
    if (t.k === 'el') return await elTable(c.slug, t.p, c.name);
    if (t.k === 'empty') {
      const real = await standingsTableAny(c.slug, t.p, c.name);
      if (real) return real;
      const d = await getJson(`${SITE}/${t.p}/teams`, 86400);
      const teams: any[] = (d?.sports?.[0]?.leagues?.[0]?.teams || []).map((x: any) => x.team);
      const names = teams.length ? teams.map((x) => ({ n: x.displayName, l: x.logos?.[0]?.href })) : ['Chennai Super Kings', 'Delhi Capitals', 'Gujarat Titans', 'Kolkata Knight Riders', 'Lucknow Super Giants', 'Mumbai Indians', 'Punjab Kings', 'Rajasthan Royals', 'Royal Challengers Bengaluru', 'Sunrisers Hyderabad'].map((n) => ({ n, l: undefined }));
      return { key: c.slug, title: c.name, groups: [{ name: t.note, cols: ['M', 'W', 'L', 'NRR', 'PTS'], rows: names.map((x, i) => ({ pos: String(i + 1), name: x.n, logo: x.l, vals: ['0', '0', '0', '0.000', '0'] })) }] };
    }
  } catch {}
  return null;
}
/* sporcu sayfası adresi: futbol ve NBA oyuncuları /player, diğer sporlar /athlete/<spor>/<lig>/<ad>-<no> */
export function athleteHref(path: string, id: string | number, name: string): string {
  const sl = `${slugify(name || 'athlete')}-${id}`;
  if (path.startsWith('soccer/') || path === 'basketball/nba') return `/player/${sl}`;
  return `/athlete/${path}/${sl}`;
}

/* ---------- istatistik liderleri (ESPN): futbol ligleri, NBA, WNBA, NFL, NHL, MLB ---------- */
function season(path: string): [number, number] {
  const d = new Date(), y = d.getUTCFullYear(), m = d.getUTCMonth() + 1;
  if (path.startsWith('soccer/')) return [m >= 7 ? y : y - 1, 1];
  if (path === 'basketball/nba' || path === 'hockey/nhl') return [m >= 9 ? y + 1 : y, 2];
  if (path === 'basketball/wnba') return [m >= 5 ? y : y - 1, 2];
  if (path === 'football/nfl' || path === 'football/college-football') return [m >= 8 ? y : y - 1, 2];
  if (path === 'baseball/mlb') return [m >= 3 ? y : y - 1, 2];
  return [y, 2];
}
const LEAD_PICK: Record<string, string[]> = {
  soccer: ['goals', 'assists', 'shotsOnTarget', 'saves', 'yellowCards'],
  'basketball/nba': ['pointsPerGame', 'reboundsPerGame', 'assistsPerGame', 'stealsPerGame', 'blocksPerGame', 'fieldGoalPercentage'],
  'basketball/wnba': ['pointsPerGame', 'reboundsPerGame', 'assistsPerGame', 'stealsPerGame', 'blocksPerGame'],
};
export async function leadersFor(c: Comp): Promise<Table | null> {
  const path = c.espn || (c.table && c.table.k === 'std' ? c.table.p : '');
  if (!/^(soccer\/|basketball\/(nba|wnba)|football\/nfl|hockey\/nhl|baseball\/mlb)/.test(path) || path === 'soccer/fifa.world') return null;
  const [sport, league] = path.split('/');
  const [yr, ty] = season(path);
  const https = (u: string) => u.replace(/^http:/, 'https:');
  const d = await getJson(`${CORE}/${sport}/leagues/${league}/seasons/${yr}/types/${ty}/leaders`, DAY);
  const cats: any[] = d?.categories || [];
  if (!cats.length) return null;
  const pick = LEAD_PICK[sport === 'soccer' ? 'soccer' : path];
  const chosen = pick ? pick.map((n) => cats.find((x) => x.name === n)).filter(Boolean) : cats.slice(0, 5);
  const groups = await Promise.all(chosen.map(async (cat: any): Promise<TGroup> => {
    const rows = await Promise.all((cat.leaders || []).slice(0, 5).map(async (l: any, i: number): Promise<TRow | null> => {
      const a = l.athlete?.$ref ? await getJson(https(l.athlete.$ref), 86400) : null;
      if (!a) return null;
      const tid = l.team?.$ref?.match(/teams\/(\d+)/)?.[1];
      const logo = sport === 'soccer' && tid ? fixLogos(`https://a.espncdn.com/i/teamlogos/soccer/500/${tid}.png`) : a.headshot?.href || a.flag?.href;
      const v = l.displayValue && !/[:,]/.test(l.displayValue) ? l.displayValue : Number(l.value) % 1 ? Number(l.value).toFixed(1) : String(l.value);
      return { pos: String(i + 1), name: a.displayName || '', logo, href: athleteHref(path, a.id, a.displayName || ''), vals: [v] };
    }));
    return { name: cat.displayName || cat.name, cols: [cat.abbreviation || cat.shortDisplayName || ''], rows: rows.filter(Boolean) as TRow[] };
  }));
  const gs = groups.filter((g) => g.rows.length);
  return gs.length ? { key: c.slug, title: c.name, groups: gs } : null;
}

/* ligin ESPN logosu (koyu zemin için beyaz sürüm) */
// Süper Lig'in güncel logosu (Trendyol Süper Lig) ESPN'de yok: sitenin kendi dosyası
/* lig logoları koda yazıldı: her sayfa hazırlanışında ESPN'den adres aranmaz. [açık zemin, koyu zemin]. Burada olmayan ligler eskisi gibi ESPN'den bulunur. */
const OWN_LOGO: Record<string, [string, string]> = {
  'soccer/tur.1': ['/logos/superlig.png', '/logos/superlig-hero.png'],
  'soccer/eng.1': ['https://a.espncdn.com/i/leaguelogos/soccer/500/23.png', 'https://a.espncdn.com/i/leaguelogos/soccer/500-dark/23.png'],
  'soccer/esp.1': ['https://a.espncdn.com/i/leaguelogos/soccer/500/15.png', 'https://a.espncdn.com/i/leaguelogos/soccer/500-dark/15.png'],
  'soccer/ita.1': ['https://a.espncdn.com/i/leaguelogos/soccer/500/12.png', 'https://a.espncdn.com/i/leaguelogos/soccer/500-dark/12.png'],
  'soccer/ger.1': ['https://a.espncdn.com/i/leaguelogos/soccer/500/10.png', 'https://a.espncdn.com/i/leaguelogos/soccer/500-dark/10.png'],
  'soccer/fra.1': ['https://a.espncdn.com/i/leaguelogos/soccer/500/9.png', 'https://a.espncdn.com/i/leaguelogos/soccer/500-dark/9.png'],
  'soccer/por.1': ['https://a.espncdn.com/i/leaguelogos/soccer/500/14.png', 'https://a.espncdn.com/i/leaguelogos/soccer/500-dark/14.png'],
  'soccer/ned.1': ['https://a.espncdn.com/i/leaguelogos/soccer/500/11.png', 'https://a.espncdn.com/i/leaguelogos/soccer/500-dark/11.png'],
  'soccer/uefa.champions': ['https://a.espncdn.com/i/leaguelogos/soccer/500/2.png', 'https://a.espncdn.com/i/leaguelogos/soccer/500-dark/2.png'],
  'soccer/uefa.europa': ['https://a.espncdn.com/i/leaguelogos/soccer/500/2310.png', 'https://a.espncdn.com/i/leaguelogos/soccer/500-dark/2310.png'],
  'soccer/uefa.europa.conf': ['https://a.espncdn.com/i/leaguelogos/soccer/500/20296.png', 'https://a.espncdn.com/i/leaguelogos/soccer/500-dark/20296.png'],
  'basketball/nba': ['https://a.espncdn.com/i/teamlogos/leagues/500/nba.png', 'https://a.espncdn.com/i/teamlogos/leagues/500-dark/nba.png'],
};
export async function leagueLogo(path?: string): Promise<string | undefined> {
  if (!path) return undefined;
  if (OWN_LOGO[path]) return OWN_LOGO[path][1];
  const d = await getJson(`${SITE}/${path}/scoreboard`, 86400);
  const L = d?.leagues?.[0];
  const dark = (L?.logos || []).find((l: any) => l.rel?.includes('dark'))?.href;
  return dark || L?.logos?.[0]?.href;
}
/* açık zeminde (telefonda beyaz başlık) kullanılacak normal logo */
export async function leagueLogoLight(path?: string): Promise<string | undefined> {
  if (!path) return undefined;
  if (OWN_LOGO[path]) return OWN_LOGO[path][0];
  const d = await getJson(`${SITE}/${path}/scoreboard`, 86400);
  const logos: any[] = d?.leagues?.[0]?.logos || [];
  return (logos.find((l: any) => !(l.rel || []).includes('dark')) || logos[0])?.href;
}

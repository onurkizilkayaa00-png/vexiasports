// Robotun okuduğu kaynaklar.
// İngilizce: ESPN'in lig haber akışları + büyük spor sitelerinin herkese açık RSS akışları.
// Türkçe: Türk spor sitelerinin herkese açık RSS akışları.
// Haberler.com ve Sondakika.com kullanılmaz (BLOCKED).

export const BLOCKED = /haberler\.com|sondakika\.com/i;

/* lig anahtarları (sitede kullanılan) → görünen ad */
export const LEAGUES = {
  pl: 'Premier League', ucl: 'Champions League', uel: 'Europa League', uecl: 'Conference League', la: 'LaLiga', sa: 'Serie A',
  bl: 'Bundesliga', l1: 'Ligue 1', sl: 'Süper Lig', po: 'Primeira Liga', ne: 'Eredivisie', nba: 'NBA', nfl: 'NFL', f1: 'Formula 1',
  atp: 'Tennis', el: 'EuroLeague', football: 'Football', basketball: 'Basketball',
  // diğer branşlar (sitedeki branş sayfasının adresiyle aynı)
  volleyball: 'Volleyball', mlb: 'MLB', nhl: 'NHL', cricket: 'Cricket', golf: 'Golf', boxing: 'Boxing', mma: 'UFC & MMA',
  cycling: 'Cycling', athletics: 'Athletics', rugby: 'Rugby', snooker: 'Snooker', handball: 'Handball', swimming: 'Swimming',
  skiing: 'Skiing', 'table-tennis': 'Table Tennis', wrestling: 'Wrestling', other: 'Sports',
};

/* manşete çıkabilecek popüler ligler / branşlar (diğerleri yalnızca kendi branş sayfasında) */
export const POPULAR = {
  en: ['pl', 'ucl', 'uel', 'uecl', 'la', 'sa', 'bl', 'l1', 'sl', 'po', 'ne', 'football', 'nba', 'el', 'basketball', 'nfl', 'f1', 'atp'],
  tr: ['sl', 'ucl', 'uel', 'uecl', 'pl', 'la', 'sa', 'bl', 'l1', 'po', 'ne', 'football', 'nba', 'el', 'basketball', 'volleyball', 'f1', 'atp'],
};
/* Türkçe sürüm için İngilizce kaynaktan (ESPN) Türkçe yazılacak ligler: Türkiye dışı gündem de olsun */
export const TR_FROM_EN = ['ucl', 'uel', 'uecl', 'nba', 'pl', 'la', 'sa', 'bl', 'l1', 'f1', 'atp'];

/* ESPN haber API'si: lig belli */
export const ESPN = [
  ['pl', 'soccer/eng.1'], ['ucl', 'soccer/uefa.champions'], ['la', 'soccer/esp.1'], ['sa', 'soccer/ita.1'], ['bl', 'soccer/ger.1'],
  ['l1', 'soccer/fra.1'], ['uel', 'soccer/uefa.europa'], ['nba', 'basketball/nba'], ['nfl', 'football/nfl'], ['f1', 'racing/f1'], ['atp', 'tennis/atp'],
];

/* RSS: [ad, adres, dil] — yalnızca spor siteleri; lig yapay zekâ tarafından belirlenir */
export const FEEDS = [
  ['BBC Sport', 'https://feeds.bbci.co.uk/sport/football/rss.xml', 'en'],
  ['BBC Sport', 'https://feeds.bbci.co.uk/sport/rss.xml', 'en'],
  ['Sky Sports', 'https://www.skysports.com/rss/12040', 'en'],
  ['CBS Sports', 'https://www.cbssports.com/rss/headlines/', 'en'],
  ['Yahoo Sports', 'https://sports.yahoo.com/rss/', 'en'],
  ['Football365', 'https://www.football365.com/feed', 'en'],
  ['Marca', 'https://www.marca.com/en/rss/portada.xml', 'en'],

  ['NTV Spor', 'https://www.ntvspor.net/rss/anasayfa', 'tr'],
  ['A Spor', 'https://www.aspor.com.tr/rss/anasayfa.xml', 'tr'],
  ['Sporx', 'https://www.sporx.com/_xml/rss.php', 'tr'],
  ['Ajansspor', 'https://www.ajansspor.com/rss', 'tr'],
];

/* büyük kulüpler / yıldızlar: bu haberler önce yazılır (manşet kuralıyla aynı) */
export const BIG4 = /Galatasaray|Fenerbah[cç]e|Be[sş]ikta[sş]|Trabzonspor/i;
export const BIG_CLUBS =
  /Real Madrid|Barcelona|Bar[cç]a|Atl[eé]tico|Manchester City|Man City|Manchester United|Man Utd|Man United|Liverpool|Arsenal|Chelsea|Tottenham|Spurs|Newcastle|Aston Villa|Bayern|Dortmund|Leverkusen|Leipzig|Juventus|Inter(?![a-z])|Milan|Napoli|Roma(?![a-z])|Lazio|Atalanta|PSG|Paris Saint|Paris SG|Marseille|Monaco|Benfica|Porto|Sporting|Ajax|PSV|Mbapp[eé]|Haaland|Messi|Ronaldo|Yamal|Vin[ií]cius|Bellingham|Salah|Kane|Arda G[uü]ler|Kenan Y[ıi]ld[ıi]z|Euroleague|EuroLeague|Anadolu Efes/i;

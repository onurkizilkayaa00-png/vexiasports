// Robotun okuduğu kaynaklar.
// İngilizce: ESPN'in lig haber akışları + büyük spor sitelerinin herkese açık RSS akışları.
// Türkçe: Türk spor sitelerinin herkese açık RSS akışları.
// Haberler.com ve Sondakika.com kullanılmaz (BLOCKED).

export const BLOCKED = /haberler\.com|sondakika\.com/i;

/* lig anahtarları (sitede kullanılan) → görünen ad */
export const LEAGUES = {
  pl: 'Premier League', ucl: 'Champions League', uel: 'Europa League', uecl: 'Conference League', la: 'LaLiga', sa: 'Serie A',
  bl: 'Bundesliga', l1: 'Ligue 1', sl: 'Süper Lig', po: 'Primeira Liga', ne: 'Eredivisie', nba: 'NBA', nfl: 'NFL', f1: 'Formula 1',
  atp: 'Tennis', football: 'Football', basketball: 'Basketball',
  // diğer branşlar (sitedeki branş sayfasının adresiyle aynı)
  volleyball: 'Volleyball', mlb: 'MLB', nhl: 'NHL', cricket: 'Cricket', golf: 'Golf', boxing: 'Boxing', mma: 'UFC & MMA',
  cycling: 'Cycling', athletics: 'Athletics', rugby: 'Rugby', snooker: 'Snooker', handball: 'Handball', swimming: 'Swimming',
  skiing: 'Skiing', 'table-tennis': 'Table Tennis', wrestling: 'Wrestling', other: 'Sports',
};

/* manşete çıkabilecek popüler ligler / branşlar (diğerleri yalnızca kendi branş sayfasında) */
export const POPULAR = {
  en: ['pl', 'ucl', 'uel', 'uecl', 'la', 'sa', 'bl', 'l1', 'sl', 'po', 'ne', 'football', 'nba', 'basketball', 'nfl', 'f1', 'atp'],
  tr: ['sl', 'ucl', 'uel', 'uecl', 'pl', 'la', 'sa', 'bl', 'l1', 'po', 'ne', 'football', 'nba', 'basketball', 'volleyball', 'f1', 'atp'],
};
/* Türkçe sürüm için İngilizce kaynaktan (ESPN) Türkçe yazılacak ligler: Türkiye dışı gündem de olsun */
export const TR_FROM_EN = ['ucl', 'uel', 'uecl', 'nba', 'pl', 'la', 'sa', 'bl', 'l1', 'f1', 'atp'];

/* ESPN haber API'si: lig belli */
export const ESPN = [
  ['pl', 'soccer/eng.1'], ['ucl', 'soccer/uefa.champions'], ['la', 'soccer/esp.1'], ['sa', 'soccer/ita.1'], ['bl', 'soccer/ger.1'],
  ['l1', 'soccer/fra.1'], ['uel', 'soccer/uefa.europa'], ['nba', 'basketball/nba'], ['nfl', 'football/nfl'], ['f1', 'racing/f1'], ['atp', 'tennis/atp'],
];

/* RSS: [ad, adres, dil] — lig yapay zekâ tarafından belirlenir */
export const FEEDS = [
  ['BBC Sport', 'https://feeds.bbci.co.uk/sport/football/rss.xml', 'en'],
  ['BBC Sport', 'https://feeds.bbci.co.uk/sport/rss.xml', 'en'],
  ['Sky Sports', 'https://www.skysports.com/rss/12040', 'en'],
  ['The Guardian', 'https://www.theguardian.com/football/rss', 'en'],
  ['The Guardian', 'https://www.theguardian.com/uk/sport/rss', 'en'],

  ['TRT Haber', 'https://www.trthaber.com/spor_articles.rss', 'tr'],
  ['Anadolu Ajansı', 'https://www.aa.com.tr/tr/rss/default?cat=spor', 'tr'],
  ['Fotomaç', 'https://www.fotomac.com.tr/rss/anasayfa.xml', 'tr'],
  ['Sabah', 'https://www.sabah.com.tr/rss/spor.xml', 'tr'],
  ['Hürriyet', 'https://www.hurriyet.com.tr/rss/spor', 'tr'],
  ['Sözcü', 'https://www.sozcu.com.tr/feeds-rss-category-spor', 'tr'],
  ['CNN Türk', 'https://www.cnnturk.com/feed/rss/spor/news', 'tr'],
];

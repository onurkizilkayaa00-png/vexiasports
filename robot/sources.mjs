// Robotun okuduğu kaynaklar.
// İngilizce: ESPN'in lig haber akışları + büyük spor sitelerinin herkese açık RSS akışları.
// Türkçe: Türk spor sitelerinin herkese açık RSS akışları.
// Haberler.com ve Sondakika.com kullanılmaz (BLOCKED).

export const BLOCKED = /haberler\.com|sondakika\.com/i;
/* Türk siteleri (kullanıcı kararı, 17 Aralık): haber kaynağı da fotoğraf kaynağı da olamaz */
export const TR_HOST = /\.tr(\/|:|$)|ntvspor|ntv\.com|tmgrup|sozcu|teimg|hurriyet|milliyet|sabah|fanatik|fotomac|(^|[/.])aspor\.|sporx|ajansspor|trt(spor|haber)?\.|haberturk|cnnturk|takvim|beinsports\.com\.tr|tff\.org|aa\.com\.tr/i;

/* lig anahtarları (sitede kullanılan) → görünen ad */
export const LEAGUES = {
  pl: 'Premier League', ucl: 'Champions League', uel: 'Europa League', uecl: 'Conference League', la: 'LaLiga', sa: 'Serie A',
  bl: 'Bundesliga', l1: 'Ligue 1', mls: 'MLS', sl: 'Süper Lig', po: 'Primeira Liga', ne: 'Eredivisie', nba: 'NBA', nfl: 'NFL', f1: 'Formula 1',
  atp: 'Tennis', el: 'EuroLeague', football: 'Football', basketball: 'Basketball',
  // diğer branşlar (sitedeki branş sayfasının adresiyle aynı)
  volleyball: 'Volleyball', mlb: 'MLB', nhl: 'NHL', cricket: 'Cricket', golf: 'Golf', boxing: 'Boxing', mma: 'UFC & MMA',
  cycling: 'Cycling', athletics: 'Athletics', rugby: 'Rugby', snooker: 'Snooker', handball: 'Handball', swimming: 'Swimming',
  skiing: 'Skiing', 'table-tennis': 'Table Tennis', badminton: 'Badminton', wrestling: 'Wrestling', other: 'Sports',
};

/* manşete çıkabilecek popüler ligler / branşlar (diğerleri yalnızca kendi branş sayfasında) */
export const POPULAR = {
  en: ['pl', 'ucl', 'uel', 'uecl', 'la', 'sa', 'bl', 'l1', 'sl', 'po', 'ne', 'football', 'mls', 'nba', 'el', 'basketball', 'nfl', 'mlb', 'nhl', 'mma', 'golf', 'boxing', 'f1', 'atp'],
  tr: ['sl', 'ucl', 'uel', 'uecl', 'pl', 'la', 'sa', 'bl', 'l1', 'po', 'ne', 'football', 'nba', 'el', 'basketball', 'volleyball', 'f1', 'atp'],
};
/* Türkçe sürüm için İngilizce kaynaktan (ESPN) Türkçe yazılacak ligler: Türkiye dışı gündem de olsun */
export const TR_FROM_EN = ['ucl', 'uel', 'uecl', 'nba', 'pl', 'la', 'sa', 'bl', 'l1', 'f1', 'atp',
  // diğer branşlar da Türkçe yazılsın (branş bölümleri boş kalmasın)
  'mlb', 'nhl', 'golf', 'mma', 'basketball', 'cricket', 'boxing', 'rugby', 'athletics', 'cycling', 'snooker', 'swimming', 'skiing', 'nfl'];

/* ESPN haber API'si: lig belli */
export const ESPN = [
  ['pl', 'soccer/eng.1'], ['ucl', 'soccer/uefa.champions'], ['la', 'soccer/esp.1'], ['sa', 'soccer/ita.1'], ['bl', 'soccer/ger.1'],
  ['l1', 'soccer/fra.1'], ['mls', 'soccer/usa.1'], ['uel', 'soccer/uefa.europa'], ['nba', 'basketball/nba'], ['nfl', 'football/nfl'], ['f1', 'racing/f1'], ['atp', 'tennis/atp'],
  // diğer branşlar
  ['mlb', 'baseball/mlb'], ['nhl', 'hockey/nhl'], ['golf', 'golf/pga'], ['mma', 'mma/ufc'], ['basketball', 'basketball/wnba'],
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
  ['The Guardian', 'https://www.theguardian.com/football/rss', 'en'],
  ['The Guardian', 'https://www.theguardian.com/sport/rss', 'en'],
  // futbol lig akışları (19 Aralık: manşet taze haber istiyor; lig anahtarı akıştan bellidir)
  ['The Guardian', 'https://www.theguardian.com/football/premierleague/rss', 'en', 'pl'],
  ['The Guardian', 'https://www.theguardian.com/football/laligafootball/rss', 'en', 'la'],
  ['The Guardian', 'https://www.theguardian.com/football/bundesligafootball/rss', 'en', 'bl'],
  ['The Guardian', 'https://www.theguardian.com/football/serieafootball/rss', 'en', 'sa'],
  ['The Guardian', 'https://www.theguardian.com/football/ligue1football/rss', 'en', 'l1'],
  ['BBC Sport', 'https://feeds.bbci.co.uk/sport/football/premier-league/rss.xml', 'en', 'pl'],
  ['FourFourTwo', 'https://www.fourfourtwo.com/feeds/all', 'en'],
  // BBC Sport branş akışları: [ad, adres, dil, lig anahtarı]
  ['BBC Sport', 'https://feeds.bbci.co.uk/sport/cricket/rss.xml', 'en', 'cricket'],
  ['BBC Sport', 'https://feeds.bbci.co.uk/sport/tennis/rss.xml', 'en', 'atp'],
  ['BBC Sport', 'https://feeds.bbci.co.uk/sport/golf/rss.xml', 'en', 'golf'],
  ['BBC Sport', 'https://feeds.bbci.co.uk/sport/boxing/rss.xml', 'en', 'boxing'],
  ['BBC Sport', 'https://feeds.bbci.co.uk/sport/rugby-union/rss.xml', 'en', 'rugby'],
  ['BBC Sport', 'https://feeds.bbci.co.uk/sport/athletics/rss.xml', 'en', 'athletics'],
  ['BBC Sport', 'https://feeds.bbci.co.uk/sport/cycling/rss.xml', 'en', 'cycling'],
  ['BBC Sport', 'https://feeds.bbci.co.uk/sport/snooker/rss.xml', 'en', 'snooker'],
  ['BBC Sport', 'https://feeds.bbci.co.uk/sport/swimming/rss.xml', 'en', 'swimming'],
  ['BBC Sport', 'https://feeds.bbci.co.uk/sport/formula1/rss.xml', 'en', 'f1'],
  ['BBC Sport', 'https://feeds.bbci.co.uk/sport/winter-sports/rss.xml', 'en', 'skiing'],
  // EuroLeague basketbol: Eurohoops (ESPN'de EuroLeague akışı yok)
  ['Eurohoops', 'https://www.eurohoops.net/en/euroleague/feed/', 'en', 'el'],

];

/* büyük kulüpler / yıldızlar: bu haberler önce yazılır (manşet kuralıyla aynı) */
/* manşete çıkabilen ligler / branşlar: fotoğraf kontrolü (görme modeli) yalnızca bunların haberlerinde yapılır; diğerleri haberin kendi kaynağındaki fotoğrafla yayınlanır */
export const HERO_LG = ['pl', 'ucl', 'uel', 'uecl', 'la', 'sa', 'bl', 'l1', 'mls', 'nba', 'el', 'nfl', 'mlb', 'nhl', 'mma', 'boxing', 'golf', 'f1', 'atp'];
export const HERO_TITLE = /\b(NBA|WNBA|NFL|MLB|NHL|MLS|UFC|Formula 1|F1|EuroLeague|Grand Prix|boxing|golf|Champions League|Europa League|Premier League|LaLiga|Bundesliga|Serie A|Ligue 1)\b/i;
export const BIG4 = /Galatasaray|Fenerbah[cç]e|Be[sş]ikta[sş]|Trabzonspor/i;
export const BIG_CLUBS =
  /Real Madrid|Barcelona|Bar[cç]a|Atl[eé]tico|Manchester City|Man City|Manchester United|Man Utd|Man United|Liverpool|Arsenal|Chelsea|Tottenham|Spurs|Newcastle|Aston Villa|Bayern|Dortmund|Leverkusen|Leipzig|Juventus|Inter(?![a-z])|Milan|Napoli|Roma(?![a-z])|Lazio|Atalanta|PSG|Paris Saint|Paris SG|Marseille|Monaco|Benfica|Porto|Sporting|Ajax|PSV|Mbapp[eé]|Haaland|Messi|Ronaldo|Yamal|Vin[ií]cius|Bellingham|Salah|Kane|Arda G[uü]ler|Kenan Y[ıi]ld[ıi]z|Euroleague|EuroLeague|Anadolu Efes/i;

/* basketbol (BSL'nin üst sıraları + EuroLeague) ve voleybolun önemli takımları: 4 büyük kuralı yalnızca futbolda */
export const BIG_BASKET = /Anadolu Efes|Efes|Fenerbah[cç]e Beko|Bah[cç]e[sş]ehir|T[uü]rk Telekom|Galatasaray|Be[sş]ikta[sş]|P[ıi]nar Kar[sş][ıi]yaka|Kar[sş][ıi]yaka|Euroleague|EuroLeague|BSL/i;
export const BIG_VOLLEY = /Vak[ıi]fBank|Eczac[ıi]ba[sş][ıi]|Fenerbah[cç]e|Galatasaray|THY|T[uü]rk Hava Yollar[ıi]|Halkbank|Ziraat|Arkas|Sultanlar Ligi|Efeler Ligi|Filenin/i;
/* haber sayılmayan içerik: köşe yazarı derlemeleri, basın özetleri, yorum yazıları */
export const NOT_NEWS = /spor yazar|yazarlar[ıi]? |k[oö][sş]e yaz|yorumcular|bas[ıi]n[ıi] .*(man[sş]et|yazd|ta[sş][ıi]d)|gazeteleri|man[sş]etlere ta[sş]|columnist|opinion:|press review|papers say|what the papers|player ratings:|ratings$|fantasy|xFP|\bDFS\b|\bodds\b|betting|best bets|expert picks|predictions:|mock draft|power rankings|rankings:|fantezi|bahis|iddaa/i;

/* SEO için yazılmış, haber olmayan içerik: "maç ne zaman, saat kaçta, hangi kanalda", muhtemel 11'ler, nereden izlenir. Hiç taranmaz ve yazılmaz.
   (NTV Spor'un bütün haber adreslerinde "galeri" geçtiği için "galeri" kelimesi engellenmez; başlığa ve adres yazısına bakılır.) */
export const SEO_NEWS = /ne zaman,? saat ka[çc]ta|saat ka[çc]ta|hangi kanal(da|dan)|nereden izlenir|[sş]ifresiz|muhtemel 11|ilk 11|kadrolar|ma[çc][ıi] ne zaman|canl[ıi] izle|ne-zaman|saat-ka[cç]ta|hangi-kanal|muhtemel-11|ilk-11|canli-izle|sifresiz|nereden-izlenir|what time|where to watch|how to watch|tv channel|live ?stream|(starting|predicted) line-?ups?|team news and/iu;

/* Spor sitelerinde akışı olmayan küçük branşlar için Bing Haberler araması: [dil, arama, lig anahtarı] */
export const BING = [
  ['en', 'volleyball', 'volleyball'], ['en', 'table tennis WTT', 'table-tennis'], ['en', 'badminton BWF', 'badminton'], ['en', 'swimming championships', 'swimming'], ['en', 'alpine skiing World Cup', 'skiing'],
];
/* küçük branşlar (manşete hiç çıkmayanlar): günde en fazla 5 haber, fotoğraf kontrolü yok. Manşete çıkabilen branşların (futbol, basketbol, boks / UFC, F1, golf, MLB, NHL...) kutuları ayrıca haber çekilmeden, manşetten düşen haberlerle dolar */
export const SMALL = ['cricket', 'rugby', 'athletics', 'cycling', 'snooker', 'swimming', 'skiing', 'volleyball', 'table-tennis', 'badminton', 'wrestling', 'handball'];

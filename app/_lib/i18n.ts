// Dil desteği: İngilizce (varsayılan, kök adresler) ve Türkçe (/tr/... adresleri).
// Ekrandaki İngilizce metinler bu sözlükle Türkçeye çevrilir; sözlükte olmayan (takım, oyuncu adı vb.) aynen kalır.
export type Lang = 'en' | 'tr';

export const TR: Record<string, string> = {
  // genel
  'Search': 'Ara', 'Menu': 'Menü', 'Language': 'Dil', 'Close': 'Kapat', 'More': 'Daha fazla', 'Next': 'Sonraki', 'Previous': 'Önceki',
  'See all →': 'Tümünü gör →', 'View Full Table →': 'Tüm tabloyu gör →', 'View all': 'Tümünü gör', 'Read more': 'Devamını oku',
  'Dark mode': 'Karanlık mod', 'Light mode': 'Aydınlık mod', 'Home': 'İç saha', 'Away': 'Deplasman', 'Sports': 'Sporlar', 'Leagues': 'Ligler',
  'Company': 'Kurumsal', 'Privacy': 'Gizlilik', 'Terms': 'Koşullar', 'Cookies': 'Çerezler', 'About Us': 'Hakkımızda', 'Contact Us': 'İletişim',
  'Privacy Policy': 'Gizlilik Politikası', 'Terms of Service': 'Kullanım Koşulları', 'Editorial Standards': 'Yayın İlkeleri',
  '© 2026 The Vexia Sports. All rights reserved.': '© 2026 The Vexia Sports. Tüm hakları saklıdır.',
  'Live scores, standings, breaking stories and shorts from the world of sport, all in one place and updated around the clock.':
    'Spor dünyasından canlı skorlar, puan durumları, son dakika haberleri ve kısa videolar; hepsi tek yerde, gün boyu güncel.',
  'Popular searches': 'Popüler aramalar', 'Search teams, players, leagues, sports…': 'Takım, oyuncu, lig, spor ara…', 'Open menu': 'Menüyü aç', 'Close menu': 'Menüyü kapat', 'Scroll left': 'Sola kaydır', 'Scroll right': 'Sağa kaydır', 'Switch to dark mode': 'Karanlık moda geç', 'Switch to light mode': 'Aydınlık moda geç', 'Search teams, players, leagues…': 'Takım, oyuncu, lig ara…',
  'Search teams, players, leagues...': 'Takım, oyuncu, lig ara...', 'No results.': 'Sonuç bulunamadı.', 'Results': 'Sonuçlar',
  'Teams': 'Takımlar', 'Sport': 'Spor', 'Statistics': 'İstatistikler', 'Players': 'Oyuncular', 'Competitions': 'Turnuvalar', 'All Sports': 'Tüm Sporlar', 'All sports': 'Tüm sporlar',
  // ana sayfa / branş
  "Today's Matches": 'Bugünün Maçları', 'Today’s Matches': 'Bugünün Maçları', 'Match Calendar': 'Maç Takvimi', 'Live Now': 'Şu An Canlı', 'Latest Results': 'Son Sonuçlar',
  'Upcoming Matches': 'Yaklaşan Maçlar', 'LIVE SCORES': 'CANLI SKORLAR', 'LATEST RESULTS': 'SON SONUÇLAR', 'LIVE': 'CANLI', 'Live Scores': 'Canlı Skorlar', 'Match Results': 'Maç Sonuçları', 'Live': 'Canlı', 'NCAA Basketball': 'NCAA Basketbol', 'College Football': 'Kolej Futbolu', 'PGA Tour': 'PGA Turu', 'Rugby League': 'Ragbi Ligi', 'MMA': 'MMA', 'Formula 1': 'Formula 1', 'FT': 'MS',
  'TBA': 'Belirsiz', 'Standings': 'Puan Durumu', 'Stats Leaders': 'İstatistik Liderleri', 'Shorts': 'Kısa Videolar', 'Tap for sound': 'Ses için dokun',
  'Top Stories': 'Öne Çıkanlar', 'More News': 'Diğer Haberler', 'Latest News': 'Son Haberler', 'News': 'Haberler', 'Rankings': 'Sıralama',
  'Football': 'Futbol', 'Basketball': 'Basketbol', 'American Football': 'Amerikan Futbolu', 'Baseball': 'Beyzbol', 'Tennis': 'Tenis',
  'Boxing': 'Boks', 'Cricket': 'Kriket', 'Rugby': 'Ragbi', 'Golf': 'Golf', 'Athletics': 'Atletizm', 'Badminton': 'Badminton',
  'Swimming': 'Yüzme', 'Gymnastics': 'Cimnastik', 'Cycling': 'Bisiklet', 'Wrestling': 'Güreş', 'Volleyball': 'Voleybol',
  'Table Tennis': 'Masa Tenisi', 'Handball': 'Hentbol', 'Equestrian': 'Binicilik', 'Skateboarding': 'Kaykay', 'Bowling': 'Bowling',
  'Judo': 'Judo', 'Archery': 'Okçuluk', 'Weightlifting': 'Halter', 'Surfing': 'Sörf', 'Esports': 'E-Spor', 'E-Sports': 'E-Spor',
  'Hockey': 'Hokey', 'Ice & Field Hockey': 'Buz ve Çim Hokeyi', 'Formula 1 & Motor Racing': 'Formula 1 ve Motor Sporları',
  'Motorsport': 'Motor Sporları', 'Mixed Martial Arts': 'Karma Dövüş Sanatları', 'UFC & MMA': 'UFC ve MMA', 'Skiing': 'Kayak',
  'Skiing & Winter Sports': 'Kayak ve Kış Sporları', 'Snooker & Billiards': 'Snooker ve Bilardo', 'Snooker': 'Snooker',
  'Indoor & Precision Sports': 'Salon ve Hassasiyet Sporları', 'Outdoor & Action Sports': 'Açık Hava ve Aksiyon Sporları',
  'Combat & Strength Sports': 'Dövüş ve Güç Sporları', 'Football / Soccer': 'Futbol', 'Field Hockey / Ice Hockey': 'Çim Hokeyi / Buz Hokeyi',
  'Formula 1 / Motor Racing': 'Formula 1 / Motor Sporları', 'Athletics (Track and Field)': 'Atletizm', 'Mixed Martial Arts (MMA)': 'Karma Dövüş Sanatları (MMA)',
  'Equestrian / Horse Riding': 'Binicilik', 'Snooker / Billiard': 'Snooker / Bilardo',
  'Turkish Super League': 'Süper Lig', 'Champions League': 'Şampiyonlar Ligi', 'UEFA Champions League': 'UEFA Şampiyonlar Ligi',
  'Europa League': 'Avrupa Ligi', 'Conference League': 'Konferans Ligi', 'World Cup': 'Dünya Kupası', 'Premier League': 'Premier Lig',
  'Primeira Liga': 'Portekiz Ligi',
  'Turkish Super Lig': 'Süper Lig', 'English Premier League': 'Premier Lig', 'Spanish LALIGA': 'LaLiga', 'Spanish LaLiga': 'LaLiga', 'LALIGA': 'LaLiga',
  'Italian Serie A': 'Serie A', 'German Bundesliga': 'Bundesliga', 'French Ligue 1': 'Ligue 1', 'Portuguese Primeira Liga': 'Portekiz Ligi',
  'Dutch Eredivisie': 'Eredivisie', 'UEFA Europa League': 'UEFA Avrupa Ligi', 'UEFA Conference League': 'UEFA Konferans Ligi',
  'UEFA Champions League Qualifying': 'UEFA Şampiyonlar Ligi Ön Eleme', 'UEFA Europa League Qualifying': 'UEFA Avrupa Ligi Ön Eleme',
  'UEFA Conference League Qualifying': 'UEFA Konferans Ligi Ön Eleme', 'Turkish Cup': 'Türkiye Kupası', 'Turkish Super Cup': 'Süper Kupa',
  'Africa Cup of Nations': 'Afrika Uluslar Kupası', 'FIFA World Cup': 'FIFA Dünya Kupası', 'FIFA Club World Cup': 'FIFA Kulüpler Dünya Kupası',
  'European Championship': 'Avrupa Şampiyonası', 'UEFA Nations League': 'UEFA Uluslar Ligi', 'Coppa Italia': 'İtalya Kupası', 'Coupe de France': 'Fransa Kupası',
  'Spanish Copa del Rey': 'İspanya Kral Kupası', 'German DFB Pokal': 'Almanya Kupası', 'English FA Cup': 'İngiltere FA Cup', 'English Carabao Cup': 'İngiltere Lig Kupası',
  'Europa / Conference League': 'Avrupa / Konferans Ligi', 'Champions League qualifying': 'Şampiyonlar Ligi ön eleme', 'Relegation playoff': 'Küme düşme play-off',
  // puan tablosu
  'Club': 'Kulüp', 'Team': 'Takım', 'Player': 'Oyuncu', 'Pts': 'P', 'PTS': 'P', 'MP': 'O', 'P': 'O', 'W': 'G', 'D': 'B', 'L': 'M', 'GD': 'AV',
  'GF': 'AG', 'GA': 'YG', 'Full Table': 'Tüm Tablo', 'Featured Clubs': 'Öne Çıkan Kulüpler', 'Other Clubs': 'Diğer Kulüpler', 'Clubs': 'Kulüpler',
  'Eastern Conference': 'Doğu Konferansı', 'Western Conference': 'Batı Konferansı', 'Eastern': 'Doğu', 'Western': 'Batı',
  'League Phase': 'Lig Aşaması', 'Top 8 · Round of 16': 'İlk 8 · Son 16', '9–24 · Knockout play-off': '9–24 · Play-off turu',
  'Relegation': 'Küme düşme', 'Promotion': 'Yükselme',
  // takım / lig sayfası
  'STANDINGS': 'PUAN DURUMU', 'STATS': 'İSTATİSTİK', 'SCHEDULE': 'FİKSTÜR', 'SCORES': 'SONUÇLAR', 'TEAMS': 'TAKIMLAR',
  'Squad': 'Kadro', 'Squad Stats': 'Kadro İstatistikleri', 'Player Stats': 'Oyuncu İstatistikleri', 'Squad market value': 'Kadro piyasa değeri',
  'SQUAD MARKET VALUE': 'KADRO PİYASA DEĞERİ', 'Goalkeepers': 'Kaleciler', 'Defenders': 'Defans', 'Midfielders': 'Orta Saha', 'Forwards': 'Forvetler',
  'Guards': 'Gardlar', 'Centers': 'Pivotlar', 'Others': 'Diğer', 'players': 'oyuncu', 'No games scheduled.': 'Planlanmış maç yok.',
  'Matchup': 'Eşleşme', 'Location': 'Yer', 'Status': 'Durum', 'Record': 'Derece', 'Fixtures': 'Fikstür', 'Schedule': 'Fikstür',
  'Goals': 'Gol', 'Assists': 'Asist', 'Shots on Target': 'İsabetli Şut', 'Shots': 'Şut', 'Accurate Passes': 'İsabetli Pas', 'Fouls Won': 'Kazanılan Faul',
  'Saves': 'Kurtarış', 'Yellow Cards': 'Sarı Kart', 'Red Cards': 'Kırmızı Kart', 'Appearances': 'Maç', 'Points': 'Sayı', 'Rebounds': 'Ribaund',
  'Steals': 'Top Çalma', 'Blocks': 'Blok', 'Field Goal %': 'Saha İçi %', '3-Pointers': 'Üçlük', 'Double-Doubles': 'Double-Double',
  'GOALS': 'GOL', 'ASSISTS': 'ASİST', 'SAVES': 'KURTARIŞ', 'SHOTS': 'ŞUT', 'PASSES': 'PAS', 'Clean Sheets': 'Gol Yemeden', 'Pass Accuracy': 'Pas İsabeti',
  'Possession': 'Topla Oynama', 'Chances Created': 'Pozisyon', 'Dribbles': 'Çalım', 'Played': 'Oynanan', 'Most Wins': 'En Çok Galibiyet',
  'Most Draws': 'En Çok Beraberlik', 'Fewest Conceded': 'En Az Gol Yiyen', 'Goals Scored': 'Atılan Gol', 'Goals For': 'Atılan Gol',
  'Goals Against': 'Yenilen Gol', 'Goal Difference': 'Averaj', 'Injuries': 'Sakatlar', 'Injury': 'Sakatlık', 'Position': 'Mevki',
  'Season': 'Sezon', 'Competition': 'Turnuva', 'Roster': 'Kadro', 'Neutral Venue': 'Tarafsız saha',
  // oyuncu sayfası
  'Season Statistics': 'Sezon İstatistikleri', 'Season Averages': 'Sezon Ortalamaları', 'Career Statistics': 'Kariyer İstatistikleri',
  'Season Overview': 'Sezon Özeti', 'General': 'Genel', 'GENERAL': 'GENEL', 'Market value': 'Piyasa değeri', 'Salary': 'Maaş',
  'Salary per season': 'Sezonluk maaş', 'Contract until': 'Sözleşme bitişi', 'Contract until:': 'Sözleşme bitişi:',
  'Date of birth / Age': 'Doğum tarihi / Yaş', 'Date of birth / Age:': 'Doğum tarihi / Yaş:', 'Born / Age:': 'Doğum / Yaş:', 'Born / Age': 'Doğum / Yaş', 'Injury Report': 'Sakatlık Raporu',
  'Place of birth': 'Doğum yeri', 'Place of birth:': 'Doğum yeri:', 'Citizenship': 'Uyruk', 'Citizenship:': 'Uyruk:',
  'Height': 'Boy', 'Height:': 'Boy:', 'Weight': 'Kilo', 'Weight:': 'Kilo:', 'Position:': 'Mevki:', 'Foot': 'Ayak', 'Foot:': 'Ayak:',
  'Shirt number': 'Forma numarası', 'Shirt number:': 'Forma numarası:', 'International caps / goals': 'Milli maç / gol',
  'International caps / goals:': 'Milli maç / gol:', 'College': 'Üniversite', 'College:': 'Üniversite:', 'Experience': 'Tecrübe', 'Experience:': 'Tecrübe:',
  'International caps': 'Milli maç', 'International goals': 'Milli gol', 'Highest market value': 'En yüksek piyasa değeri',
  'Professional debut': 'Profesyonel çıkış', 'Years in the league': 'Ligdeki yılı', 'Right': 'Sağ', 'Left': 'Sol', 'Both': 'İki ayak',
  'Total · all competitions': 'Toplam · tüm turnuvalar', 'Career': 'Kariyer', 'All clubs · all competitions': 'Tüm kulüpler · tüm turnuvalar',
  'All clubs': 'Tüm kulüpler', 'Regular season': 'Normal sezon', 'Each season adds up league, cup and European matches for that club.':
    'Her sezon, o kulüpteki lig, kupa ve Avrupa maçlarının toplamıdır.', 'Season averages per season.': 'Sezon başına ortalamalar.',
  'No statistics recorded for this season yet.': 'Bu sezon için henüz istatistik yok.', 'Starts': 'İlk 11', 'Goalkeeper': 'Kaleci',
  'Defender': 'Defans', 'Midfielder': 'Orta saha', 'Forward': 'Forvet', 'Centre-Forward': 'Santrfor', 'Centre-Back': 'Stoper',
  'Left-Back': 'Sol bek', 'Right-Back': 'Sağ bek', 'Defensive Midfield': 'Defansif orta saha', 'Central Midfield': 'Merkez orta saha',
  'Attacking Midfield': 'Ofansif orta saha', 'Left Winger': 'Sol kanat', 'Right Winger': 'Sağ kanat', 'Second Striker': 'İkinci forvet',
  'Left Midfield': 'Sol orta saha', 'Right Midfield': 'Sağ orta saha', 'Updated': 'Güncellendi', 'years': 'yıl', 'year': 'yıl',
  // gün / zaman
  'Today': 'Bugün', 'Tomorrow': 'Yarın', 'Yesterday': 'Dün', 'Upcoming': 'Yaklaşan', 'Last 10': 'Son 10', 'Streak': 'Seri',
};

/* "Market value · Updated 7 Dec 2026" gibi kalıplar */
const PATTERNS: [RegExp, (...m: string[]) => string][] = [
  [/^(\d{4}(?:[-/]\d{2,4})?) (.+)$/, (_, y, x) => `${y} ${x}`],
  [/^(.+) · (\d+) clubs$/i, (_, x, n) => `${x} · ${n} kulüp`],
  [/^([\d–-]+) · (.+)$/, (_, a, x) => `${a} · ${x}`],
  [/^(\d+)m ago$/, (_, n) => `${n} dk önce`],
  [/^(\d+)h ago$/, (_, n) => `${n} sa önce`],
  [/^(\d+)d ago$/, (_, n) => `${n} gün önce`],
  [/^(\d+) hours? ago$/, (_, n) => `${n} saat önce`],
  [/^(\d+) players$/, (_, n) => `${n} oyuncu`],
  [/^Market value · Updated (.+)$/, (_, d) => `Piyasa değeri · Güncelleme ${d}`],
  [/^(.+) Leaders$/, (_, x) => `${x} Liderleri`],
  [/^(.+) Squad$/, (_, x) => `${x} Kadrosu`],
  [/^(.+) Teams$/, (_, x) => `${x} Takımları`],
  [/^Latest (.+) News$/, (_, x) => `${x} Son Haberler`],
  [/^(\d+) (years?)$/, (_, n) => `${n} yıl`],
];

export function tr(lang: Lang, s: string): string {
  if (lang !== 'tr' || !s) return s;
  const k = s.trim();
  const hit = TR[k];
  if (hit !== undefined) return s.replace(k, hit);
  for (const [re, f] of PATTERNS) {
    const m = k.match(re);
    if (m) {
      const inner = m.slice(1).map((x) => TR[x] ?? x);
      return s.replace(k, f(m[0], ...inner));
    }
  }
  // "#19 · Goalkeeper · Türkiye" gibi parçalı metinler: her parça ayrı çevrilir
  if (k.includes(' · ')) {
    const parts = k.split(' · ');
    const out = parts.map((x) => TR[x] ?? x);
    if (out.some((x, i) => x !== parts[i])) return s.replace(k, out.join(' · '));
  }
  return s;
}

/* iç bağlantıyı dile göre: Türkçede /tr ön eki */
const SKIP = /^\/(tr(\/|$)|_next|api|favicon|logo|.*\.[a-z0-9]{2,5}$)/i;
export function lp(lang: Lang, href: string): string {
  if (lang !== 'tr' || !href || !href.startsWith('/') || href.startsWith('//') || SKIP.test(href)) return href;
  return href === '/' ? '/tr' : '/tr' + href;
}
/* adresin diğer dildeki karşılığı */
export function swapLang(path: string, to: Lang): string {
  const bare = path.replace(/^\/tr(?=\/|$)/, '') || '/';
  return to === 'tr' ? (bare === '/' ? '/tr' : '/tr' + bare) : bare;
}

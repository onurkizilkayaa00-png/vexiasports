// Ana sayfa manşeti (20) ve alt manşet (20) — editörlük kuralları.
//
// AVRUPA GÜNLERİ (Şampiyonlar Ligi / Avrupa Ligi / Konferans Ligi maçlarının oynandığı ya da sonuçlarının gündemde olduğu günler)
//  Türkçe:
//   - Bir önceki akşam maçı oynanan Türk takımının 3 haberi en üstte: 1) maç sonucu, 2-3) maçta / maç sonunda yaşananlar, röportaj
//     (maçın ertesi günü öğlen 12:00'ye kadar; sonra alt manşete iner)
//   - Ardından Avrupa'da oynanan diğer maçların sonuçları, her maça bir manşet (Şampiyonlar Ligi önce, büyük kulüpler önce)
//   - Öğlenden sonra: o akşam maçı olan Türk takımının 3 haberi en üstte, ardından akşamki maçların maç önü haberleri
//   - Kalanlar: NBA, F1, tenis, EuroLeague ve diğer popüler sporların öne çıkan haberleri (aynı spor art arda gelmez)
//  İngilizce: Avrupa maçlarının sonuçları / maç önü haberleri en üstte, sonra öne çıkan Avrupa haberleri, sonra NBA, NFL, kriket, tenis, F1 ...
// DİĞER GÜNLER
//  Türkçe: 4 büyüğün her birinden 2 haber (o gün ya da bir önceki gün maçı olan takımdan 4), büyük liglerin büyük kulüpleri, NBA, tenis, F1, EuroLeague
//  İngilizce: büyük liglerin büyük kulüpleri, NBA, NFL, kriket, tenis, F1
// Her zaman: aynı fotoğraf iki kez yok, aynı kişi / konu iki kez yok, sıradan NBA maç önü haberi yok,
//            NBA ve NFL'de en fazla 2 haber art arda; diğer sporlarda art arda iki haber yok.
import type { Lang } from './i18n';
import type { ScoreItem } from './sports';
import { BIG4, BIG_CLUBS, heroWorthy, subjects, big4Team, titleTokens, sameStory } from './news';

export type HStory = {
  title: string; desc: string; img: string; url: string; league: string; lg: string; date?: string; logo?: string;
  heroOk: boolean; flash: boolean; match: boolean; preview: boolean; src: string;
};

const HERO_COUNT = 20;
const SUB_N = 10;
// yalnızca ABD'den girenlere manşet adayı olan ABD sporları (diğerlerinde yalnızca çok önemli flaş haber girer)
const US_ONLY = ['mls', 'mlb', 'nhl', 'golf'];
const H = 3600000;

const trNow = () => new Date(Date.now() + 3 * H); // UTC alanları Türkiye saatini gösterir
const trDay = (t: number) => new Date(t + 3 * H).toISOString().slice(0, 10);

// Avrupa (Orta Avrupa) saat farkı o gün için: kışın +01:00, yazın +02:00
const euOffset = (day: string) => {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', timeZoneName: 'shortOffset' }).formatToParts(new Date(`${day}T12:00:00Z`));
  const m = (p.find((x) => x.type === 'timeZoneName')?.value || 'GMT+1').match(/([+-])(\d+)/);
  return m ? `${m[1]}${m[2].padStart(2, '0')}:00` : '+01:00';
};
const euroRank = (lg: string) => (/champions|şampiyonlar/i.test(lg) ? 0 : /europa league|avrupa ligi/i.test(lg) ? 1 : /conference|konferans/i.test(lg) ? 2 : 9);
const sportOf = (lg: string) => (['pl', 'ucl', 'uel', 'uecl', 'la', 'sa', 'bl', 'l1', 'sl', 'po', 'ne', 'football'].includes(lg) ? 'football' : lg === 'basketball' ? 'nba' : lg);
// manşete ve alt manşete hiç girmeyen içerik: fantezi / bahis listeleri
const JUNK = /fantasy|fantezi|rankings|leaderboard|xFP|DFS|H2H|\bRoto\b|betting|odds|picks|predictions|mock draft|power rankings|sıralama listesi/i;
const junk = (s: { title: string; src: string }) => JUNK.test(s.title) || /fantasy|betting|odds|picks/i.test(s.src);
const NBA_PREVIEW = /(aim to|aims to|host|hosts|visit|visits|seek|seeks|face|faces|look to|looks to|preview|showdown|ahead of|vs\.?|odds|prediction|pick)\b/i;
// maç öncesi ve maç içi (anlık) haber kalıpları
const PRE = /sahaya çıktı|değişiklikle|hedefliyor|istiyor|hazırlan|hazırlıklarını|maçına çıkıyor|sahaya çıkacak|karşılaşacak|ağırlayacak|konuk edecek|konuk ediyor|deplasmanına|kadrosunu açıkladı|kadro|muhtemel 11|11'i|maç öncesi|maçı öncesi|öncesinde|sürdürmek|ilk 11|aim to|aims to|ahead of|preview|prepare|set to face|team news|line-?up|before (the )?(match|game|clash)|host|hosts|visit|travel/i;
const LIVE = /öne geçti|eşitledi|eşitleniyor|devam ediyor|ilk yarı|devre arası|golüyle|kırmızı kart gördü|takes? the lead|equalis|level at|half-?time|still (being )?played|goes? ahead/i;
// aynı takım grubunda tek "genel maç öncesi" haberi (neredeyse aynı iki haber yan yana gelmesin)
const GENERIC_PRE = /hedefliyor|hazırlıklarını tamamladı|hazırlanıyor|maçına çıkıyor|istiyor|sürdürmek|aim to|aims to|prepare|eyes? /i;
const INTERVIEW = /röportaj|açıklama|konuştu|dedi|tepki|olay|kavga|kırmızı|sevinç|soyunma|basın toplantısı|interview|said|says|reacts|reaction|fight|red card|post-match/i;

const low = (s: string) => s.toLocaleLowerCase('tr');
// kadın / genç / alt takım haberleri erkek A takımı sayılmaz
const VARIANT = /kad[ıi]n|women|(^|[^a-z0-9])u-?(1[5-9]|2[0-3])(?![0-9])|gençler|\bA2\b/i;
const fold = (x: string) => low(x).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
const GEN = new Set(['club', 'united', 'city', 'real', 'the', 'fc', 'cf', 'sc', 'ac', 'as', 'de', 'fk', 'sk', 'afc', 'cp', 'and', 'saint', 'st']);
const ALIAS: Record<string, string[]> = { athens: ['atina'], munich: ['munih'], prague: ['prag'], 'bayern': ['bayern'], lisbon: ['lizbon'] };
const teamToks = (n: string) => fold(n).split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !GEN.has(w)).flatMap((w) => [w, ...(ALIAS[w] || [])]);
const hasTok = (t: string, w: string) => new RegExp(`(^|[^a-z0-9])${w}`).test(t);
const mentionsTeam = (s: HStory, name: string) => {
  const t = fold(`${s.title} ${s.desc}`);
  return teamToks(name).some((w) => hasTok(t, w));
};
const mentions = (s: HStory, g: ScoreItem) => (g.teams || []).length > 0 && (g.teams || []).every((tm) => tm.name && mentionsTeam(s, tm.name));

// aynı konu: iki başlıkta da geçen uzun, özel bir kelime (ör. "sandpapergate")
const LONG_STOP = new Set(['champions', 'conference', 'tournament', 'australian', 'semifinal', 'semifinals', 'quarterfinal', 'championship', 'interview', 'preseason', 'sampiyonlar', 'sampiyonluk', 'galibiyet', 'deplasmaninda', 'deplasman', 'maglubiyet', 'hazirliklarini', 'aciklamalarini', 'basketball', 'football', 'tennis', 'premier', 'european', 'conference']);
const longToks = (t: string) => fold(t).split(/[^a-z0-9]+/).filter((w) => w.length >= 9 && !LONG_STOP.has(w));
// kulüp anahtarı (aynı kulüpten manşete tek haber, grup haberleri hariç)
const clubKey = (t: string) => {
  const m = t.match(BIG_CLUBS)?.[0] || '';
  const f = fold(m);
  return /^man (city)/.test(f) ? 'manchester city' : /^man (utd|united)/.test(f) ? 'manchester united' : /^bar[cç]a$/.test(f) ? 'barcelona' : /^paris/.test(f) ? 'psg' : f;
};

/** Maçı bitmiş (ya da başlamış) karşılaşmanın, maçtan ÖNCE yazılmış haberi (iki takımın da geçtiği maç önü) ana sayfadan tamamen kalkar. */
export function dropOldPreviews<T extends { title: string; desc?: string; date?: string }>(stories: T[], games: ScoreItem[]): T[] {
  const done = games.filter((g) => g.state !== 'pre' && (g.teams || []).length === 2);
  if (!done.length) return stories;
  return stories.filter((s) => {
    const t = Date.parse(s.date || '');
    return !done.some((g) => t < Date.parse(g.date) && mentions(s as unknown as HStory, g));
  });
}

// MANŞET KURALLARI (kullanıcı kararı, 19 Aralık):
//  - Manşete yalnızca son FRESH_H (2) saatin haberleri girer. Son 1 saatin haberleri önde, 1-2 saat önceki haberler sonda.
//  - Taze haber 20 yeri doldurmuyorsa boş yerler 2-6 saatlik haberlerle SONDA doldurulur (22 Aralık kararı); 6 saatten eski haber girmez, 20 dolmazsa manşet kısa kalır.
//  - Alt manşet kendi haberi taşımaz: manşetten düşen haberlerle dolar (manşete uygun, 2 saatten eski, en yeniler önce).
const FRESH_H = 2;
const NEWEST_H = 1;
const DROP_H = 14;
const FILL_H = 6; // manşet 20'ye tamamlanamazsa boş yerler en fazla bu kadar saat önceki haberlerle (sonda) doldurulur (kullanıcı kararı, 22 Aralık: 5-6 saatten fazla olmasın)
const photoKeyOf = (u: string) => { const n = String(u || '').split(/[?#]/)[0].split('/').pop()!.replace(/\.[a-z0-9]+$/i, '').replace(/_\d+x\d+.*$/, ''); return n.length >= 10 ? n : String(u || '').split(/[?#]/)[0]; };
export function buildHeadline(lang: Lang, all: HStory[], games: ScoreItem[], country?: string): { hero: HStory[]; sub: HStory[] } {
  const W = FRESH_H;
  const res = build(lang, all, games, country, W, HERO_COUNT);
  const now = Date.now();
  const young = (s: HStory) => now - Date.parse(s.date || '') < NEWEST_H * 3600000;
  let hero = [...res.hero.filter(young), ...res.hero.filter((s) => !young(s))];
  // taze haber 20 yeri doldurmuyorsa: aynı kurallarla seçilen 2-6 saatlik haberler SONA eklenir (en yeniler önce); 6 saatten eskisi girmez
  if (hero.length < HERO_COUNT) {
    const have = new Set(hero.map((s) => s.url));
    const imgs = new Set(hero.map((s) => photoKeyOf(s.img)));
    const toks = hero.map((s) => titleTokens(s.title));
    const older = build(lang, all, games, country, FILL_H, HERO_COUNT).hero
      .filter((s) => !have.has(s.url))
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    for (const s of older) {
      if (hero.length >= HERO_COUNT) break;
      const pk = photoKeyOf(s.img), tk = titleTokens(s.title);
      if (imgs.has(pk) || toks.some((t) => sameStory(t, tk))) continue;
      hero.push(s); imgs.add(pk); toks.push(tk);
    }
  }
  // alt manşet: aynı kuralların geniş pencerede seçtiği, ama şu anki manşette olmayan (yani manşetten düşen) haberler; en yeniler önce
  const wide = build(lang, all, games, country, Math.max(DROP_H, W), HERO_COUNT + SUB_N + 10).hero;
  const inHero = new Set(hero.map((s) => s.url));
  const heroImgs = new Set(hero.map((s) => photoKeyOf(s.img)));
  const sub = wide
    .filter((s) => !inHero.has(s.url) && !heroImgs.has(photoKeyOf(s.img)))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, SUB_N);
  return { hero, sub };
}

function build(lang: Lang, all: HStory[], games: ScoreItem[], country: string | undefined, maxH: number, HERO_N: number): { hero: HStory[]; sub: HStory[] } {
  const now = Date.now();
  const nowH = trNow().getUTCHours();
  const age = (s: HStory) => now - Date.parse(s.date || '');
  // eskimiş içerik: maç içi anlık haberler (3 saatten eski) ve maçı oynanmış maç önü haberleri (10 saatten eski)
  const stale = (s: HStory) => (/#ev-/.test(s.src) && age(s) > 3 * H) || (/#preview/.test(s.src) && age(s) > 10 * H);
  all = all.filter((s) => !stale(s) && !junk(s) && (country === 'US' || !US_ONLY.includes(s.lg) || s.flash));
  // maç başladıysa (ya da bittiyse) o maçın, maçtan ÖNCE yazılmış "bugün 21.00'de" tipi maç önü haberi ana sayfada hiçbir yerde görünmez (kategorisinde durur)
  const startedGames = games.filter((g) => g.date && (g.state === 'in' || g.state === 'post' || Date.parse(g.date) < now));
  const startedPreview = (s: HStory) =>
    (s.preview || /#preview/.test(s.src)) && startedGames.some((g) => (s.src.includes(`gameId/${g.id}`) || mentions(s, g)) && Date.parse(s.date || '') < Date.parse(g.date));
  all = all.filter((s) => !startedPreview(s));
  const recent0 = all.filter((s) => s.img && age(s) < maxH * H);
  const worthy = (s: HStory) => heroWorthy({ title: s.title, lg: s.lg, flash: s.flash, match: s.match, preview: s.preview }, lang);

  const used = new Set<string>();
  const imgs = new Set<string>();
  const subj = new Set<string>();
  const hero: HStory[] = [];
  // aynı fotoğraf farklı boyutta (ör. BBC /879/ ve /1024/, ESPN 600x400 ve 1296x729) da aynı sayılır
const photoKey = (u: string) => { const n = String(u || '').split(/[?#]/)[0].split('/').pop()!.replace(/\.[a-z0-9]+$/i, '').replace(/_\d+x\d+.*$/, ''); return n.length >= 10 ? n : String(u || '').split(/[?#]/)[0]; };
const imgKey = (s: HStory) => photoKey(s.img || '');
  const toks: Set<string>[] = [];
  const longs = new Set<string>();
  const clubs = new Map<string, number>();
  // add: manşete ekler (görsel / konu tekrarı yoksa). group=true: aynı maç / takım grubu (konu tekrarına izin verilir)
  const add = (s: HStory | undefined, group = false, loose = false) => {
    if (!s || hero.length >= HERO_N || used.has(s.url)) return false;
    const k = imgKey(s);
    if (!k || imgs.has(k)) return false;
    const sj = subjects(s.title);
    if (!group && !loose && sj.some((w) => subj.has(w))) return false;
    const tk = titleTokens(s.title);
    if (!group && toks.some((t) => sameStory(t, tk))) return false;
    const lt = longToks(s.title);
    if (!group && lt.some((w) => longs.has(w))) return false;
    const b4 = big4Team(s.title);
    const ck = sportOf(s.lg) === 'football' ? b4 || clubKey(s.title) : '';
    // aynı kulüpten en fazla 1 haber (4 büyük: Türkçede 2) — maç grupları hariç
    if (!group && ck && (clubs.get(ck) || 0) >= (b4 && lang === 'tr' ? 2 : 1)) return false;
    toks.push(tk);
    lt.forEach((w) => longs.add(w));
    if (ck) clubs.set(ck, (clubs.get(ck) || 0) + 1);
    hero.push(s);
    used.add(s.url);
    imgs.add(k);
    sj.forEach((w) => subj.add(w));
    return true;
  };

  /* ---------- maçlar ---------- */
  // Geçiş saati: Türkçe sayfa Türkiye saatiyle 15:00; İngilizce sayfa Avrupa saatiyle 15:00 (kışın TR 17:00, yazın TR 16:00).
  // Geçişe kadar dünkü Avrupa maçları manşette; geçişten sonra bugünkü maçlar öne çıkar, dünküler alt manşete iner.
  const today = trDay(now);
  const cutOn = (day: string) => Date.parse(`${day}T15:00:00${lang === 'tr' ? '+03:00' : euOffset(day)}`);
  const nextDay = (day: string) => new Date(Date.parse(`${day}T12:00:00Z`) + 24 * H).toISOString().slice(0, 10);
  const evening = now >= cutOn(today);
  const cutAfter = (kickoff: number) => cutOn(nextDay(trDay(kickoff))); // maçın ertesi günü geçiş saati
  const euro = games.filter((g) => euroRank(g.lg || '') < 9);
  const kick = (g: ScoreItem) => Date.parse(g.date);
  // dünkü (manşette kalan) maçlar ve bugünkü maçlar
  const yGames = euro.filter((g) => g.state === 'post' && trDay(kick(g)) !== today && now < cutAfter(kick(g)));
  const tGames = euro.filter((g) => trDay(kick(g)) === today);
  // dünkü Türk takımı maçı (18:00'den sonra da 2 haberle kalır)
  const yesterdayAll = euro.filter((g) => g.state === 'post' && trDay(kick(g)) !== today && now - kick(g) < 40 * H);
  // süresi dolan maçlar: haberleri manşetten çıkar, alt manşete iner
  const expired = euro.filter((g) => g.state === 'post' && now >= cutAfter(kick(g)) && now - kick(g) < 72 * H);
  const isExpired = (s: HStory) => expired.some((g) => s.src.includes(`gameId/${g.id}`) || mentions(s, g));
  // 18:00'den önce yazılmış Avrupa kupası haberleri, bugünkü / dünkü (aktif) maçlarla ilgili değilse manşetten iner
  const lastCut = evening ? cutOn(today) : cutOn(today) - 24 * H;
  const activeTeams = [...tGames, ...yGames].flatMap((g) => (g.teams || []).map((t) => t.name));
  const oldEuro = (s: HStory) => ['ucl', 'uel', 'uecl'].includes(s.lg) && Date.parse(s.date || '') < lastCut && !activeTeams.some((n) => mentionsTeam(s, n));
  const recent = recent0.filter((s) => !isExpired(s) && !oldEuro(s));
  const isTr = (g: ScoreItem) => BIG4.test((g.teams || []).map((t) => t.name).join(' '));
  const bigG = (g: ScoreItem) => BIG_CLUBS.test((g.teams || []).map((t) => t.name).join(' '));
  const order = (a: ScoreItem, b: ScoreItem) => euroRank(a.lg || '') - euroRank(b.lg || '') || Number(bigG(b)) - Number(bigG(a)) || a.date.localeCompare(b.date);

  // bir maçın haberleri: önce sonuç (#final) / maç önü (#preview), yoksa iki takımın da geçtiği haber
  const gameStories = (g: ScoreItem, kind: 'final' | 'preview', from: HStory[] = recent) => {
    const own = from.filter((s) => s.src.includes(`gameId/${g.id}`));
    const exact = own.filter((s) => (kind === 'final' ? /#final/.test(s.src) : /#preview/.test(s.src)));
    const after = kind === 'final' ? (s: HStory) => Date.parse(s.date || '') > kick(g) + 90 * 60000 : (s: HStory) => Date.parse(s.date || '') < kick(g);
    const loose = from.filter((s) => !exact.includes(s) && mentions(s, g) && after(s));
    return [...exact, ...loose];
  };
  // bugünkü maç: bittiyse sonuç, oynanıyorsa / oynanacaksa maç önü
  const todayStories = (g: ScoreItem) => (g.state === 'post' ? [...gameStories(g, 'final'), ...gameStories(g, 'preview')] : gameStories(g, 'preview'));
  const teamStories = (g: ScoreItem, since: number, from: HStory[] = recent) => {
    const tm = (g.teams || []).map((t) => t.name).find((n) => BIG4.test(n || '')) || '';
    const key = big4Team(tm);
    return from.filter((s) => big4Team(s.title) === key && sportOf(s.lg) === 'football' && Date.parse(s.date || '') > since);
  };
  const pickGroup = (list: HStory[], n: number) => {
    // önce manşete uygun görselli olanlar; yoksa yine de maçın haberi girer
    // yalnızca manşete uygun fotoğraflı haberler; tek istisna maç sonucu haberi (maçın asıl haberi)
    const sorted = [...list.filter((s) => s.heroOk), ...list.filter((s) => !s.heroOk && /#final/.test(s.src))];
    let c = 0, generic = 0;
    const picked: Set<string>[] = [];
    for (const s of sorted) {
      if (c >= n) break;
      // aynı grupta: tek genel maç öncesi haberi; birbirine çok benzeyen iki haber yok
      if (GENERIC_PRE.test(s.title) && !/#preview/.test(s.src) && (generic >= 1 || sorted.some((x) => /#preview/.test(x.src)))) continue;
      const tk = titleTokens(s.title);
      if (picked.some((p) => sameStory(p, tk))) continue;
      if (add(s, true)) { c++; picked.push(tk); if (GENERIC_PRE.test(s.title) && !/#preview/.test(s.src)) generic++; }
    }
    return c;
  };
  // Türk takımının dünkü maçı: 1) sonuç, sonra maçta yaşananlar / maç sonu / röportaj
  const trResult = (g: ScoreItem, n: number) => {
    const from = recent0; // 18:00'den sonra da 4-5. sırada kalır
    pickGroup(gameStories(g, 'final', from).slice(0, 1), 1);
    const more = teamStories(g, kick(g) - 3 * H, from).filter((s) => !used.has(s.url));
    pickGroup([...more.filter((s) => INTERVIEW.test(s.title)), ...more], n - 1);
  };
  // Türk takımının bugünkü maçı
  const trToday = (g: ScoreItem, n: number) => pickGroup([...todayStories(g), ...teamStories(g, now - 30 * H)], n);

  const euroDay = yGames.length > 0 || tGames.length > 0;
  const trY = yesterdayAll.filter(isTr).sort(order);
  const trT = tGames.filter(isTr).sort(order);

  if (lang === 'tr' && euroDay) {
    if (!evening) {
      // 18:00'e kadar: 1-3 dünkü Türk takımı (sonuç, olaylar, röportaj) · 4-5 bugün oynayacak Türk takımı · sonra dünkü diğer maçlar (her maça 1)
      trY.filter((g) => yGames.includes(g)).forEach((g, i) => trResult(g, i === 0 ? 3 : 2));
      trT.forEach((g) => trToday(g, 2));
      for (const g of yGames.filter((g) => !isTr(g)).sort(order)) pickGroup(gameStories(g, 'final').slice(0, 2), 1);
    } else {
      // 18:00'den sonra: 1-3 bugün oynayan Türk takımı · 4-5 dünkü Türk takımının sonucu · sonra bugünkü diğer maçlar (her maça 1)
      trT.forEach((g, i) => trToday(g, i === 0 ? 3 : 2));
      trY.forEach((g) => trResult(g, 2));
      for (const g of tGames.filter((g) => !isTr(g)).sort(order)) pickGroup(todayStories(g).slice(0, 2), 1);
    }
  } else if (lang === 'en' && euroDay) {
    // 18:00'e kadar (TR): dünkü maçlar, her maça 1 · sonra: bugünkü maçlar, her maça 1
    const lim = country === 'US' ? 3 : 99; // ABD'den girenlere en fazla 3 Avrupa maçı; geri kalan yerler ABD sporlarına
    if (!evening) for (const g of yGames.sort(order).slice(0, lim)) pickGroup(gameStories(g, 'final').slice(0, 2), 1);
    else for (const g of tGames.sort(order).slice(0, lim)) pickGroup(todayStories(g).slice(0, 2), 1);
    // ardından Avrupa maçlarından flaş haber / röportaj (en fazla 3)
    let ex = 0;
    for (const s of recent.filter((s) => ['ucl', 'uel', 'uecl'].includes(s.lg) && s.heroOk && (s.flash || INTERVIEW.test(s.title)) && age(s) < 24 * H)) if (ex < (country === 'US' ? 1 : 3) && add(s)) ex++;
  }

  // Türkçe manşet: 4 büyük takımdan (GS, FB, BJK, TS) toplam 11 haber (takım başına en fazla 3, takımlar sırayla).
  // Haber yetmezse yer boş kalmaz: kalan yerleri aşağıdaki diğer kurallar doldurur.
  const BIG4_N = 11;
  const topUpBig4 = () => {
    if (lang !== 'tr') return;
    const names = ['galatasaray', 'fenerbahce', 'besiktas', 'trabzonspor'];
    const nBig = () => hero.filter((s) => big4Team(s.title)).length;
    const doneTr = games.filter((g) => g.state === 'post' && isTr(g));
    const oldPre = (s: HStory) => doneTr.some((g) => mentions(s, g) && Date.parse(s.date || '') < kick(g));
    const seen: Set<string>[] = hero.map((s) => titleTokens(s.title));
    for (let round = 0; round < 12 && nBig() < BIG4_N && hero.length < HERO_N; round++) {
      let any = false;
      for (const tm of names) {
        if (nBig() >= BIG4_N || hero.length >= HERO_N) break;
        if (hero.filter((s) => big4Team(s.title) === tm).length >= 3) continue;
        const s = recent.find((x) => !used.has(x.url) && x.heroOk && sportOf(x.lg) === 'football' && big4Team(x.title) === tm && !VARIANT.test(x.title) && !oldPre(x) && !seen.some((p) => sameStory(p, titleTokens(x.title))));
        if (s && add(s, true)) { seen.push(titleTokens(s.title)); any = true; }
      }
      if (!any) break;
    }
  };
  if (euroDay) topUpBig4();

  /* ---------- sabit sıralı bölümler (slot listesi) ---------- */
  const TENNIS = ['atp', 'wta', 'tennis'];
  const slotOk = (slot: string, s: HStory) => {
    const sp = sportOf(s.lg);
    if (slot === 'tennis') return TENNIS.includes(s.lg);
    if (slot === 'flashLeague') return s.flash && sp === 'football' && !['ucl', 'uel', 'uecl'].includes(s.lg) && worthy(s);
    if (slot === 'flashAny') return s.flash && (worthy(s) || ['boxing', 'mma'].includes(s.lg));
    if (slot === 'boxing') return ['boxing', 'mma'].includes(s.lg); // UFC / MMA de boks sayılır
    if (slot === 'nba') return s.lg === 'nba'; // yalnızca NBA (WNBA / kolej değil)
    if (slot === 'wnba') return s.lg === 'basketball' && /wnba/i.test(`${s.league} ${s.title}`);
    if (['pl', 'la', 'sa', 'bl', 'l1', 'ucl'].includes(slot)) return s.lg === slot && worthy(s);
    if (slot === 'bigLeague3') return ['bl', 'sa', 'l1'].includes(s.lg) && worthy(s);
    if (slot === 'motogp') return /moto ?gp/i.test(s.title) || s.lg === 'motogp';
    return sp === slot;
  };
  // her slot için sırayla bir haber seçer (uygun haber yoksa slot atlanır; boşluğu aşağıdaki genel doldurma kapatır)
  const fillSlots = (slots: string[]) => {
    const cand = recent.filter((s) => age(s) < 48 * H && !(sportOf(s.lg) === 'nba' && !s.flash && NBA_PREVIEW.test(s.title)));
    for (const slot of slots) {
      if (hero.length >= HERO_N) break;
      const list = cand.filter((s) => !used.has(s.url) && slotOk(slot, s));
      for (const s of list.filter((s) => s.heroOk)) { if (toks.some((t) => sameStory(t, titleTokens(s.title)))) continue; if (add(s, slot === 'pl' || slot === 'la')) break; } // aynı haberin ikinci kez girmesini önler // yalnızca manşete uygun fotoğraf (kelle / bulanık yok)
    }
  };

  if (euroDay) {
    // Avrupa günleri: TR: NBA, F1, boks, tenis, NBA, flaş · EN: NBA, NFL, F1, tenis, boks, NBA, kriket, NFL, flaş
    fillSlots(
      lang === 'tr'
        ? ['nba', 'f1', 'boxing', 'tennis', 'nba', 'flashLeague', 'flashAny']
        : country === 'US'
          ? ['nba', 'nfl', 'nhl', 'mlb', 'mls', 'mma', 'f1', 'golf', 'wnba', 'boxing', 'pl', 'la', 'nba', 'nfl', 'flashAny']
          : ['pl', 'la', 'bl', 'sa', 'l1', 'nba', 'boxing', 'nfl', 'f1', 'el', 'flashLeague', 'flashAny']
    );
  }

  if (lang === 'tr' && !euroDay) {
    /* LİG GÜNLERİ (Türkiye): 4 büyükten 8-11 haber, sonra sabit sıralı diğer ligler / sporlar.
       - Takımlar PUANLA sıralanır: maçı bugün olan / yeni biten +3..4, flaş haber +2, haber tazeliği
       - Maçı olan takım 4 haber, diğerleri 2'şer. Dünden kalan takım: biten gece 4 → ertesi sabah 3 → öğleden sonra 2 (normal)
       - DERBİ (iki büyük takım karşılaşıyor): ilk 4 manşet derbi (2 + 2, aynı haber tekrarı yok); kalan 4 yer diğer iki takım (2'şer) */
    const teams = ['galatasaray', 'fenerbahce', 'besiktas', 'trabzonspor'];
    const teamOf = (g: ScoreItem) => [...new Set((g.teams || []).map((t) => big4Team(t.name || '')).filter(Boolean))];
    const relevant = games.filter((g) => isTr(g) && (trDay(kick(g)) === today || (g.state === 'post' && now - kick(g) < 40 * H)));
    const lists = new Map<string, HStory[]>();
    // biten maçın, maçtan ÖNCE yazılmış haberi (iki takım da geçen maç önü) manşette kalmaz
    const finishedGames = relevant.filter((g) => g.state === 'post');
    const oldPreview = (s: HStory) => finishedGames.some((g) => mentions(s, g) && Date.parse(s.date || '') < kick(g));
    for (const tm of teams) lists.set(tm, recent.filter((s) => big4Team(s.title) === tm && !VARIANT.test(s.title) && s.heroOk && age(s) < 30 * H && sportOf(s.lg) === 'football' && !oldPreview(s)));
    const derby = relevant.find((g) => teamOf(g).length === 2 && g.state !== 'post' ? true : teamOf(g).length === 2 && now - kick(g) < 24 * H);
    const gameOfTeam = (tm: string) => relevant.find((g) => teamOf(g).includes(tm));
    const capOf2 = (tm: string) => {
      const g = gameOfTeam(tm);
      if (!g) return 2;
      if (g.state !== 'post') return 4; // bugün maçı var (ya da oynanıyor)
      const a = now - kick(g);
      return a < 12 * H ? 4 : a < 24 * H ? (nowH < 12 ? 3 : 2) : 2; // 4 → 3 → 2 (normal): maçın etkisi yavaşça kaybolur
    };
    const score = (tm: string) => {
      const g = gameOfTeam(tm);
      const L = lists.get(tm) || [];
      const flash = L.filter((x) => x.flash && age(x) < 6 * H).length;
      return (g ? (g.state !== 'post' ? 3 : now - kick(g) < 12 * H ? 4 : 1) : 0) + Math.min(flash, 2) * 2 + (L[0] ? Math.max(0, 6 - age(L[0]) / H) / 3 : 0);
    };
    const picked: Set<string>[] = [];
    // bir takımdan n haber (grup içi tekrar yok): aynı olayı anlatan benzer başlık alınmaz
    const addTeam = (tm: string, n: number) => {
      let c = 0;
      for (const s of (lists.get(tm) || []).slice()) {
        if (c >= n) break;
        const tk = titleTokens(s.title);
        if (used.has(s.url) || picked.some((p) => sameStory(p, tk))) continue;
        if (add(s, true)) { c++; picked.push(tk); }
      }
      return c;
    };
    let rest4 = teams;
    if (derby) {
      const [a, b] = teamOf(derby);
      // iki takımın haberleri dönüşümlü: 2 + 2
      for (let r = 0; r < 2; r++) { addTeam(a, 1); addTeam(b, 1); }
      rest4 = teams.filter((tm) => tm !== a && tm !== b);
    }
    for (const tm of [...rest4].sort((x, y) => score(y) - score(x))) addTeam(tm, derby ? 2 : capOf2(tm));
    topUpBig4();
    fillSlots(['pl', 'pl', 'nba', 'nba', 'la', 'la', 'boxing', 'nfl', 'bigLeague3', 'tennis', 'f1', 'motogp', 'flashAny']);
  }

  if (lang === 'en' && !euroDay) {
    /* İngilizce, Avrupa maçı olmayan günler.
       ABD'den girenler: NBA, NFL, NHL, MLB, MLS, UFC, F1, golf, WNBA, boks; günde bir Premier Lig / Şampiyonlar Ligi / LaLiga haberi.
       Diğer ülkeler: Premier Lig, LaLiga, Bundesliga, Serie A, Ligue 1, NBA, boks, NFL, F1, EuroLeague, flaş haber.
       Sezonu kapalı spordan haber yoksa o yer atlanır, sıradaki spor alır. */
    fillSlots(
      country === 'US'
        ? ['nba', 'nfl', 'nhl', 'mlb', 'mls', 'mma', 'f1', 'golf', 'wnba', 'boxing', 'ucl', 'pl', 'la', 'nba', 'nfl', 'nhl', 'flashAny']
        : ['pl', 'la', 'bl', 'sa', 'l1', 'nba', 'boxing', 'nfl', 'f1', 'el', 'pl', 'la', 'nba', 'bl', 'sa', 'l1', 'flashAny']
    );
  }

  /* ---------- kalan yerler: büyük liglerin büyük kulüpleri + NBA, F1, tenis, EuroLeague (EN: + NFL, kriket) ---------- */
  // manşette bir ligden en fazla 2 haber (Avrupa kupası günlerinde Şampiyonlar / Avrupa / Konferans Ligi'nde sınır yok). Genel 'football' / 'other' anahtarları sınırsız.
  const lgOk = (s: HStory) => ['football', 'other', 'basketball'].includes(s.lg) || (euroDay && ['ucl', 'uel', 'uecl'].includes(s.lg)) || hero.filter((h) => h.lg === s.lg).length < 2;
  const fillerOk = (s: HStory) =>
    s.heroOk && s.lg !== 'basketball' && worthy(s) && age(s) < (s.flash ? 24 : 30) * H && !(sportOf(s.lg) === 'nba' && !s.flash && NBA_PREVIEW.test(s.title));
  const pool = recent.filter((s) => !used.has(s.url) && fillerOk(s));
  const capOf = (sp: string) => (sp === 'football' ? 10 : sp === 'nba' || sp === 'nfl' || sp === 'cricket' ? 3 : 2);
  const perSport: Record<string, number> = {};
  hero.forEach((s) => { const sp = sportOf(s.lg); perSport[sp] = (perSport[sp] || 0) + 1; });
  // art arda kuralı: NBA / NFL en fazla 2 art arda, diğerleri tek
  const tail = () => {
    const a = hero[hero.length - 1], b = hero[hero.length - 2];
    return { last: a ? sportOf(a.lg) : '', run: a && b && sportOf(a.lg) === sportOf(b.lg) ? 2 : a ? 1 : 0 };
  };
  let guard = 0;
  while (hero.length < HERO_N && pool.length && guard++ < 400) {
    const { last, run } = tail();
    const i = pool.findIndex((s) => {
      const sp = sportOf(s.lg);
      if (!lgOk(s)) return false;
      if ((perSport[sp] || 0) >= capOf(sp)) return false;
      if (sp === last && sp !== 'football') return (sp === 'nba' || sp === 'nfl') && run < 2;
      return true;
    });
    if (i < 0) break;
    const [s] = pool.splice(i, 1);
    if (add(s)) perSport[sportOf(s.lg)] = (perSport[sportOf(s.lg)] || 0) + 1;
  }
  // hâlâ boş yer varsa: futbolda büyük kulüp haberleri (diğer sporlarda sınır aşılmaz)
  for (const s of recent.filter((s) => !used.has(s.url) && s.heroOk && worthy(s) && sportOf(s.lg) === 'football' && !oldEuro(s))) {
    if (hero.length >= HERO_N) break;
    if (!lgOk(s)) continue;
    add(s, false, true);
  }
  // yine boşsa: sınırı bir artırarak diğer sporlar (art arda kuralıyla)
  for (const s of recent.filter((s) => !used.has(s.url) && s.heroOk && worthy(s) && sportOf(s.lg) !== 'football')) {
    if (hero.length >= HERO_N) break;
    const sp = sportOf(s.lg);
    if (!lgOk(s)) continue;
    if ((perSport[sp] || 0) >= capOf(sp) + 1) continue;
    const { last, run } = tail();
    if (sp === last && !((sp === 'nba' || sp === 'nfl') && run < 2)) continue;
    if (add(s)) perSport[sp] = (perSport[sp] || 0) + 1;
  }
  // hâlâ boşsa: son 48 saatin kurala uyan, fotoğrafı manşete uygun haberleri (kelle / logo / bulanık fotoğraf manşete girmez)
  for (const s of recent.filter((s) => !used.has(s.url) && s.heroOk && worthy(s) && !(sportOf(s.lg) === 'nba' && !s.flash && NBA_PREVIEW.test(s.title)))) {
    if (hero.length >= HERO_N) break;
    const sp = sportOf(s.lg);
    if (!lgOk(s)) continue;
    if (sp !== 'football' && (perSport[sp] || 0) >= capOf(sp) + 1) continue;
    const { last, run } = tail();
    if (sp === last && sp !== 'football' && !((sp === 'nba' || sp === 'nfl') && run < 2)) continue;
    if (add(s, false, true)) perSport[sp] = (perSport[sp] || 0) + 1;
  }

  // son çare: manşet hâlâ doluysa dokunma; boşsa gerçek haberleri (önce fotoğrafı uygun olanlar) ekle — örnek (sahte) haber gösterilmez
  if (hero.length < HERO_N) {
    const pool2 = recent.filter((s) => !used.has(s.url) && !(sportOf(s.lg) === 'nba' && !s.flash && NBA_PREVIEW.test(s.title)));
    for (const s of [...pool2.filter((s) => s.heroOk), ...pool2.filter((s) => !s.heroOk)]) {
      if (hero.length >= HERO_N) break;
      add(s, false, true);
    }
  }

  // robot durduysa / yeni haber azsa: daha eski gerçek haberlerle de 20 manşete tamamla (en yeniler önce, fotoğrafı uygun olanlar önce)
  if (false) {
    const old = all.filter((s) => s.img && !used.has(s.url) && !junk(s) && !(sportOf(s.lg) === 'nba' && !s.flash && NBA_PREVIEW.test(s.title))).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    for (const s of [...old.filter((s) => s.heroOk), ...old.filter((s) => !s.heroOk)]) {
      if (hero.length >= HERO_N) break;
      add(s, false, true);
    }
  }

  /* ---------- alt manşet: manşetten düşenler önce (Avrupa sonuçları, 4 büyük, büyük kulüpler), sonra en yeniler ---------- */
  // oynanmış maçların maç önü haberleri alt manşete de girmez
  const finished = euro.filter((g) => g.state === 'post' && now - kick(g) < 72 * H);
  // bitmiş maçın maç öncesi haberi ve maç içi anlık haberleri (yazılma saatine değil içeriğe bakılır)
  const preOld = (s: HStory) =>
    finished.some((g) => (s.src.includes(`gameId/${g.id}`) || mentions(s, g)) && (/#preview|#ev-/.test(s.src) || PRE.test(s.title) || LIVE.test(s.title)) && Date.parse(s.date || '') < kick(g) + 8 * H);
  const rest = all.filter((s) => s.img && !used.has(s.url) && age(s) < 72 * H && !VARIANT.test(s.title) && !preOld(s) && !junk(s) && !(sportOf(s.lg) === 'nba' && !s.flash && NBA_PREVIEW.test(s.title))).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  // alt manşet: en yeni haberler önce (manşetten düşenler yeni haberler geldikçe aşağı kayar ve çıkar), son 36 saat;
  // fotoğrafı uygun olanlar; aynı kişi / aynı konu iki kez yok
  const subList: HStory[] = [];
  const subSubj = new Set<string>();
  const subToks: Set<string>[] = [];
  for (const s of rest.filter((s) => age(s) < 36 * H && s.heroOk !== false && worthy(s))) {
    if (subList.length >= SUB_N) break;
    if (imgs.has(imgKey(s))) continue;
    const sj = subjects(s.title), tk = titleTokens(s.title);
    if (sj.some((w) => subSubj.has(w)) || subToks.some((t) => sameStory(t, tk))) continue;
    subList.push(s); imgs.add(imgKey(s)); sj.forEach((w) => subSubj.add(w)); subToks.push(tk);
  }
  // alt manşet yalnızca son 36 saatin haberlerinden oluşur; eski haberlerle doldurulmaz (haber azsa liste kısa kalır)
  const sub = subList;
  return { hero, sub };
}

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

const HERO_N = 20;
const SUB_N = 20;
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
const PRE = /sahaya çıktı|değişiklikle|hedefliyor|istiyor|hazırlan|hazırlıklarını|maçına çıkıyor|sahaya çıkacak|karşılaşacak|ağırlayacak|deplasmanına|kadrosunu açıkladı|kadro|muhtemel 11|11'i|maç öncesi|maçı öncesi|öncesinde|sürdürmek|ilk 11|aim to|aims to|ahead of|preview|prepare|set to face|team news|line-?up|before (the )?(match|game|clash)|host|hosts|visit|travel/i;
const LIVE = /öne geçti|eşitledi|eşitleniyor|devam ediyor|ilk yarı|devre arası|golüyle|kırmızı kart gördü|takes? the lead|equalis|level at|half-?time|still (being )?played|goes? ahead/i;
// aynı takım grubunda tek "genel maç öncesi" haberi (neredeyse aynı iki haber yan yana gelmesin)
const GENERIC_PRE = /hedefliyor|hazırlıklarını tamamladı|hazırlanıyor|maçına çıkıyor|istiyor|sürdürmek|aim to|aims to|prepare|eyes? /i;
const INTERVIEW = /röportaj|açıklama|konuştu|dedi|tepki|olay|kavga|kırmızı|sevinç|soyunma|basın toplantısı|interview|said|says|reacts|reaction|fight|red card|post-match/i;

const low = (s: string) => s.toLocaleLowerCase('tr');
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

export function buildHeadline(lang: Lang, all: HStory[], games: ScoreItem[]): { hero: HStory[]; sub: HStory[] } {
  const now = Date.now();
  const nowH = trNow().getUTCHours();
  const age = (s: HStory) => now - Date.parse(s.date || '');
  // eskimiş içerik: maç içi anlık haberler (3 saatten eski) ve maçı oynanmış maç önü haberleri (10 saatten eski)
  const stale = (s: HStory) => (/#ev-/.test(s.src) && age(s) > 3 * H) || (/#preview/.test(s.src) && age(s) > 10 * H);
  all = all.filter((s) => !stale(s) && !junk(s));
  const recent0 = all.filter((s) => s.img && age(s) < 48 * H);
  const worthy = (s: HStory) => heroWorthy({ title: s.title, lg: s.lg, flash: s.flash, match: s.match, preview: s.preview }, lang);

  const used = new Set<string>();
  const imgs = new Set<string>();
  const subj = new Set<string>();
  const hero: HStory[] = [];
  const imgKey = (s: HStory) => (s.img || '').split(/[?#]/)[0];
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
    if (!evening) for (const g of yGames.sort(order)) pickGroup(gameStories(g, 'final').slice(0, 2), 1);
    else for (const g of tGames.sort(order)) pickGroup(todayStories(g).slice(0, 2), 1);
    // ardından Avrupa maçlarından flaş haber / röportaj (en fazla 3)
    let ex = 0;
    for (const s of recent.filter((s) => ['ucl', 'uel', 'uecl'].includes(s.lg) && s.heroOk && (s.flash || INTERVIEW.test(s.title)) && age(s) < 24 * H)) if (ex < 3 && add(s)) ex++;
  }

  /* ---------- Avrupa günlerinde son sıralar: sabit spor sırası ---------- */
  // TR: NBA, F1, boks, tenis, NBA, herhangi bir ligden flaş, serbest flaş
  // EN: NBA, NFL, F1, tenis, boks, NBA, kriket, NFL, herhangi bir ligden flaş, serbest flaş  (NBA kriketten önce)
  if (euroDay) {
    const TENNIS = ['atp', 'wta', 'tennis'];
    const slotOk = (slot: string, s: HStory) => {
      const sp = sportOf(s.lg);
      if (slot === 'tennis') return TENNIS.includes(s.lg);
      if (slot === 'flashLeague') return s.flash && sp === 'football' && !['ucl', 'uel', 'uecl'].includes(s.lg) && worthy(s);
      if (slot === 'flashAny') return s.flash && (worthy(s) || ['boxing', 'mma'].includes(s.lg));
      if (slot === 'nba') return s.lg === 'nba'; // yalnızca NBA (WNBA / kolej değil)
      return sp === slot;
    };
    const slots = lang === 'tr' ? ['nba', 'f1', 'boxing', 'tennis', 'nba', 'flashLeague', 'flashAny'] : ['nba', 'nfl', 'f1', 'tennis', 'boxing', 'nba', 'cricket', 'nfl', 'flashLeague', 'flashAny'];
    const cand = recent.filter((s) => age(s) < 48 * H && !(sportOf(s.lg) === 'nba' && !s.flash && NBA_PREVIEW.test(s.title)));
    for (const slot of slots) {
      if (hero.length >= HERO_N) break;
      const list = cand.filter((s) => !used.has(s.url) && slotOk(slot, s));
      for (const s of list.filter((s) => s.heroOk)) if (add(s)) break; // son sıralarda yalnızca manşete uygun fotoğraf (kelle / bulanık yok)
    }
  }

  if (lang === 'tr' && !euroDay) {
    // 4 büyük: her birinden 2 haber; o gün ya da dün maçı olan takımdan 4 (sıra: takımlar dönüşümlü)
    const leagueToday = games.filter((g) => isTr(g) && (trDay(Date.parse(g.date)) === trDay(now) || (g.state === 'post' && now - Date.parse(g.date) < 30 * H)));
    const teams = ['galatasaray', 'fenerbahce', 'besiktas', 'trabzonspor'];
    const cap = (tm: string) => (leagueToday.some((g) => big4Team((g.teams || []).map((t) => t.name).join(' ')) === tm) ? 4 : 2);
    const lists = teams.map((tm) => recent.filter((s) => big4Team(s.title) === tm && s.heroOk && age(s) < 30 * H && sportOf(s.lg) === 'football'));
    const cnt = teams.map(() => 0);
    for (let round = 0; round < 4; round++)
      teams.forEach((tm, i) => {
        while (cnt[i] < Math.min(cap(tm), round + 1) && lists[i].length) if (add(lists[i].shift()!, true)) cnt[i]++;
      });
  }

  /* ---------- kalan yerler: büyük liglerin büyük kulüpleri + NBA, F1, tenis, EuroLeague (EN: + NFL, kriket) ---------- */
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
    add(s, false, true);
  }
  // yine boşsa: sınırı bir artırarak diğer sporlar (art arda kuralıyla)
  for (const s of recent.filter((s) => !used.has(s.url) && s.heroOk && worthy(s) && sportOf(s.lg) !== 'football')) {
    if (hero.length >= HERO_N) break;
    const sp = sportOf(s.lg);
    if ((perSport[sp] || 0) >= capOf(sp) + 1) continue;
    const { last, run } = tail();
    if (sp === last && !((sp === 'nba' || sp === 'nfl') && run < 2)) continue;
    if (add(s)) perSport[sp] = (perSport[sp] || 0) + 1;
  }
  // hâlâ boşsa: son 48 saatin kurala uyan, fotoğrafı manşete uygun haberleri (kelle / logo / bulanık fotoğraf manşete girmez)
  for (const s of recent.filter((s) => !used.has(s.url) && s.heroOk && worthy(s) && !(sportOf(s.lg) === 'nba' && !s.flash && NBA_PREVIEW.test(s.title)))) {
    if (hero.length >= HERO_N) break;
    const sp = sportOf(s.lg);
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
  if (hero.length < HERO_N) {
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
  const rest = all.filter((s) => s.img && !used.has(s.url) && age(s) < 72 * H && !preOld(s) && !junk(s) && !(sportOf(s.lg) === 'nba' && !s.flash && NBA_PREVIEW.test(s.title))).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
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
  // alt manşet boş kalırsa: son 72 saatin diğer gerçek haberleri (önce fotoğrafı uygun olanlar)
  if (subList.length < SUB_N) {
    for (const s of [...rest.filter((s) => s.heroOk), ...rest.filter((s) => !s.heroOk)]) {
      if (subList.length >= SUB_N) break;
      if (imgs.has(imgKey(s)) || subList.includes(s)) continue;
      const tk = titleTokens(s.title);
      if (subToks.some((t) => sameStory(t, tk))) continue;
      subList.push(s); imgs.add(imgKey(s)); subToks.push(tk);
    }
  }
  const sub = subList;
  return { hero, sub };
}

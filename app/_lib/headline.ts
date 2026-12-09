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
/* maçın sonucu ertesi gün öğlen 12:00'ye (TR) kadar manşette kalır */
const noonAfter = (kickoff: number) => Date.parse(`${trDay(kickoff + 6 * H)}T12:00:00+03:00`) + (trDay(kickoff + 6 * H) === trDay(kickoff) ? 24 * H : 0);

const euroRank = (lg: string) => (/champions|şampiyonlar/i.test(lg) ? 0 : /europa league|avrupa ligi/i.test(lg) ? 1 : /conference|konferans/i.test(lg) ? 2 : 9);
const sportOf = (lg: string) => (['pl', 'ucl', 'uel', 'uecl', 'la', 'sa', 'bl', 'l1', 'sl', 'po', 'ne', 'football'].includes(lg) ? 'football' : lg === 'basketball' ? 'nba' : lg);
// manşete ve alt manşete hiç girmeyen içerik: fantezi / bahis listeleri
const JUNK = /fantasy|fantezi|rankings|leaderboard|xFP|DFS|H2H|\bRoto\b|betting|odds|picks|predictions|mock draft|power rankings|sıralama listesi/i;
const junk = (s: { title: string; src: string }) => JUNK.test(s.title) || /fantasy|betting|odds|picks/i.test(s.src);
const NBA_PREVIEW = /(aim to|aims to|host|hosts|visit|visits|seek|seeks|face|faces|look to|looks to|preview|showdown|ahead of|vs\.?|odds|prediction|pick)\b/i;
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
  const recent0 = all.filter((s) => s.img && age(s) < 48 * H && !junk(s));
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
  const euro = games.filter((g) => euroRank(g.lg || '') < 9);
  const post = euro.filter((g) => g.state === 'post' && now < noonAfter(Date.parse(g.date)) && now - Date.parse(g.date) < 36 * H);
  const todayGames = euro.filter((g) => g.state !== 'post' && trDay(Date.parse(g.date)) === trDay(now));
  const afternoon = nowH >= 12;
  // süresi dolan Avrupa maçları (ertesi gün öğlen 12:00 geçti): bunların haberleri manşetten çıkar, alt manşete iner
  const expired = euro.filter((g) => g.state === 'post' && now >= noonAfter(Date.parse(g.date)) && now - Date.parse(g.date) < 60 * H);
  const isExpired = (s: HStory) => expired.some((g) => s.src.includes(`gameId/${g.id}`) || mentions(s, g));
  // Avrupa kupası haberleri: öğlen 12:00'den önce yazılanlar (TR saati) öğlenden sonra manşetten iner — o akşam oynayacak takımların haberleri hariç
  const lastNoon = Date.parse(`${trDay(now)}T12:00:00+03:00`) - (afternoon ? 0 : 24 * H);
  const tonightTeams = euro.filter((g) => g.state !== 'post' && trDay(Date.parse(g.date)) === trDay(now)).flatMap((g) => (g.teams || []).map((t) => t.name));
  const oldEuro = (s: HStory) => ['ucl', 'uel', 'uecl'].includes(s.lg) && Date.parse(s.date || '') < lastNoon && !tonightTeams.some((n) => mentionsTeam(s, n)) && !post.some((g) => s.src.includes(`gameId/${g.id}`) || mentions(s, g));
  const recent = recent0.filter((s) => !isExpired(s) && !oldEuro(s));
  const isTr = (g: ScoreItem) => BIG4.test((g.teams || []).map((t) => t.name).join(' '));
  const bigG = (g: ScoreItem) => BIG_CLUBS.test((g.teams || []).map((t) => t.name).join(' '));
  const order = (a: ScoreItem, b: ScoreItem) => euroRank(a.lg || '') - euroRank(b.lg || '') || Number(bigG(b)) - Number(bigG(a)) || a.date.localeCompare(b.date);

  // bir maçın haberleri: önce sonuç (#final) / maç önü (#preview), yoksa iki takımın da geçtiği haber
  const gameStories = (g: ScoreItem, kind: 'final' | 'preview') => {
    const own = recent.filter((s) => s.src.includes(`gameId/${g.id}`));
    const exact = own.filter((s) => (kind === 'final' ? /#final/.test(s.src) : /#preview/.test(s.src)));
    const after = kind === 'final' ? (s: HStory) => Date.parse(s.date || '') > Date.parse(g.date) + 90 * 60000 : (s: HStory) => Date.parse(s.date || '') < Date.parse(g.date);
    const loose = recent.filter((s) => !exact.includes(s) && mentions(s, g) && after(s));
    return [...exact, ...loose];
  };
  const teamStories = (g: ScoreItem, since: number) => {
    const tm = (g.teams || []).map((t) => t.name).find((n) => BIG4.test(n || '')) || '';
    const key = big4Team(tm);
    return recent.filter((s) => big4Team(s.title) === key && Date.parse(s.date || '') > since);
  };
  const pickGroup = (list: HStory[], n: number) => {
    // önce manşete uygun görselli olanlar; yoksa yine de maçın haberi girer
    const sorted = [...list.filter((s) => s.heroOk), ...list.filter((s) => !s.heroOk)];
    let c = 0;
    for (const s of sorted) if (c < n && add(s, true)) c++;
    return c;
  };

  const trYesterday = post.filter(isTr).sort(order)[0];
  const trTonightAll = todayGames.filter(isTr).sort(order);
  const trTonight = trTonightAll[0];
  const euroDay = post.length > 0 || todayGames.length > 0;

  if (lang === 'tr' && euroDay) {
    // 1) dün akşam oynayan Türk takımı (öğlene kadar): sonuç + 2 olay / röportaj
    if (trYesterday && !(afternoon && trTonight)) {
      const res = gameStories(trYesterday, 'final');
      pickGroup(res.slice(0, 1), 1);
      const more = teamStories(trYesterday, Date.parse(trYesterday.date) - 3 * H).filter((s) => !used.has(s.url));
      pickGroup([...more.filter((s) => INTERVIEW.test(s.title)), ...more], 2);
    }
    // 1b) öğlenden sonra: bu akşam oynayacak Türk takımları en üstte (ilki 3, diğerleri 2 haber)
    if (trTonight && (afternoon || !trYesterday)) trTonightAll.forEach((g, i) => pickGroup([...gameStories(g, 'preview'), ...teamStories(g, now - 30 * H)], i === 0 ? 3 : 2));
    // 2) Avrupa'daki diğer maçların sonuçları (her maça bir manşet)
    for (const g of post.filter((g) => g !== trYesterday).sort(order)) pickGroup(gameStories(g, 'final').slice(0, 2), 1);
    // 2b) sabah: bu akşam oynayacak Türk takımının 2 haberi sonuçlardan sonra
    if (trTonight && !afternoon && trYesterday) trTonightAll.forEach((g) => pickGroup([...gameStories(g, 'preview'), ...teamStories(g, now - 30 * H)], 2));
    // 3) öğlenden sonra: akşamki maçların maç önü haberleri
    if (afternoon) for (const g of todayGames.filter((g) => !trTonightAll.includes(g)).sort(order)) pickGroup(gameStories(g, 'preview').slice(0, 1), 1);
    // 4) Avrupa'dan öne çıkan diğer haberler (olay, röportaj) — en fazla 3
    let ex = 0;
    for (const s of recent.filter((s) => ['ucl', 'uel', 'uecl'].includes(s.lg) && s.heroOk && worthy(s) && age(s) < 20 * H)) if (ex < 3 && add(s)) ex++;
    // 5) Avrupa'da maçı olmayan 4 büyük takım: gündemdeki 1 haber
    for (const tm of ['galatasaray', 'fenerbahce', 'besiktas', 'trabzonspor']) {
      if ([...post, ...todayGames].some((g) => big4Team((g.teams || []).map((t) => t.name).join(' ')) === tm)) continue;
      add(recent.find((s) => big4Team(s.title) === tm && s.heroOk && age(s) < 24 * H && sportOf(s.lg) === 'football' && !used.has(s.url)));
    }
  } else if (lang === 'en' && euroDay) {
    for (const g of post.sort(order)) pickGroup(gameStories(g, 'final').slice(0, 2), 1);
    if (afternoon || post.length === 0) for (const g of todayGames.sort(order)) pickGroup(gameStories(g, 'preview').slice(0, 1), 1);
    let ex = 0;
    for (const s of recent.filter((s) => ['ucl', 'uel', 'uecl'].includes(s.lg) && s.heroOk && worthy(s) && (s.flash || INTERVIEW.test(s.title)) && age(s) < 20 * H)) if (ex < 4 && add(s)) ex++;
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
    s.heroOk && worthy(s) && age(s) < (s.flash ? 24 : 30) * H && !(sportOf(s.lg) === 'nba' && !s.flash && NBA_PREVIEW.test(s.title));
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
  // son çare: fotoğrafı manşet kalitesinde olmasa da kurala uyan haberler (manşet 20'yi bulsun)
  for (const s of recent.filter((s) => !used.has(s.url) && !s.heroOk && worthy(s) && age(s) < 30 * H && !(sportOf(s.lg) === 'nba' && !s.flash && NBA_PREVIEW.test(s.title)))) {
    if (hero.length >= HERO_N) break;
    const sp = sportOf(s.lg);
    if (sp !== 'football' && (perSport[sp] || 0) >= capOf(sp) + 1) continue;
    const { last, run } = tail();
    if (sp === last && sp !== 'football' && !((sp === 'nba' || sp === 'nfl') && run < 2)) continue;
    if (add(s, false, true)) perSport[sp] = (perSport[sp] || 0) + 1;
  }

  // hâlâ boşsa: son 48 saatin kurala uyan haberleri (dünkü Avrupa sonuçları hariç — onlar alt manşette)
  for (const s of recent.filter((s) => !used.has(s.url) && worthy(s) && !(sportOf(s.lg) === 'nba' && !s.flash && NBA_PREVIEW.test(s.title)))) {
    if (hero.length >= HERO_N) break;
    const sp = sportOf(s.lg);
    if (sp !== 'football' && (perSport[sp] || 0) >= capOf(sp) + 1) continue;
    const { last, run } = tail();
    if (sp === last && sp !== 'football' && !((sp === 'nba' || sp === 'nfl') && run < 2)) continue;
    if (add(s, false, true)) perSport[sp] = (perSport[sp] || 0) + 1;
  }

  /* ---------- alt manşet: manşetten düşenler önce (Avrupa sonuçları, 4 büyük, büyük kulüpler), sonra en yeniler ---------- */
  const rest = all.filter((s) => s.img && !used.has(s.url) && age(s) < 72 * H && !junk(s) && !(sportOf(s.lg) === 'nba' && !s.flash && NBA_PREVIEW.test(s.title))).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const dropped = rest.filter((s) => worthy(s) && age(s) < 48 * H);
  const sub = [...dropped, ...rest.filter((s) => !dropped.includes(s))].filter((s, i, a) => a.indexOf(s) === i && !imgs.has(imgKey(s))).slice(0, SUB_N);
  return { hero, sub };
}

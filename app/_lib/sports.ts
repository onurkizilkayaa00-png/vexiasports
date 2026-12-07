// Branş sayfaları (/sport/<slug>) için veri: haberler (ESPN, BBC Sport, Google News), skorlar (ESPN) ve Shorts (YouTube).
// Hepsi ücretsiz ve anahtarsız kaynaklardır; sunucuda alınır ve önbelleğe konur. Bir kaynak çalışmazsa diğerleriyle devam edilir.

const SITE = 'https://site.api.espn.com/apis/site/v2/sports';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

export type Branch = {
  slug: string;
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

export const BRANCHES: Branch[] = [
  { slug: 'football', name: 'Football', short: 'Football', href: '/football', espn: ['soccer/eng.1', 'soccer/fifa.world'], bbc: ['football'], yt: [Y.premierleague, Y.ESPNFC, Y.UEFA, Y.LaLiga, Y.Bundesliga, Y.seriea, Y.Ligue1, Y.FIFA, Y.f433, Y.CBSSportsGolazo], color: '#0f7a3a' },
  { slug: 'american-football', name: 'American Football', short: 'NFL', espn: ['football/nfl', 'football/college-football'], bbc: ['american-football'], yt: [Y.NFL, Y.NFLNetwork, Y.NFLonFOX, Y.NFLFilms, Y.CBSSports, Y.FoxSports, Y.espn, Y.BleacherReport], color: '#013369' },
  { slug: 'basketball', name: 'Basketball', short: 'Basketball', espn: ['basketball/nba', 'basketball/wnba', 'basketball/mens-college-basketball'], bbc: ['basketball'], yt: [Y.NBA, Y.houseofhighlights, Y.EuroLeague, Y.FIBA, Y.WNBA, Y.BleacherReport, Y.espn], color: '#c9082a' },
  { slug: 'baseball', name: 'Baseball', short: 'MLB', espn: ['baseball/mlb'], yt: [Y.MLB, Y.MLBNetwork, Y.JomboyMedia, Y.espn, Y.FoxSports], color: '#041e42' },
  { slug: 'hockey', name: 'Ice & Field Hockey', short: 'Hockey', espn: ['hockey/nhl'], gn: 'field hockey FIH', yt: [Y.NHL, Y.NHLNetwork, Y.FIHockey, Y.espn], color: '#111827' },
  { slug: 'cricket', name: 'Cricket', short: 'Cricket', bbc: ['cricket'], gn: 'cricket ICC', yt: [Y.ICC, Y.cricketcomau, Y.SkySportsCricket], color: '#1b5e20' },
  { slug: 'tennis', name: 'Tennis', short: 'Tennis', espn: ['tennis/atp', 'tennis/wta'], bbc: ['tennis'], yt: [Y.ATPTour, Y.WTA, Y.usopen, Y.rolandgarros, Y.Wimbledon, Y.tennischannel], color: '#4d7c0f' },
  { slug: 'boxing', name: 'Boxing', short: 'Boxing', bbc: ['boxing'], yt: [Y.MatchroomBoxing, Y.TopRank, Y.DAZNBoxing, Y.Queensberry, Y.PBC, Y.SkySportsBoxing], color: '#7f1d1d' },
  { slug: 'motor-racing', name: 'Formula 1 & Motor Racing', short: 'F1', espn: ['racing/f1', 'racing/irl'], bbc: ['formula1', 'motorsport'], yt: [Y.Formula1, Y.SkySportsF1, Y.MotoGP, Y.NASCAR, Y.INDYCAR, Y.WRC, Y.FIAWEC], color: '#e10600' },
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
export const branchBySlug = (slug: string) => BRANCHES.find((b) => b.slug === slug);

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
    return t ? JSON.parse(t) : null;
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
      title: a.headline || '', desc: a.description || '', url: a.links?.web?.href || '',
      img: a.images?.find((i: any) => i.width >= 500)?.url || a.images?.[0]?.url, date: a.published, source: 'ESPN',
    }))
    .filter((s: Story) => s.title && s.url);
}
async function bbcNews(section: string): Promise<Story[]> {
  const x = await getText(`https://feeds.bbci.co.uk/sport/${section}/rss.xml`, 1800);
  if (!x) return [];
  return (x.match(/<item>[\s\S]*?<\/item>/g) || []).map((it) => ({
    title: tag(it, 'title'), desc: tag(it, 'description'), url: tag(it, 'link'),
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
    return { title: src && t.endsWith(` - ${src}`) ? t.slice(0, -(src.length + 3)) : t, desc: '', url: tag(it, 'link'), date: tag(it, 'pubDate'), source: src || 'News' };
  }).filter((s) => s.title && s.url);
}

export async function branchNews(b: Branch): Promise<Story[]> {
  const lists = await Promise.all([
    ...(b.espn || []).map(espnNews),
    ...(b.bbc || []).map(bbcNews),
    ...(b.gn ? [googleNews(b.gn)] : []),
  ]);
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
  return out.sort((a, b) => t(b) - t(a)).slice(0, 40);
}

/* ---------- skorlar (ESPN'in takım sporları) ---------- */
export type ScoreItem = {
  id: string; lg: string; state: 'pre' | 'in' | 'post'; detail: string; date: string; name?: string;
  teams?: { name: string; abbr: string; logo?: string; score?: string; win?: boolean }[];
};
export async function branchScores(b: Branch): Promise<ScoreItem[]> {
  const lists = await Promise.all(
    (b.espn || []).filter((p) => !p.startsWith('soccer/')).map(async (p): Promise<ScoreItem[]> => {
      const d = await getJson(`${SITE}/${p}/scoreboard`, 300);
      const lg = d?.leagues?.[0]?.abbreviation || p.split('/')[1].toUpperCase();
      return (d?.events || []).map((e: any): ScoreItem => {
        const c = e.competitions?.[0] || {};
        const st = e.status?.type || c.status?.type || {};
        const two = (c.competitors || []).length === 2 && (c.competitors[0]?.team || c.competitors[0]?.athlete);
        return {
          id: String(e.id), lg, date: e.date, state: st.state === 'in' ? 'in' : st.state === 'post' ? 'post' : 'pre', detail: st.shortDetail || st.detail || '',
          name: two ? undefined : e.name || e.shortName,
          teams: two
            ? [...c.competitors].sort((x: any) => (x.homeAway === 'away' ? -1 : 1)).map((x: any) => ({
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
  return lists.flat().sort((a, b) => order[a.state] - order[b.state] || a.date.localeCompare(b.date)).slice(0, 16);
}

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
export async function branchShorts(b: Branch, max = 50): Promise<Short[]> {
  const lists = await Promise.all(b.yt.slice(0, 10).map(channelShorts));
  // Kanal başına en fazla 5; kanal sayısı azsa kalan yer, aynı kanalların sıradaki videolarıyla dolar
  const per = Math.max(5, Math.ceil(max / Math.max(1, lists.filter((l) => l.length).length)));
  const out: Short[] = [];
  for (let i = 0; i < per && out.length < max; i++)
    for (const l of lists) if (l[i] && out.length < max) out.push(l[i]);
  return out;
}

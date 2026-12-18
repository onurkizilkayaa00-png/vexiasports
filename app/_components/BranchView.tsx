// Branş / alt kategori sayfası şablonu (tüm branşlar aynı düzen): üst bant, skorlar, manşet + haberler,
// sağda puan durumu / sıralama (lig seçmeli), 50 Shorts, diğer haberler, alt kategoriler, alt bilgi.
/* eslint-disable @next/next/no-img-element */
import { oneSentence } from '@/app/_lib/text';
import SportsHeader, { type MenuGroup, type NavItem } from '@/app/_components/SportsHeader';
import SportsFooter from '@/app/_components/SportsFooter';
import ShortsRail from '@/app/_components/ShortsRail';
import StandingsBox from '@/app/_components/StandingsBox';
import AutoFill from '@/app/_components/AutoFill';
import MatchBox from '@/app/_components/MatchBox';
import { THEME_BOOT } from '@/app/_lib/theme';
import { LangProvider } from '@/app/_components/Lang';
import HeroSlider from '@/app/_components/HeroSlider';
import { lp, tr, type Lang } from '@/app/_lib/i18n';
import { BRANCH_LGS, latestNews, newsPath, revFor, sameStory, titleTokens } from '@/app/_lib/news';
import {
  ALL_BRANCHES, BRANCHES, branchBySlug, branchHref, branchNews, branchScores, branchShorts, compHref, compNews, compOf, leadersFor, leagueLogo, leagueLogoLight, scoresFor, tableFor, todayScoresFor,
  type Branch, type Comp, type Story, type Table,
} from '@/app/_lib/sports';

/* Branş içinde ligi tek bir robot anahtarına bağlı olmayan alt kategoriler: haber başlığında / özetinde / lig adında bu ifade geçmelidir */
const COMP_RE: Record<string, RegExp> = {
  wnba: /\bwnba\b/i,
  ncaa: /\bncaa\b|college basketball|march madness/i,
  'college-football': /college football|\bncaa football\b|\bcfp\b|college football playoff|heisman/i,
  wta: /\bwta\b|women'?s tennis/i,
  nascar: /\bnascar\b/i,
  indycar: /\bindy ?car\b|indy 500|indianapolis 500/i,
  'six-nations': /six nations/i,
  premiership: /premiership/i,
  urc: /\burc\b|united rugby championship/i,
  'super-rugby': /super rugby/i,
  nrl: /\bnrl\b|rugby league/i,
  'pga-tour': /\bpga\b/i,
  lpga: /\blpga\b/i,
  'dp-world-tour': /dp world tour|european tour|race to dubai/i,
  'world-cup': /world cup/i,
  mls: /\bmls\b|major league soccer/i,
};

const LEAGUE_PAGES: NavItem[] = [
  { name: 'Premier League', href: '/premier-league' }, { name: 'LaLiga', href: '/laliga' }, { name: 'Serie A', href: '/seria' }, { name: 'Bundesliga', href: '/bundesliga' },
  { name: 'Ligue 1', href: '/ligue1' }, { name: 'Süper Lig', href: '/turkish-super-league' }, { name: 'Champions League', href: '/championsleague' }, { name: 'NBA', href: '/nba' },
];

const ago = (d?: string, LANG: Lang = 'en') => {
  const t = d ? Date.parse(d) : NaN;
  if (!t) return '';
  const m = Math.max(1, Math.round((Date.now() - t) / 60000));
  if (LANG === 'tr') return m < 60 ? `${m} dk önce` : m < 1440 ? `${Math.round(m / 60)} sa önce` : `${Math.round(m / 1440)} gün önce`;
  return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
};
function Card({ s, big, color, label, lang = 'en' }: { s: Story; big?: boolean; color: string; label: string; lang?: Lang }) {
  return (
    <a className={'cd' + (big ? ' big' : '')} href={s.url} target="_blank" rel="noopener nofollow">
      <span className="im" style={{ background: `linear-gradient(135deg, ${color}, #08090c)` }}>
        {s.img ? <img src={s.img} alt="" loading={big ? 'eager' : 'lazy'} /> : <i>{label}</i>}
        {big && (
          <span className="ov">
            <small>{label}</small>
            <b>{s.title}</b>
            {s.desc && <em>{oneSentence(s.desc)}</em>}
          </span>
        )}
      </span>
      {!big && (
        <span className="tx">
          <small>{s.source}{s.date ? ` · ${ago(s.date, lang)}` : ''}</small>
          <b>{s.title}</b>
        </span>
      )}
    </a>
  );
}

export default async function BranchView({ b, c, lang = 'en' }: { b: Branch; c?: Comp; lang?: Lang }) {
  const t = (x: string) => tr(lang, x);
  const L = (h: string) => lp(lang, h);
  const comps = b.comps || [];
  const extra = (b.extraTables || []).map(([bs, cs]) => { const bb = branchBySlug(bs); return bb && compOf(bb, cs); }).filter(Boolean) as Comp[];
  /* alt kategori sayfasında yalnızca kendi tablosu (başka ligin tablosu gösterilmez) */
  const tableComps = c ? (c.table ? [c] : []) : [...comps.filter((x) => x.table), ...extra];
  const lgPath = c ? c.espn || (c.table && 'p' in c.table && c.table.k === 'std' ? c.table.p : undefined) : undefined;
  const PATH_LG: Record<string, string> = { 'soccer/eng.1': 'pl', 'soccer/esp.1': 'la', 'soccer/ita.1': 'sa', 'soccer/ger.1': 'bl', 'soccer/fra.1': 'l1', 'soccer/tur.1': 'sl', 'soccer/por.1': 'po', 'soccer/ned.1': 'ne', 'soccer/uefa.champions': 'ucl', 'soccer/uefa.europa': 'uel', 'soccer/uefa.europa.conf': 'uecl', 'basketball/nba': 'nba', 'football/nfl': 'nfl', 'racing/f1': 'f1', 'tennis/atp': 'atp', 'baseball/mlb': 'mlb', 'hockey/nhl': 'nhl', 'mma/ufc': 'mma' };
  const ownLgs = c ? (c.espn && PATH_LG[c.espn] ? [PATH_LG[c.espn]] : BRANCH_LGS[b.slug]) : BRANCH_LGS[b.slug];
  const [extNews, own, scores, shorts, tablesRaw, badgeLogo, navLogos, leadRaw, badgeLight, navLight] = await Promise.all([
    Promise.resolve([] as { title: string; desc: string; url: string; img?: string; date?: string; source: string }[]),
    ownLgs ? latestNews(lang, 30, ownLgs, revFor(ownLgs)) : Promise.resolve([]),
    c ? (c.espn ? todayScoresFor([c.espn]) : Promise.resolve([])) : branchScores(b),
    branchShorts(b, 50, c?.kw),
    Promise.all(tableComps.slice(0, 12).map(tableFor)),
    c ? leagueLogo(c.espn || (c.table && 'p' in c.table && c.table.k === 'std' ? c.table.p : undefined)) : Promise.resolve(undefined),
    Promise.all(comps.map((x) => leagueLogo(x.espn))),
    Promise.all(tableComps.slice(0, c ? 1 : 8).map(leadersFor)),
    leagueLogoLight(lgPath),
    Promise.all(comps.map((x) => leagueLogoLight(x.espn))),
  ]);
  // sitenin kendi haberleri (robot) önce; dış kaynaklılardan aynı olayı anlatanlar çıkarılır
  // Basketbol sayfası: NBA ağırlıklı; EuroLeague varsa eklenir; tek WNBA; kolej basketbolu yok
  const ownRows = !c && b.slug === 'basketball'
    ? (() => {
        const L = own.filter((r) => r.image);
        const nba = L.filter((r) => r.lg === 'nba'), el = L.filter((r) => r.lg === 'el'), w = L.filter((r) => r.lg === 'basketball' && /wnba/i.test(`${r.league} ${r.title} ${r.summary}`));
        return [...nba.slice(0, 4), ...el.slice(0, 2), ...w.slice(0, 1), ...nba.slice(4)];
      })()
    : own;
  // alt kategori sayfasında (WNBA, NASCAR, WTA ...) yalnızca o kategoriyle ilgili haberler kalır
  const rel = c ? COMP_RE[c.slug] : undefined;
  const relRows = rel ? ownRows.filter((r) => rel.test(`${r.title} ${r.summary} ${r.league || ''}`)) : ownRows;
  const ownStories = relRows.filter((r) => r.image).map((r) => ({ title: r.title, desc: r.summary, url: newsPath(lang, r.slug), img: r.image, date: r.published_at, source: 'Vexia Sports' }));
  const seenT = ownStories.map((x) => titleTokens(x.title));
  // yalnızca sitenin kendi haberleri (başka sitelere bağlantı yok)
  void seenT; void extNews; void sameStory;
  const news = ownStories;
  const leaders = leadRaw.filter(Boolean) as Table[];
  const tables = tablesRaw.filter(Boolean) as Table[];
  const trn = (x: string) => x;
  const label = c ? t(c.name) : trn(b.name);
  const badge = c ? c.name : b.name.length > 14 ? b.short : b.name;
  const withImg = news.filter((n) => n.img);
  const lead = withImg[0] || news[0];
  const top = news.filter((n) => n !== lead).slice(0, 6);
  const after = news.filter((n) => n !== lead && !top.includes(n));
  /* önce alttaki 3 blok (15 haber) ayrılır, kalanı sağ sütun uzunsa sol tarafı doldurur */
  const rest = after.slice(0, 15);
  const fill = after.slice(15, 27);
  /* ana sayfadaki gibi 5'li bloklar: 1 büyük + 4 küçük, sırayla sağ/sol yer değiştirir */
  const blocks: Story[][] = [];
  for (let i = 0; i + 5 <= rest.length && blocks.length < 3; i += 5) blocks.push(rest.slice(i, i + 5));
  const tail: Story[] = [];

  const nav: NavItem[] = [
    ...(c ? [{ name: lang === 'tr' ? `Tüm ${t(b.short)}` : `All ${b.short}`, href: branchHref(b) }] : []),
    ...comps.map((x, i) => ({ name: x.name, href: compHref(b, x), logo: navLogos[i], logoLight: navLight[i], on: c?.slug === x.slug })),
  ];
  const menu: MenuGroup[] = [
    ...(comps.length ? [{ title: b.name, items: comps.map((x) => ({ name: x.name, href: compHref(b, x), on: c?.slug === x.slug })) }] : []),
    { title: 'Leagues', items: LEAGUE_PAGES },
    { title: 'Sports', items: BRANCHES.map((x) => ({ name: x.name, href: branchHref(x), on: x.slug === b.slug })) },
  ];

  return (
    <LangProvider lang={lang}>
    <div className="vsp" data-vx-root style={{ ['--bc' as string]: b.color }}>
      <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      <style>{CSS}</style>
      <SportsHeader badge={badge} badgeLogo={badgeLogo} badgeLogoLight={badgeLight} badgeHref={c ? compHref(b, c) : branchHref(b)} nav={nav} menu={menu} />


      <main className="w">
        <div className={'mg' + (tables.length || leaders.length ? '' : ' one')}>
          <div className="lf">
            {lead ? (
              <>
                {/* telefonda: ana sayfadaki gibi manşet slider'ı (5 haber) */}
                <div className="hsm"><HeroSlider items={[lead, ...top.filter((x) => x.img)].slice(0, 5).map((x) => ({ title: x.title, url: x.url, img: x.img, tag: label }))} /></div>
                <Card s={lead} big color={b.color} label={label} lang={lang} />
                {/* maç programı manşetin altında (ana sayfadaki gibi) */}
                {scores.length > 0 && <div className="mbl"><MatchBox games={scores} /></div>}
                <div className="ng2">{top.map((s) => <Card key={s.url} s={s} color={b.color} label={label} lang={lang} />)}</div>
                {fill.length > 0 && (
                  <AutoFill target=".vsp .rt" className="ng2 fl">{fill.map((s) => <Card key={s.url} s={s} color={b.color} label={label} lang={lang} />)}</AutoFill>
                )}
              </>
            ) : (
              <>{scores.length > 0 && <div className="mbl"><MatchBox games={scores} /></div>}
              <div className="empty">{lang === 'tr' ? `Şu an ${label} haberi yok. Lütfen daha sonra tekrar bakın.` : `No ${label} stories right now. Please check back soon.`}</div></>
            )}
          </div>
          {(tables.length > 0 || leaders.length > 0) && (
            <aside className="rt">
              {tables.length > 0 && <StandingsBox tables={tables} leaders={leaders} title={['tennis', 'golf', 'mma', 'boxing', 'combat'].includes(b.slug) || c?.table?.k === 'tennis' || c?.table?.k === 'ufc' || c?.table?.k === 'golf' ? 'Rankings' : 'Standings'} />}
              {tables.length === 0 && leaders.length > 0 && <StandingsBox tables={leaders} title="Stats Leaders" />}
            </aside>
          )}
        </div>

        <ShortsRail items={shorts} title={lang === 'tr' ? `${t(c ? c.name : b.short)} Kısa Videolar` : `${c ? c.name : b.short} Shorts`} />

        {blocks.length > 0 && (
          <section className="more">
            <h2>{lang === 'tr' ? `Diğer ${label} Haberleri` : `More ${label} News`}</h2>
            {blocks.map((bk, i) => (
              <div key={i} className={'blk' + (i % 2 ? ' rev' : '')}>
                <a className="bg" href={bk[0].url} target="_blank" rel="noopener nofollow">
                  <span className="im" style={{ background: `linear-gradient(135deg, ${b.color}, #08090c)` }}>{bk[0].img ? <img src={bk[0].img} alt="" loading="lazy" /> : <i>{label}</i>}</span>
                  <small>{bk[0].source}</small>
                  <b>{bk[0].title}</b>
                  <span className="tm">{ago(bk[0].date, lang)}</span>
                </a>
                <div className="sm">
                  {bk.slice(1).map((s) => (
                    <a key={s.url} href={s.url} target="_blank" rel="noopener nofollow">
                      <span className="im" style={{ background: `linear-gradient(135deg, ${b.color}, #08090c)` }}>{s.img ? <img src={s.img} alt="" loading="lazy" /> : <i>{label}</i>}</span>
                      <small>{s.source}</small>
                      <b>{s.title}</b>
                      <span className="tm">{ago(s.date, lang)}</span>
                    </a>
                  ))}
                </div>
              </div>
            ))}
            {tail.length > 0 && <div className="ng">{tail.map((s) => <Card key={s.url} s={s} color={b.color} label={label} lang={lang} />)}</div>}
          </section>
        )}
        {blocks.length === 0 && rest.length > 0 && (
          <section className="more">
            <h2>{lang === 'tr' ? `Diğer ${label} Haberleri` : `More ${label} News`}</h2>
            <div className="ng">{rest.map((s) => <Card key={s.url} s={s} color={b.color} label={label} lang={lang} />)}</div>
          </section>
        )}

        {comps.length > 0 && (
          <section className="vs-allb">
            <h2>{b.group ? t('Sports') : lang === 'tr' ? `${trn(b.name)} Turnuvaları` : `${b.name} Competitions`}</h2>
            <div className="vs-chips">
              {comps.map((x) => <a key={x.slug} href={L(compHref(b, x))} className={x.slug === c?.slug ? 'on' : ''}><span style={{ background: b.color }} />{t(x.name)}</a>)}
            </div>
          </section>
        )}
        <section className="vs-allb">
          <h2>{t('All Sports')}</h2>
          <div className="vs-chips">
            {ALL_BRANCHES.filter((x) => !x.group).map((x) => (
              <a key={x.slug} href={L(branchHref(x))} className={x.slug === b.slug ? 'on' : ''}><span style={{ background: x.color }} />{x.name}</a>
            ))}
          </div>
        </section>
      </main>
      <SportsFooter lang={lang} />
    </div>
    </LangProvider>
  );
}

const CSS = `
.vsp{--red:#e5182a;--line:#e8eaee;--muted:#6b7280;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#0b0d12;background:#fff;min-height:100vh;-webkit-font-smoothing:antialiased}
.vsp a{color:inherit;text-decoration:none}
.vsp .w{max-width:1360px;margin:0 auto;padding:0 28px}
.vsp .mbw{max-width:1360px}
.vsp h2{display:flex;align-items:center;gap:10px;font-family:var(--font-sport),Inter,sans-serif;font-size:26px;font-weight:700;margin:0 0 18px;letter-spacing:.005em}
.vsp .blk{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:24px;border:1px solid var(--line);border-radius:18px;padding:20px;margin-bottom:22px}
.vsp .blk.rev .bg{order:2}
.vsp .blk a{display:flex;flex-direction:column;gap:6px}
.vsp .blk .im{position:relative;display:block;aspect-ratio:16/10;border-radius:12px;overflow:hidden}
.vsp .blk .im img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .3s}
.vsp .blk a:hover .im img{transform:scale(1.03)}
.vsp .blk .im i{position:absolute;left:14px;bottom:12px;font-style:normal;font-weight:800;color:#fff;font-size:15px}
.vsp .blk small{font-size:10.5px;font-weight:800;color:var(--red);text-transform:uppercase;letter-spacing:.06em;margin-top:6px}
.vsp .blk b{font-size:15px;line-height:1.3;font-weight:700}
.vsp .blk a:hover b{text-decoration:underline}
.vsp .blk .tm{font-size:11px;color:var(--muted)}
.vsp .blk .bg b{font-family:var(--font-sport),Inter,sans-serif;font-size:clamp(22px,2.2vw,30px);line-height:1.2;font-weight:600}
.vsp .blk .sm{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 16px;align-content:start}
.vsp .blk + .ng{margin-top:8px}
.vsp h2::before{content:"";width:9px;height:16px;background:var(--red);transform:skewX(-20deg)}
.vsp .scw{margin-top:18px}
.vsp .scb{display:flex;align-items:stretch;gap:14px;border:1px solid var(--line);border-radius:16px;padding:12px 14px;box-shadow:0 2px 12px #0000000a}
.vsp .sct{flex:none;display:flex;align-items:center;gap:8px;font-size:13px;font-weight:800;text-transform:uppercase;letter-spacing:.04em}
.vsp .sct svg{width:18px;height:18px;stroke:var(--red);fill:none;stroke-width:2}
.vsp .scl{flex:1;min-width:0;display:flex;gap:10px;overflow-x:auto;scrollbar-width:thin}
.vsp .gm{flex:none;width:210px;border:1px solid var(--line);border-radius:12px;padding:9px 11px;display:flex;flex-direction:column;gap:6px}
.vsp .gh{display:flex;justify-content:space-between;gap:8px;font-size:10.5px;font-weight:700;color:var(--muted);text-transform:uppercase}
.vsp .gh span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:120px}
.vsp .gh .lv{color:var(--red)}
.vsp .gm .tv{display:flex;align-items:center;gap:5px;font-size:10.5px;color:var(--muted);font-weight:600}
.vsp .gm .tv svg{width:12px;height:12px;stroke:currentColor;fill:none;stroke-width:2}
.vsp .ng2.fl{margin-top:22px}
.vsp .af-i{display:contents}
.vsp .tr{display:flex;align-items:center;gap:8px;font-size:13px}
.vsp .tr img,.vsp .tr .nl{width:20px;height:20px;object-fit:contain;flex:none}
.vsp .tr b{flex:1;min-width:0;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vsp .tr strong{font-weight:800}
.vsp .tr.ls{color:#9ca3af}
.vsp .ev{font-size:13px;font-weight:700;line-height:1.35}
.vsp .mg{display:grid;grid-template-columns:minmax(0,1fr) 420px;gap:28px;margin-top:26px;align-items:start}
.vsp .mg.one{grid-template-columns:1fr}
.vsp .rt{position:sticky;top:104px}
.vsp .cd{display:flex;flex-direction:column;gap:10px}
.vsp .cd .im{position:relative;display:block;aspect-ratio:16/9;border-radius:12px;overflow:hidden}
.vsp .cd .im img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .3s}
.vsp .cd:hover .im img{transform:scale(1.03)}
.vsp .cd .im i{position:absolute;left:14px;bottom:12px;font-style:normal;font-weight:800;color:#fff;font-size:15px;opacity:.9}
.vsp .cd .tx{display:flex;flex-direction:column;gap:6px;min-width:0}
.vsp .cd small{font-size:11px;font-weight:800;color:var(--red);text-transform:uppercase;letter-spacing:.06em}
.vsp .cd b{font-size:16px;line-height:1.3;font-weight:700}
.vsp .cd:hover b{text-decoration:underline}
.vsp .cd.big .im{aspect-ratio:16/8.4;border-radius:16px}
.vsp .cd.big .im::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#000e 0%,#0006 45%,#0000 75%)}
.vsp .cd.big .ov{position:absolute;z-index:1;left:28px;right:28px;bottom:26px;color:#fff;display:flex;flex-direction:column;gap:8px}
.vsp .cd.big .ov small{color:#fff;display:flex;align-items:center;gap:8px}
.vsp .cd.big .ov small::before{content:"";width:9px;height:13px;background:var(--red);transform:skewX(-20deg)}
.vsp .cd.big .ov b{font-family:var(--font-sport),Inter,sans-serif;font-size:clamp(24px,2.5vw,34px);line-height:1.15;font-weight:600}
.vsp .cd.big .ov em{font-style:normal;font-size:14px;opacity:.88;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;max-width:640px}
.vsp .cd.big .im i{display:none}
.vsp .ng2{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px 18px;margin-top:22px}
.vsp .empty{padding:40px;border:1px dashed var(--line);border-radius:14px;color:var(--muted);text-align:center}
.vsp .more{margin-top:48px}
.vsp .ng{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px 20px}
.vsp .vs-allb{margin-top:48px}
.vsp .vs-chips{display:flex;flex-wrap:wrap;gap:8px}
.vsp .vs-chips a{display:flex;align-items:center;gap:8px;padding:9px 14px;border:1px solid var(--line);border-radius:999px;font-size:13.5px;font-weight:600}
.vsp .vs-chips a span{width:9px;height:9px;border-radius:50%}
.vsp .vs-chips a:hover{border-color:#111}
.vsp .vs-chips a.on{background:#111;color:#fff;border-color:#111}
.vsp.dk{background:#0b0d12;color:#e5e7eb;--line:#262a33;--muted:#9ca3af}
.vsp.dk .scb,.vsp.dk .gm,.vsp.dk .blk,.vsp.dk .vs-chips a,.vsp.dk .empty{background:#14161b;border-color:#262a33}
.vsp.dk .vs-chips a.on{background:#fff;color:#0b0d12}
.vsp.dk .tr.ls{color:#6b7280}
@media(max-width:1100px){.vsp .mg{grid-template-columns:1fr;display:flex;flex-direction:column;align-items:stretch;gap:22px}.vsp .mg>*,.vsp .lf>*{min-width:0;width:100%}.vsp .lf{display:contents}.vsp .lf>.cd.big{order:1}.vsp .rt{order:2;position:static}.vsp .lf>.ng2{display:none}.vsp .lf>.empty{order:1}.vsp .ng{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:800px){.vsp .blk{grid-template-columns:1fr}.vsp .blk.rev .bg{order:0}.vsp .ng2{grid-template-columns:repeat(2,minmax(0,1fr))}.vsp .ng{grid-template-columns:repeat(2,minmax(0,1fr))}.vsp .cd.big .im{aspect-ratio:4/3}}
@media(max-width:640px){.vsp .w{padding:0 14px}.vsp .ng,.vsp .ng2{grid-template-columns:1fr}.vsp .scb{flex-direction:column}.vsp .cd.big .ov{left:16px;right:16px;bottom:16px}}
.vsp .hsm{display:none}
@media(max-width:768px){.vsp .lf>.hsm{display:block;order:1}.vsp .lf>.cd.big{display:none!important}}
.vsp .mbl{min-width:0}
.vsp .mbl .sp-tmwrap{margin:0!important}
@media(max-width:1100px){.vsp .lf>.mbl{order:1}}
`;

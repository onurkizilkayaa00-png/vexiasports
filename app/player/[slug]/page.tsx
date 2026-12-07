// /player/<ad>-<espnNo>: oyuncu sayfası (futbol + NBA). Veriler ESPN'den, sunucuda alınır.
// Eski adresler (/player/<ad>?team=..&lg=..) kadrodan numara bulunup doğru adrese yönlendirilir.
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import SportsFooter from '@/app/_components/SportsFooter';
import SportsHeader from '@/app/_components/SportsHeader';
import { ESPN_LEAGUES, getPlayer, getTeamExtra, money, playerIdOf, slugOf } from '@/app/_lib/espn';
import { BRANCHES } from '@/app/_lib/sports';

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ team?: string; lg?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = playerIdOf(slug) ? await getPlayer(slug) : null;
  if (!d) return { title: 'Player | Vexia Sports', robots: { index: false, follow: true } };
  const p = d.player;
  return {
    title: `${p.name} – Stats, Profile & News | Vexia Sports`,
    description: `${p.name}${p.pos ? `, ${p.pos}` : ''}${d.team ? ` for ${d.team.name}` : ''}: season statistics, profile and latest news.`,
    alternates: { canonical: `/player/${p.slug}` },
    openGraph: p.photo ? { images: [p.photo] } : undefined,
  };
}

const CSS = `
.pp{--red:#e5182a;--ink:#0b0d12;--muted:#6b7280;--line:#e8eaee;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--ink);background:#fff;min-height:100vh;-webkit-font-smoothing:antialiased}
.pp a{color:inherit;text-decoration:none}
.pp .w{max-width:1160px;margin:0 auto;padding:0 28px}
.pp .top{border-bottom:1px solid var(--line);background:#fff}
.pp .top .w{height:64px;display:flex;align-items:center;justify-content:space-between;gap:16px}
.pp .top img{height:26px;width:auto}
.pp .top nav{display:flex;gap:22px;font-size:13px;font-weight:600}
.pp .top nav a:hover{color:var(--red)}
.pp .hero{position:relative;color:#fff;overflow:hidden;background:var(--tc,#111)}
.pp .hero::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#000c 0%,#0007 55%,#0000 100%)}
.pp .hero .w{position:relative;z-index:1;display:flex;align-items:flex-end;gap:32px;min-height:300px;padding-top:36px}
.pp .ph{flex:none;width:250px;height:250px;align-self:flex-end;display:grid;place-items:end center}
.pp .ph img{max-width:100%;max-height:100%;object-fit:contain}
.pp .ph .no{width:170px;height:170px;margin-bottom:40px;border-radius:50%;background:#ffffff1f;border:2px solid #ffffff40;display:grid;place-items:center;font-size:58px;font-weight:800}
.pp .tx{padding-bottom:36px;min-width:0}
.pp .tm{display:inline-flex;align-items:center;gap:10px;font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;opacity:.92}
.pp .tm img{width:28px;height:28px;object-fit:contain;background:#fff;border-radius:6px;padding:2px}
.pp .tm:hover{text-decoration:underline}
.pp h1{font-size:clamp(32px,5vw,56px);line-height:1.02;font-weight:800;margin:14px 0 12px;letter-spacing:-.01em}
.pp .meta{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:14px;opacity:.9}
.pp .meta b{font-weight:800}
.pp .grid{display:grid;grid-template-columns:320px 1fr;gap:36px;margin-top:36px;align-items:start}
.pp h2{display:flex;align-items:center;gap:10px;font-size:20px;font-weight:800;margin:0 0 16px}
.pp h2::before{content:"";width:9px;height:16px;background:var(--red);transform:skewX(-20deg)}
.pp .facts{border:1px solid var(--line);border-radius:14px;overflow:hidden}
.pp .facts div{display:flex;justify-content:space-between;gap:14px;padding:12px 16px;font-size:14px;border-top:1px solid var(--line)}
.pp .facts div:first-child{border-top:0}
.pp .facts span{color:var(--muted)}
.pp .facts b{font-weight:700;text-align:right;display:flex;align-items:center;gap:8px}
.pp .facts b img{width:20px;height:14px;object-fit:cover;border-radius:2px}
.pp .tbl{overflow-x:auto;border:1px solid var(--line);border-radius:14px}
.pp table{border-collapse:collapse;width:100%;font-size:13.5px;white-space:nowrap}
.pp th,.pp td{padding:11px 12px;text-align:center;border-top:1px solid var(--line)}
.pp th{border-top:0;font-size:11.5px;color:var(--muted);font-weight:700;text-transform:uppercase;background:#f8f9fb}
.pp th:first-child,.pp td:first-child{text-align:left;position:sticky;left:0;background:#fff;font-weight:700}
.pp th:first-child{background:#f8f9fb}
.pp .empty{padding:22px;border:1px dashed var(--line);border-radius:14px;color:var(--muted);font-size:14px}
.pp .news{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:20px;margin-top:40px}
.pp .news a{display:flex;flex-direction:column;gap:7px}
.pp .news .im{aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#f3f4f6}
.pp .news .im img{width:100%;height:100%;object-fit:cover}
.pp .news b{font-size:16px;line-height:1.3}
.pp .news a:hover b{text-decoration:underline}
.pp .news small{font-size:13px;color:var(--muted);line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pp .sec{margin-top:44px}
@media(max-width:900px){.pp .grid{grid-template-columns:1fr}.pp .hero .w{gap:18px}.pp .ph{width:170px;height:190px}.pp .ph .no{width:120px;height:120px;font-size:40px}}
@media(max-width:640px){.pp .w{padding:0 16px}.pp .top nav{display:none}.pp .hero .w{flex-direction:column;align-items:flex-start;min-height:0;padding-top:24px}.pp .ph{width:150px;height:170px;align-self:center}.pp .tx{padding-bottom:26px}}
`;

const LG_HREF: Record<string, string> = { sl: '/turkish-super-league', pl: '/premier-league', la: '/laliga', sa: '/seria', bl: '/bundesliga', l1: '/ligue1', po: '/sport/football/primeira-liga', ne: '/sport/football/eredivisie', ucl: '/championsleague', nba: '/nba' };

export default async function PlayerPage({ params, searchParams }: Props) {
  const { slug } = await params;
  if (!playerIdOf(slug)) {
    // Ad ile gelen bağlantı: takım kadrosunda bul, kalıcı adrese yönlendir
    const { team, lg } = await searchParams;
    if (team && lg && ESPN_LEAGUES[lg]) {
      const ex = await getTeamExtra(lg, team);
      const want = slugOf(decodeURIComponent(slug));
      const p = ex.roster.find((r) => slugOf(r.name) === want) || ex.roster.find((r) => slugOf(r.name).endsWith(want.split('-').pop() || '~'));
      if (p) permanentRedirect(`/player/${p.slug}`);
    }
    notFound();
  }
  const d = await getPlayer(slug);
  if (!d) notFound();
  if (d.player.slug !== slug) permanentRedirect(`/player/${d.player.slug}`);
  const p = d.player;
  const isNba = ESPN_LEAGUES[d.lg]?.sport === 'basketball';
  const initials = p.name.split(' ').map((x) => x[0]).slice(0, 2).join('');
  const facts: [string, React.ReactNode][] = (
    [
      ['Team', d.team ? <a href={`/team/${d.team.slug}`}>{d.team.name}</a> : null],
      ['League', ESPN_LEAGUES[d.lg]?.name],
      ['Position', p.pos],
      ['Market value', p.value ? money(p.value) : null],
      ['Salary', p.salary ? `${money(p.salary, '$')} / year` : null],
      ['Shirt number', p.jersey ? `#${p.jersey}` : null],
      ['Age', p.age],
      ['Date of birth', p.birth],
      ['Place of birth', p.birthPlace],
      ['Nationality', p.nat ? <>{p.flag && <img src={p.flag} alt="" />}{p.nat}</> : null],
      ['Height', p.height],
      ['Weight', p.weight],
      ['College', p.college],
      ['Experience', p.exp ? `${p.exp} ${p.exp === '1' ? 'year' : 'years'}` : null],
      ['Debut', p.debut],
    ] as [string, React.ReactNode][]
  ).filter(([, v]) => v !== null && v !== undefined && v !== '');

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: p.name,
    ...(p.photo ? { image: p.photo } : {}),
    ...(p.nat ? { nationality: p.nat } : {}),
    ...(d.team ? { memberOf: { '@type': 'SportsTeam', name: d.team.name } } : {}),
    jobTitle: isNba ? 'Basketball player' : 'Footballer',
  };

  return (
    <div className="pp">
      <style>{CSS}</style>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <SportsHeader
        badge={ESPN_LEAGUES[d.lg]?.name || 'Vexia Sports'}
        badgeLogo={d.team?.logoDark || d.team?.logo}
        badgeHref={d.team ? `/team/${d.team.slug}` : '/'}
        nav={Object.entries(LG_HREF).map(([k, h]) => ({ name: ESPN_LEAGUES[k].name, href: h, on: k === d.lg }))}
        menu={[{ title: 'Leagues', items: Object.entries(LG_HREF).map(([k, h]) => ({ name: ESPN_LEAGUES[k].name, href: h })) }, { title: 'Sports', items: BRANCHES.map((b) => ({ name: b.name, href: b.href || `/sport/${b.slug}` })) }]}
      />

      <section className="hero" style={{ ['--tc' as string]: d.team?.color || '#111' }}>
        <div className="w">
          <div className="ph">{p.photo ? <img src={p.photo} alt={p.name} /> : <span className="no">{p.jersey || initials}</span>}</div>
          <div className="tx">
            {d.team && (
              <a className="tm" href={`/team/${d.team.slug}`}><img src={d.team.logo} alt="" />{d.team.name}</a>
            )}
            <h1>{p.name}</h1>
            <div className="meta">
              {p.jersey && <span><b>#{p.jersey}</b></span>}
              {p.pos && <span>{p.pos}</span>}
              {p.nat && <span>{p.nat}</span>}
              {p.age ? <span>{p.age} years</span> : null}
              {p.value ? <span>Value <b>{money(p.value)}</b></span> : null}
            </div>
          </div>
        </div>
      </section>

      <main className="w">
        <div className="grid">
          <aside>
            <h2>Profile</h2>
            <div className="facts">
              {facts.map(([k, v]) => (<div key={k}><span>{k}</span><b>{v}</b></div>))}
            </div>
          </aside>
          <section>
            <h2>Statistics</h2>
            {d.stats && d.stats.rows.length ? (
              <div className="tbl">
                <table>
                  <thead>
                    <tr><th>{isNba ? 'Season' : 'Competition'}</th>{d.stats.labels.map((l, i) => <th key={i} title={d.stats!.names[i]}>{l}</th>)}</tr>
                  </thead>
                  <tbody>
                    {d.stats.rows.map((r, i) => (
                      <tr key={i}><td>{r.label}</td>{r.values.map((v, j) => <td key={j}>{v}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty">No statistics recorded for this season yet.</div>
            )}
          </section>
        </div>

        {d.news.length > 0 && (
          <div className="sec">
            <h2>Latest {p.name} News</h2>
            <div className="news" style={{ marginTop: 0 }}>
              {d.news.map((n) => (
                <a key={n.url} href={n.url} target="_blank" rel="noopener nofollow">
                  {n.img && <span className="im"><img src={n.img} alt="" loading="lazy" /></span>}
                  <b>{n.title}</b>
                  {n.desc && <small>{n.desc}</small>}
                </a>
              ))}
            </div>
          </div>
        )}
      </main>
      <SportsFooter />
    </div>
  );
}

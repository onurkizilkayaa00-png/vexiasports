// /sport/<branş>: branş ana sayfası. Haberler (ESPN, BBC Sport, Google News), skorlar (ESPN) ve 50'ye kadar Shorts.
/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import SportsHeader from '@/app/_components/SportsHeader';
import SportsFooter from '@/app/_components/SportsFooter';
import ShortsRail from '@/app/_components/ShortsRail';
import { BRANCHES, branchBySlug, branchNews, branchScores, branchShorts, type Story } from '@/app/_lib/sports';

export const revalidate = 900;
export const dynamicParams = false;
export function generateStaticParams() {
  return BRANCHES.filter((b) => !b.href).map((b) => ({ slug: b.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = branchBySlug((await params).slug);
  if (!b) return {};
  return {
    title: `${b.name} News, Scores & Shorts | The Vexia Sports`,
    description: `Latest ${b.name.toLowerCase()} news, live scores, results and short videos, updated throughout the day.`,
    alternates: { canonical: `/sport/${b.slug}` },
  };
}

const ago = (d?: string) => {
  const t = d ? Date.parse(d) : NaN;
  if (!t) return '';
  const m = Math.max(1, Math.round((Date.now() - t) / 60000));
  return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
};

function Card({ s, big, color }: { s: Story; big?: boolean; color: string }) {
  return (
    <a className={'cd' + (big ? ' big' : '')} href={s.url} target="_blank" rel="noopener nofollow">
      <span className="im" style={{ background: `linear-gradient(135deg, ${color}, #08090c)` }}>
        {s.img ? <img src={s.img} alt="" loading={big ? 'eager' : 'lazy'} /> : <i>{s.source}</i>}
      </span>
      <span className="tx">
        <small>{s.source}{s.date ? ` · ${ago(s.date)}` : ''}</small>
        <b>{s.title}</b>
        {s.desc && <em>{s.desc}</em>}
      </span>
    </a>
  );
}

export default async function SportPage({ params }: Props) {
  const b = branchBySlug((await params).slug);
  if (!b) notFound();
  if (b.href) redirect(b.href);
  const [news, scores, shorts] = await Promise.all([branchNews(b), branchScores(b), branchShorts(b)]);
  const withImg = news.filter((n) => n.img);
  const lead = withImg[0] || news[0];
  const side = news.filter((n) => n !== lead).slice(0, 4);
  const rest = news.filter((n) => n !== lead && !side.includes(n));

  return (
    <div className="vsp" style={{ ['--bc' as string]: b.color }}>
      <style>{CSS}</style>
      <SportsHeader active={`/sport/${b.slug}`} />
      <section className="top">
        <div className="w">
          <h1>{b.name}</h1>
          <p>News, scores and shorts</p>
        </div>
      </section>
      <main className="w">
        {lead ? (
          <div className="hero">
            <Card s={lead} big color={b.color} />
            <div className="side">{side.map((s) => <Card key={s.url} s={s} color={b.color} />)}</div>
          </div>
        ) : (
          <div className="empty">No {b.name.toLowerCase()} stories right now. Please check back soon.</div>
        )}

        {scores.length > 0 && (
          <section className="sc">
            <h2>Scores & Events</h2>
            <div className="sg">
              {scores.map((g) => (
                <div key={g.lg + g.id} className="gm">
                  <div className="gh"><span>{g.lg}</span><span className={g.state === 'in' ? 'lv' : ''}>{g.state === 'in' ? '● LIVE ' : ''}{g.detail}</span></div>
                  {g.teams ? g.teams.map((t, i) => (
                    <div key={i} className={'tr' + (g.state === 'post' && !t.win ? ' ls' : '')}>
                      {t.logo ? <img src={t.logo} alt="" /> : <span className="nl" />}
                      <b>{t.name}</b>
                      <strong>{t.score ?? ''}</strong>
                    </div>
                  )) : <div className="ev">{g.name}</div>}
                </div>
              ))}
            </div>
          </section>
        )}

        <ShortsRail items={shorts} title={`${b.short} Shorts`} />

        {rest.length > 0 && (
          <section className="more">
            <h2>More {b.name} News</h2>
            <div className="ng">{rest.map((s) => <Card key={s.url} s={s} color={b.color} />)}</div>
          </section>
        )}

        <section className="br">
          <h2>All Sports</h2>
          <div className="bl">
            {BRANCHES.map((x) => (
              <a key={x.slug} href={x.href || `/sport/${x.slug}`} className={x.slug === b.slug ? 'on' : ''}><span style={{ background: x.color }} />{x.name}</a>
            ))}
          </div>
        </section>
      </main>
      <SportsFooter />
    </div>
  );
}

const CSS = `
.vsp{--red:#e5182a;--line:#e8eaee;--muted:#6b7280;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#0b0d12;background:#fff;min-height:100vh;-webkit-font-smoothing:antialiased}
.vsp a{color:inherit;text-decoration:none}
.vsp .w{max-width:1360px;margin:0 auto;padding:0 28px}
.vsp .top{background:linear-gradient(110deg,var(--bc) 0%,#08090c 75%);color:#fff;padding:34px 0 30px}
.vsp .top h1{font-size:clamp(30px,4.4vw,52px);font-weight:800;margin:0;letter-spacing:-.01em}
.vsp .top p{margin:6px 0 0;opacity:.75;font-size:14px}
.vsp h2{display:flex;align-items:center;gap:10px;font-size:22px;font-weight:800;margin:0 0 16px}
.vsp h2::before{content:"";width:9px;height:16px;background:var(--red);transform:skewX(-20deg)}
.vsp .hero{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:24px;margin-top:28px}
.vsp .side{display:grid;grid-template-rows:repeat(4,auto);gap:16px}
.vsp .side .cd{display:grid;grid-template-columns:150px minmax(0,1fr);gap:14px;align-items:start}
.vsp .side .cd .im{aspect-ratio:16/10}
.vsp .side .cd em{display:none}
.vsp .cd{display:flex;flex-direction:column;gap:10px}
.vsp .cd .im{position:relative;display:block;aspect-ratio:16/9;border-radius:12px;overflow:hidden}
.vsp .cd .im img{width:100%;height:100%;object-fit:cover;transition:transform .3s}
.vsp .cd:hover .im img{transform:scale(1.03)}
.vsp .cd .im i{position:absolute;left:14px;bottom:12px;font-style:normal;font-weight:800;color:#fff;font-size:15px;letter-spacing:.02em;opacity:.9}
.vsp .cd .tx{display:flex;flex-direction:column;gap:6px;min-width:0}
.vsp .cd small{font-size:11.5px;font-weight:700;color:var(--red);text-transform:uppercase;letter-spacing:.04em}
.vsp .cd b{font-size:16px;line-height:1.3;font-weight:700}
.vsp .cd:hover b{text-decoration:underline}
.vsp .cd em{font-style:normal;font-size:13.5px;color:var(--muted);line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.vsp .cd.big .im{aspect-ratio:16/9}
.vsp .cd.big b{font-size:clamp(22px,2.4vw,30px);line-height:1.2;font-weight:800}
.vsp .cd.big em{font-size:15px;-webkit-line-clamp:3}
.vsp .empty{margin-top:28px;padding:40px;border:1px dashed var(--line);border-radius:14px;color:var(--muted);text-align:center}
.vsp .sc{margin-top:44px}
.vsp .sg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
.vsp .gm{border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:8px}
.vsp .gh{display:flex;justify-content:space-between;gap:8px;font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase}
.vsp .gh .lv{color:var(--red)}
.vsp .tr{display:flex;align-items:center;gap:10px;font-size:14px}
.vsp .tr img,.vsp .tr .nl{width:22px;height:22px;object-fit:contain;flex:none}
.vsp .tr b{flex:1;min-width:0;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vsp .tr strong{font-weight:800}
.vsp .tr.ls{color:#9ca3af}
.vsp .ev{font-size:14px;font-weight:700;line-height:1.35}
.vsp .more{margin-top:48px}
.vsp .ng{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:24px 20px}
.vsp .br{margin-top:52px}
.vsp .bl{display:flex;flex-wrap:wrap;gap:8px}
.vsp .bl a{display:flex;align-items:center;gap:8px;padding:9px 14px;border:1px solid var(--line);border-radius:999px;font-size:13.5px;font-weight:600}
.vsp .bl a span{width:9px;height:9px;border-radius:50%}
.vsp .bl a:hover{border-color:#111}
.vsp .bl a.on{background:#111;color:#fff;border-color:#111}
@media(max-width:1100px){.vsp .ng{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:900px){.vsp .hero{grid-template-columns:1fr}.vsp .ng{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:640px){.vsp .w{padding:0 16px}.vsp .ng{grid-template-columns:1fr}.vsp .side .cd{grid-template-columns:120px minmax(0,1fr)}.vsp .side .cd b{font-size:14.5px}}
`;

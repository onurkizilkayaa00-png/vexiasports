// /athlete/<spor>/<lig>/<ad>-<espnNo>: diğer sporların sporcu sayfası (tenis, golf, F1, UFC, NFL, NHL, MLB, WNBA...).
// Profil kartı + istatistikler + haberler; veriler ESPN'den (sunucuda).
/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SportsFooter from '@/app/_components/SportsFooter';
import SportsHeader from '@/app/_components/SportsHeader';
import { money } from '@/app/_lib/money';
import { THEME_BOOT } from '@/app/_lib/theme';
import { ALL_BRANCHES, BRANCHES, branchHref, compHref } from '@/app/_lib/sports';
import { LangProvider } from '@/app/_components/Lang';
import { tr, type Lang } from '@/app/_lib/i18n';
import { trNews } from '@/app/_lib/trnews';

type Props = { params: Promise<{ sport: string; league: string; slug: string }> };
const WEB = 'https://site.web.api.espn.com/apis/common/v3/sports';
const ALLOWED = /^(tennis\/(atp|wta)|golf\/(pga|lpga|eur)|racing\/(f1|irl|nascar-premier)|mma\/ufc|football\/(nfl|college-football)|basketball\/(wnba|mens-college-basketball)|hockey\/nhl|baseball\/mlb|rugby-league\/3)$/;

async function get(u: string, r: number) {
  try {
    const x = await fetch(u, { next: { revalidate: r } });
    return x.ok ? await x.json() : null;
  } catch {
    return null;
  }
}
async function load(sport: string, league: string, slug: string) {
  const path = `${sport}/${league}`;
  const id = slug.match(/-(\d+)$/)?.[1];
  if (!ALLOWED.test(path) || !id) return null;
  const [d, ov] = await Promise.all([get(`${WEB}/${path}/athletes/${id}`, 21600), get(`${WEB}/${path}/athletes/${id}/overview`, 3600)]);
  const a = d?.athlete;
  if (!a) return null;
  return { a, ov, path };
}

export async function athleteMeta({ params }: Props, lang: Lang): Promise<Metadata> {
  const { sport, league, slug } = await params;
  const r = await load(sport, league, slug);
  if (!r) return { title: 'Athlete | Vexia Sports', robots: { index: false, follow: true } };
  return {
    title: lang === 'tr' ? `${r.a.displayName} – Profil, İstatistikler ve Haberler | Vexia Sports` : `${r.a.displayName} – Profile, Stats & News | Vexia Sports`,
    description: lang === 'tr' ? `${r.a.displayName}: profil, istatistikler ve son haberler.` : `${r.a.displayName}: profile, statistics and latest news.`,
    alternates: { canonical: `${lang === 'tr' ? '/tr' : ''}/athlete/${sport}/${league}/${slug}`, languages: { en: `/athlete/${sport}/${league}/${slug}`, tr: `/tr/athlete/${sport}/${league}/${slug}` } },
  };
}

const agoL = (d: string | undefined, lang: Lang) => {
  const t = d ? Date.parse(d) : NaN;
  if (!t) return '';
  const m = Math.max(1, Math.round((Date.now() - t) / 60000));
  if (lang === 'tr') return m < 60 ? `${m} dk önce` : m < 1440 ? `${Math.round(m / 60)} sa önce` : `${Math.round(m / 1440)} gün önce`;
  return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
};

export default async function AthleteView({ params }: Props, lang: Lang = 'en') {
  const ago = (d?: string) => agoL(d, lang);
  const t = (x: string) => tr(lang, x);
  const { sport, league, slug } = await params;
  const r = await load(sport, league, slug);
  if (!r) notFound();
  const { a, ov, path } = r;
  const b = ALL_BRANCHES.find((x) => [...(x.espn || []), ...(x.comps || []).map((c) => c.espn || (c.table && 'p' in c.table ? c.table.p : ''))].some((p) => p === path || p === league));
  const comp = b?.comps?.find((c) => c.espn === path || (c.table && 'p' in c.table && (c.table.p === path || c.table.p === league)));
  /* profil fotoğrafı: ESPN yoksa Wikipedia'daki sporcu fotoğrafı */
  let photo: string | undefined = a.headshot?.href;
  if (!photo) {
    try {
      const r = await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&pithumbsize=500&redirects=1&titles=${encodeURIComponent(a.displayName)}`, {
        headers: { 'user-agent': 'VexiaSportsBot/1.0 (https://thevexia.com; contact@thevexia.com)' }, next: { revalidate: 604800 },
      });
      const w = r.ok ? await r.json() : null;
      photo = (Object.values(w?.query?.pages || {})[0] as any)?.thumbnail?.source;
    } catch {}
  }
  const initials = (a.displayName || '').split(' ').map((w: string) => w[0]).slice(0, 2).join('');
  const team = a.team?.displayName || a.team?.name;
  const info: [string, string][] = ([
    ['Date of birth / Age', a.displayDOB ? `${a.displayDOB}${a.age ? ` (${a.age})` : ''}` : a.age ? String(a.age) : ''],
    ['Birthplace', [a.birthPlace?.city, a.birthPlace?.state, a.birthPlace?.country].filter(Boolean).join(', ')],
    ['Citizenship', a.citizenship || a.flag?.alt || ''],
    ['Height', a.displayHeight || ''],
    ['Weight', a.displayWeight || ''],
    ['Position', a.position?.displayName || ''],
    ['Plays', a.hand?.displayValue ? `${a.hand.displayValue}-handed` : ''],
    ['Number', a.displayJersey || (a.jersey ? `#${a.jersey}` : '')],
    ['Experience', a.displayExperience || ''],
    ['Debut', a.debutYear ? String(a.debutYear) : ''],
    ['College', a.college?.name || ''],
    ['Stance', a.stance?.text || ''],
    ['Reach', a.displayReach || ''],
    ['Weight class', a.weightClass?.text || ''],
  ] as [string, string][]).filter(([, v]) => v);
  const summary: { l: string; v: string }[] = (a.statsSummary?.statistics || []).map((s: any) => ({ l: s.displayName || s.name, v: String(s.displayValue) }));
  const st = ov?.statistics;
  const news = (ov?.news || []).slice(0, 12).map((n: any) => ({ title: n.headline, url: n.links?.web?.href, img: n.images?.[0]?.url, date: n.published })).filter((n: any) => n.url);
  const record = a.displayRecord || ov?.statistics?.splits?.[0]?.displayName;
  const salary = a.contract?.salary;

  // Türkçede haberler Türk spor sitelerinden (yoksa ESPN)
  if (lang === 'tr') {
    const sur = String(a.displayName || '').split(' ').pop() || '';
    const tn = sur.length > 2 ? await trNews(new RegExp(sur.replace(/[.*+?^${}()|[\]\\]/g, ''), 'i'), a.displayName, 12) : [];
    if (tn.length >= 3) news.splice(0, news.length, ...tn);
  }
  return (
    <LangProvider lang={lang}>
    <div className="pp" data-vx-root>
      <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      <style>{CSS}</style>
      <SportsHeader
        badge={comp?.name || b?.name || 'Sports'}
        badgeHref={b && comp ? compHref(b, comp) : b ? branchHref(b) : '/'}
        nav={(b?.comps || []).map((c) => ({ name: c.name, href: compHref(b!, c), on: c === comp }))}
        menu={[{ title: 'Sports', items: BRANCHES.map((x) => ({ name: x.name, href: branchHref(x) })) }]}
      />
      <main className="w">
        <section className="pc">
          <div className="pcl">
            <h1>{a.displayName}</h1>
            <div className="pcg">
              <div className="ph">{photo ? <img src={photo} alt={a.displayName} /> : a.flag?.href ? <img className="flg" src={a.flag.href} alt="" /> : <span className="no">{initials}</span>}</div>
              <div className="pcm">
                {summary.length > 0 && (
                  <div className="bdg">{summary.slice(0, 5).map((s) => (<div key={s.l} className="bd"><b>{s.v}</b><small>{s.l}</small></div>))}</div>
                )}
                <div className="inf">{info.map(([k, v]) => (<div key={k}><span>{k}:</span><b>{v}</b></div>))}</div>
              </div>
            </div>
          </div>
          <div className="pcr">
            <div className="club">
              {a.flag?.href && <img src={a.flag.href} alt="" />}
              <span>
                <b>{team || a.citizenship || a.flag?.alt || ''}</b>
                <em>{comp?.name || b?.name}</em>
              </span>
            </div>
            {(salary || record) && (
              <div className="mvb">
                <b>{salary ? money(salary, '$') : record}</b>
                <small>{t(salary ? 'Salary per season' : 'Record')}</small>
              </div>
            )}
          </div>
        </section>

        {st?.labels && st.splits?.length > 0 && (
          <section className="sec">
            <h2>{lang === 'tr' ? 'İstatistikler' : 'Statistics'}</h2>
            <div className="tbl">
              <table>
                <thead><tr><th>{lang === 'tr' ? 'Bölüm' : 'Split'}</th>{st.labels.map((l: string, i: number) => <th key={i} title={st.displayNames?.[i]}>{l}</th>)}</tr></thead>
                <tbody>{st.splits.map((x: any, i: number) => (<tr key={i}><td>{x.displayName}</td>{(x.stats || []).map((v: string, j: number) => <td key={j}>{v}</td>)}</tr>))}</tbody>
              </table>
            </div>
          </section>
        )}

        {news.length > 0 && (
          <section className="sec">
            <h2>{lang === 'tr' ? 'Son Haberler' : 'Latest News'}</h2>
            <div className="news">
              {news.map((n: any) => (
                <a key={n.url} href={n.url} target="_blank" rel="noopener nofollow">
                  <span className="im">{n.img ? <img src={n.img} alt="" loading="lazy" /> : <i>{a.displayName}</i>}</span>
                  <small>{ago(n.date)}</small>
                  <b>{n.title}</b>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>
      <SportsFooter lang={lang} />
    </div>
    </LangProvider>
  );
}

const CSS = `
.pp{--red:#e5182a;--ink:#0b0d12;--muted:#6b7280;--line:#e5e7eb;--blue:#1d6bff;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--ink);background:#f4f5f7;min-height:100vh}
.pp a{color:inherit;text-decoration:none}
.pp .w{max-width:1240px;margin:0 auto;padding:0 28px}
.pp h2{display:flex;align-items:center;gap:10px;font-family:var(--font-sport),Inter,sans-serif;font-size:24px;font-weight:700;margin:0 0 16px}
.pp h2::before{content:"";width:9px;height:16px;background:var(--red);transform:skewX(-20deg)}
.pp .pc{margin-top:26px;background:#fff;border:1px solid var(--line);border-radius:18px;padding:24px;display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:26px;box-shadow:0 8px 28px #0000000d}
.pp h1{font-family:var(--font-sport),Inter,sans-serif;font-size:clamp(28px,3.6vw,42px);line-height:1.05;font-weight:700;margin:0 0 16px}
.pp .pcg{display:grid;grid-template-columns:150px minmax(0,1fr);gap:22px}
.pp .ph{width:150px;height:190px;border-radius:12px;overflow:hidden;background:linear-gradient(160deg,#e8ebf0,#cfd5de);display:grid;place-items:center}
.pp .ph img{width:100%;height:100%;object-fit:cover;object-position:top}
.pp .ph img.flg{width:80%;height:auto;object-fit:contain}
.pp .ph .no{font-family:var(--font-sport),Inter,sans-serif;font-size:48px;font-weight:700;color:#6b7280}
.pp .bdg{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px}
.pp .bd{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:12px;padding:8px 14px;background:#fafbfc}
.pp .bd b{font-family:var(--font-sport),Inter,sans-serif;font-size:20px;font-weight:700}
.pp .bd small{font-size:11px;color:var(--muted)}
.pp .inf{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 22px;border-top:1px solid var(--line);padding-top:14px}
.pp .inf div{display:flex;flex-direction:column;gap:2px;font-size:13px}
.pp .inf span{color:var(--muted);font-size:12px}
.pp .inf b{font-weight:700}
.pp .pcr{display:flex;flex-direction:column;gap:14px}
.pp .club{display:flex;align-items:center;gap:14px;border:1px solid var(--line);border-radius:14px;padding:14px}
.pp .club img{width:60px;height:40px;object-fit:contain}
.pp .club span{display:flex;flex-direction:column;gap:3px}
.pp .club b{font-size:17px;font-weight:800;color:#0b4fd6}
.pp .club em{font-style:normal;font-size:13px;font-weight:600}
.pp .mvb{flex:1;min-height:110px;border-radius:14px;background:linear-gradient(135deg,#5aa9ff,#1d6bff);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:18px}
.pp .mvb b{font-family:var(--font-sport),Inter,sans-serif;font-size:44px;line-height:1;font-weight:600}
.pp .mvb small{font-size:12px;opacity:.9}
.pp .mvb.none{background:#eef0f3;color:var(--muted)}
.pp .sec{margin-top:36px}
.pp .tbl{overflow-x:auto;border:1px solid var(--line);border-radius:14px;background:#fff}
.pp table{border-collapse:collapse;width:100%;font-size:13.5px;white-space:nowrap}
.pp th,.pp td{padding:11px 12px;text-align:center;border-top:1px solid var(--line)}
.pp th{border-top:0;font-size:11.5px;color:var(--muted);font-weight:700;text-transform:uppercase;background:#f8f9fb}
.pp th:first-child,.pp td:first-child{text-align:left;position:sticky;left:0;background:#fff;font-weight:700}
.pp .news{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px 18px}
.pp .news a{display:flex;flex-direction:column;gap:6px}
.pp .news .im{position:relative;aspect-ratio:16/10;border-radius:12px;overflow:hidden;background:linear-gradient(135deg,#1f2937,#08090c)}
.pp .news .im img{width:100%;height:100%;object-fit:cover}
.pp .news .im i{position:absolute;left:12px;bottom:10px;color:#fff;font-style:normal;font-weight:800}
.pp .news small{font-size:11px;color:var(--muted)}
.pp .news b{font-size:15px;line-height:1.3}
.pp.dk{background:#0b0d12;color:#e5e7eb;--line:#262a33;--muted:#9ca3af}
.pp.dk .pc,.pp.dk .tbl,.pp.dk .club,.pp.dk .bd{background:#14161b;border-color:#262a33}
.pp.dk th,.pp.dk th:first-child,.pp.dk td:first-child{background:#1a1d24}
@media(max-width:1000px){.pp .pc{grid-template-columns:1fr}.pp .news{grid-template-columns:repeat(2,minmax(0,1fr))}.pp .inf{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:640px){.pp .w{padding:0 14px}.pp .pcg{grid-template-columns:100px minmax(0,1fr)}.pp .ph{width:100px;height:128px}.pp .news{grid-template-columns:1fr}}
`;

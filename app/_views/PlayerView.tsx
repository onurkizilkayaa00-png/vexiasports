// Oyuncu sayfası (İngilizce: /player/<ad>-<espnNo>, Türkçe: /tr/player/...) (futbol + NBA). Üstte profil kartı (foto | bilgiler | kulüp + piyasa değeri),
// altında sezon istatistikleri, ayrıntılı istatistikler ve haberler. Veriler ESPN + haftalık veri seti.
/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import SportsFooter from '@/app/_components/SportsFooter';
import SportsHeader from '@/app/_components/SportsHeader';
import Units from '@/app/_components/Units';
import { THEME_BOOT } from '@/app/_lib/theme';
import { ESPN_LEAGUES, getPlayer, getTeamExtra, money, playerIdOf, playersUpdated, slugOf, type News } from '@/app/_lib/espn';
import { BRANCHES } from '@/app/_lib/sports';
import { LangProvider } from '@/app/_components/Lang';
import { lp, tr, type Lang } from '@/app/_lib/i18n';
import { nameRe, ownNewsFor } from '@/app/_lib/news';

export async function playerMeta(slug: string, lang: Lang): Promise<Metadata> {
  const d = playerIdOf(slug) ? await getPlayer(slug) : null;
  if (!d) return { title: lang === 'tr' ? 'Oyuncu | Vexia Sports' : 'Player | Vexia Sports', robots: { index: false, follow: true } };
  const p = d.player;
  return {
    title: lang === 'tr' ? `${p.name} – Profil, Piyasa Değeri, İstatistikler ve Haberler | Vexia Sports` : `${p.name} – Profile, Market Value, Stats & News | Vexia Sports`,
    description: lang === 'tr'
      ? `${p.name}${d.team ? ` (${d.team.name})` : ''}${p.value ? `. Piyasa değeri ${money(p.value)}` : ''}: sezon istatistikleri, profil ve son haberler.`
      : `${p.name}${p.pos ? `, ${p.pos}` : ''}${d.team ? ` for ${d.team.name}` : ''}${p.value ? `. Market value ${money(p.value)}` : ''}: season statistics, profile and latest news.`,
    alternates: { canonical: `${lang === 'tr' ? '/tr' : ''}/player/${p.slug}`, languages: { en: `/player/${p.slug}`, tr: `/tr/player/${p.slug}` } },
    openGraph: p.photo ? { images: [p.photo] } : undefined,
  };
}

const LG_HREF: Record<string, string> = { sl: '/turkish-super-league', pl: '/premier-league', la: '/laliga', sa: '/seria', bl: '/bundesliga', l1: '/ligue1', po: '/sport/football/primeira-liga', ne: '/sport/football/eredivisie', ucl: '/championsleague', nba: '/nba' };
const fmtDateL = (s: string | undefined, lang: Lang) => {
  if (!s) return '';
  const d = new Date(s);
  return isNaN(+d) ? s : d.toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};
const agoL = (d: string | undefined, lang: Lang) => {
  const t = d ? Date.parse(d) : NaN;
  if (!t) return '';
  const m = Math.max(1, Math.round((Date.now() - t) / 60000));
  if (lang === 'tr') return m < 60 ? `${m} dk önce` : m < 1440 ? `${Math.round(m / 60)} sa önce` : `${Math.round(m / 1440)} gün önce`;
  return m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
};

export default async function PlayerView({ slug, query, lang }: { slug: string; query: { team?: string; lg?: string }; lang: Lang }) {
  const t = (s: string) => tr(lang, s);
  const L = (h: string) => lp(lang, h);
  const fmtDate = (s?: string) => fmtDateL(s, lang);
  const ago = (d?: string) => agoL(d, lang);
  if (!playerIdOf(slug)) {
    // Ad ile gelen bağlantı: takım kadrosunda bul, kalıcı adrese yönlendir
    const { team, lg } = query;
    if (team && lg && ESPN_LEAGUES[lg]) {
      const ex = await getTeamExtra(lg, team);
      const want = slugOf(decodeURIComponent(slug));
      const p = ex.roster.find((r) => slugOf(r.name) === want) || ex.roster.find((r) => slugOf(r.name).endsWith(want.split('-').pop() || '~'));
      if (p) permanentRedirect(L(`/player/${p.slug}`));
    }
    notFound();
  }
  const d = await getPlayer(slug);
  if (!d) notFound();
  if (d.player.slug !== slug) permanentRedirect(L(`/player/${d.player.slug}`));
  const p = d.player;
  const x = d.extra;
  const isNba = ESPN_LEAGUES[d.lg]?.sport === 'basketball';
  const initials = p.name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  const lgName = ESPN_LEAGUES[d.lg]?.name;

  /* rozetler (kupa verisi ücretsiz bir kaynakta yok; yerine kariyer rakamları) */
  const badges: { v: string; l: string; ic: string }[] = [
    ...(x?.caps ? [{ v: String(x.caps), l: 'International caps', ic: 'flag' }] : []),
    ...(x?.intlGoals ? [{ v: String(x.intlGoals), l: 'International goals', ic: 'ball' }] : []),
    ...(x?.peak ? [{ v: money(x.peak), l: 'Highest market value', ic: 'up' }] : []),
    ...(p.debut ? [{ v: String(p.debut), l: 'Professional debut', ic: 'star' }] : []),
    ...(p.exp ? [{ v: p.exp, l: 'Years in the league', ic: 'star' }] : []),
  ];
  const info: [string, React.ReactNode][] = (
    [
      ['Date of birth / Age', p.birth ? `${fmtDate(p.birth)}${p.age ? ` (${p.age})` : ''}` : p.age ? `${p.age}` : null],
      ['Place of birth', x?.birthCity || p.birthPlace || null],
      ['Citizenship', p.nat ? <>{p.flag && <img className="fl" src={p.flag} alt="" />}{p.nat}</> : null],
      ['Height', d.heightIn ? <Units kind="h" inches={d.heightIn} /> : p.height],
      ['Weight', d.weightLb ? <Units kind="w" lbs={d.weightLb} /> : p.weight],
      ['Position', x?.subPos || p.pos],
      ['Foot', x?.foot ? x.foot[0].toUpperCase() + x.foot.slice(1) : null],
      ['Shirt number', p.jersey ? `#${p.jersey}` : null],
      ['International caps / goals', x?.caps ? `${x.caps} / ${x.intlGoals ?? 0}` : null],
      ['College', p.college],
      ['Experience', p.exp ? `${p.exp} ${p.exp === '1' ? 'year' : 'years'}` : null],
    ] as [string, React.ReactNode][]
  ).filter(([, v]) => v !== null && v !== undefined && v !== '');

  // Türkçede haberler Türk spor sitelerinden (önce oyuncunun adı geçenler, sonra takımın haberleri)
  // haberler: sitenin kendi haberleri (önce oyuncunun adı geçenler, sonra takımın haberleri); başka sitelere bağlantı yok
  const trn = await Promise.all([ownNewsFor(lang, { re: nameRe(p.name) }, 20), d.team ? ownNewsFor(lang, { re: nameRe(d.team.name) }, 20) : Promise.resolve([])]);
  const own: News[] = trn[0];
  const tms: News[] = trn[1];
  const news: News[] = [...own, ...tms.filter((n) => !own.some((m) => m.url === n.url))].slice(0, 22);
  /* haber blokları: 1 büyük + 4 küçük, ikinci blokta yer değiştirir (ana sayfadaki gibi) */
  /* Season Overview yanında oyuncuyla ilgili 2 dikey haber (önce adı geçenler) */
  const lastN = p.name.split(' ').pop()?.toLowerCase() || '';
  const withImg = news.filter((n) => n.img);
  const side = [...withImg.filter((n) => n.title.toLowerCase().includes(lastN)), ...withImg].filter((n, i, a) => a.findIndex((x) => x.url === n.url) === i).slice(0, 2);
  const restNews = news.filter((n) => !side.includes(n));
  const blocks: News[][] = [];
  for (let i = 0; i + 5 <= restNews.length && blocks.length < 2; i += 5) blocks.push(restNews.slice(i, i + 5));

  const ld = {
    '@context': 'https://schema.org', '@type': 'Person', name: p.name,
    ...(p.photo ? { image: p.photo } : {}), ...(p.nat ? { nationality: p.nat } : {}),
    ...(d.team ? { memberOf: { '@type': 'SportsTeam', name: d.team.name } } : {}),
    jobTitle: isNba ? 'Basketball player' : 'Footballer',
  };

  return (
    <LangProvider lang={lang}>
    <div className="pp" data-vx-root>
      <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      <style>{CSS}</style>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <SportsHeader
        badge={lgName || 'Vexia Sports'}
        badgeLogo={d.team?.logoDark || d.team?.logo}
        badgeLogoLight={d.team?.logo}
        hideNavMobile
        badgeHref={d.team ? `/team/${d.team.slug}` : '/'}
        nav={Object.entries(LG_HREF).map(([k, h]) => ({ name: ESPN_LEAGUES[k].name, href: h, on: k === d.lg }))}
        menu={[{ title: 'Leagues', items: Object.entries(LG_HREF).map(([k, h]) => ({ name: ESPN_LEAGUES[k].name, href: h })) }, { title: 'Sports', items: BRANCHES.map((b) => ({ name: b.name, href: b.href || `/sport/${b.slug}` })) }]}
      />

      <main className="w">
        {/* PROFİL KARTI */}
        <section className="pc">
          <div className="pcl">
            <h1>{p.jersey && <span>#{p.jersey}</span>}{p.name}</h1>
            <div className="pcg">
              <div className="ph">{p.photo ? <img src={p.photo} alt={p.name} /> : <span className="no">{initials}</span>}</div>
              <div className="pcm">
                {badges.length > 0 && (
                  <div className="bdg">
                    {badges.map((b) => (
                      <div key={b.l} className="bd" title={b.l}>
                        <span className={'ic ' + b.ic}>
                          {b.ic === 'flag' && <svg viewBox="0 0 24 24"><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>}
                          {b.ic === 'ball' && <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><path d="M12 7l4 3-1.5 5h-5L8 10z" /></svg>}
                          {b.ic === 'up' && <svg viewBox="0 0 24 24"><path d="M4 17l6-6 4 4 6-7M14 8h6v6" /></svg>}
                          {b.ic === 'star' && <svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /></svg>}
                        </span>
                        <b>{b.v}</b>
                        <small>{b.l}</small>
                      </div>
                    ))}
                  </div>
                )}
                <div className="inf">
                  {info.map(([k, v]) => (<div key={k}><span>{t(k)}:</span><b>{typeof v === 'string' ? t(v) : v}</b></div>))}
                </div>
              </div>
            </div>
          </div>
          <div className="pcr">
            {d.team && (
              <a className="club" href={`/team/${d.team.slug}`}>
                <img src={d.team.logo} alt="" />
                <span>
                  <b>{d.team.name}</b>
                  {lgName && <em>{lgName}</em>}
                  {x?.contractEnd && <small>{t('Contract until')} <strong>{fmtDate(x.contractEnd)}</strong></small>}
                </span>
              </a>
            )}
            {(p.value || p.salary) ? (
              <div className="mvb">
                <b>{p.value ? money(p.value) : money(p.salary, '$')}</b>
                <small>{p.value ? `${t('Market value')}${playersUpdated ? ` · ${t('Updated')} ${fmtDate(playersUpdated)}` : ''}` : t('Salary per season')}</small>
              </div>
            ) : null}
          </div>
        </section>

        {/* TELEFON PROFİL KARTI: solda fotoğraf + altında piyasa değeri, sağda bilgiler */}
        <section className="pm">
          <h1>{p.jersey && <span>#{p.jersey}</span>}{p.name}</h1>
          <div className="pmg">
            <div className="pml">
              <div className="pmph">{p.photo ? <img src={p.photo} alt={p.name} /> : <span className="no">{initials}</span>}</div>
              {(p.value || p.salary) ? (
                <div className="pmv">
                  <b>{p.value ? money(p.value) : money(p.salary, '$')}</b>
                  <small>{t(p.value ? 'Market value' : 'Salary')}</small>
                </div>
              ) : null}
            </div>
            <div className="pmr">
              {d.team && (
                <a className="pmc" href={`/team/${d.team.slug}`}>
                  <img src={d.team.logo} alt="" />
                  <span><b>{d.team.name}</b>{lgName && <em>{lgName}</em>}</span>
                </a>
              )}
              <div className="pmi">
                {info.filter(([k]) => k !== 'Shirt number' && k !== 'International caps / goals').map(([k, v]) => (
                  <div key={k}><span>{t(k.replace('Date of birth / Age', 'Born / Age'))}:</span> <b>{typeof v === 'string' ? t(v) : v}</b></div>
                ))}
                {x?.contractEnd && <div><span>{t('Contract until:')}</span> <b>{fmtDate(x.contractEnd)}</b></div>}
              </div>
            </div>
          </div>
          {badges.length > 0 && (
            <div className="pmb">
              {badges.map((b) => (<div key={b.l}><b>{b.v}</b><small>{t(b.l)}</small></div>))}
            </div>
          )}
        </section>

        {/* SEZON İSTATİSTİKLERİ */}
        <section className="sec">
          <h2>{t(isNba ? 'Season Averages' : 'Season Statistics')}</h2>
          {d.stats && d.stats.rows.length ? (
            <div className="tbl">
              <table>
                <thead><tr><th>{t(isNba ? 'Season' : 'Competition')}</th>{d.stats.labels.map((l, i) => <th key={i} title={d.stats!.names[i]}>{l}</th>)}</tr></thead>
                <tbody>
                  {d.stats.rows.map((r, i) => (<tr key={i}><td>{r.label}</td>{r.values.map((v, j) => <td key={j}>{v}</td>)}</tr>))}
                  {!isNba && d.stats.rows.length > 1 && (
                    <tr className="tot"><td>{t('Total · all competitions')}</td>{d.stats.labels.map((_, j) => {
                      const col = d.stats!.rows.map((r) => r.values[j]);
                      return <td key={j}>{col.every((x) => /^-?\d+$/.test(String(x))) ? col.reduce((n, x) => n + Number(x), 0) : ''}</td>;
                    })}</tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty">{t('No statistics recorded for this season yet.')}</div>
          )}
        </section>

        {/* KARİYER: önceki sezonlar ve takımlar + toplam */}
        {d.career && d.career.rows.length > 0 && (
          <section className="sec">
            <h2>{t('Career Statistics')}</h2>
            <p className="note">{t(isNba ? 'Season averages per season.' : 'Each season adds up league, cup and European matches for that club.')}</p>
            <div className="tbl">
              <table>
                <thead><tr><th>{t('Season')}</th><th className="l">{t('Team')}</th>{d.career.labels.map((l, i) => <th key={i} title={d.career!.names[i]}>{l}</th>)}</tr></thead>
                <tbody>
                  {d.career.rows.map((r, i) => (<tr key={i}><td>{r.season}<span className="tmm">{r.team}</span></td><td className="l">{r.team}</td>{r.v.map((v, j) => <td key={j}>{v}</td>)}</tr>))}
                  <tr className="tot"><td>{t('Career')}<span className="tmm">{t(isNba ? 'Regular season' : 'All clubs')}</span></td><td className="l">{t(isNba ? 'Regular season' : 'All clubs · all competitions')}</td>{d.career.total.map((v, j) => <td key={j}>{v}</td>)}</tr>
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* AYRINTILI İSTATİSTİKLER + SAKATLIK: sağda boşluk kalmaz */}
        {(d.detail.length > 0 || d.injury) && (
          <section className="sec">
            <h2>{t('Season Overview')}</h2>
            <div className={'dg' + (side.length ? ' two' : '')}>
              {d.injury ? (
                <div className="dc inj on">
                  <h3>{lang === 'tr' ? 'Sakatlık Raporu' : 'Injury Report'}</h3>
                  <div className="st"><span>{d.injury.status}</span>{d.injury.date && <small>{t('Updated')} {fmtDate(d.injury.date)}</small>}</div>
                  <p>{d.injury.short}</p>
                  {d.injury.long && <p className="lg">{d.injury.long}</p>}
                </div>
              ) : null}
              {d.detail.map((c) => (
                <div key={c.cat} className="dc">
                  <h3>{t(c.cat)}</h3>
                  <div className="di">{c.items.map((it) => (<div key={it.l}><span>{t(it.l)}</span><b>{it.v}</b></div>))}</div>
                </div>
              ))}
              {side.length > 0 && (
                <div className="vrt">
                  {side.map((n) => (
                    <a key={n.url} className="vc" href={n.url} target="_blank" rel="noopener nofollow">
                      <img src={n.img} alt="" loading="lazy" />
                      <span><small>{d.team?.name || p.name}</small><b>{n.title}</b></span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* HABERLER: 5'li bloklar */}
        {blocks.length > 0 ? (
          <section className="sec">
            <h2>{lang === 'tr' ? 'Son Haberler' : 'Latest News'}{d.team ? ` · ${p.name} & ${d.team.name}` : ''}</h2>
            {blocks.map((bk, i) => (
              <div key={i} className={'blk' + (i % 2 ? ' rev' : '')}>
                <a className="bg" href={bk[0].url} target="_blank" rel="noopener nofollow">
                  <span className="im">{bk[0].img ? <img src={bk[0].img} alt="" loading="lazy" /> : <i>{d.team?.name || p.name}</i>}</span>
                  <small>{ago(bk[0].date)}</small>
                  <b>{bk[0].title}</b>
                </a>
                <div className="sm">
                  {bk.slice(1).map((n) => (
                    <a key={n.url} href={n.url} target="_blank" rel="noopener nofollow">
                      <span className="im">{n.img ? <img src={n.img} alt="" loading="lazy" /> : <i>{d.team?.name || p.name}</i>}</span>
                      <small>{ago(n.date)}</small>
                      <b>{n.title}</b>
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </section>
        ) : news.length > 0 ? (
          <section className="sec">
            <h2>{lang === 'tr' ? 'Son Haberler' : 'Latest News'}</h2>
            <div className="news">
              {news.map((n) => (
                <a key={n.url} href={n.url} target="_blank" rel="noopener nofollow">
                  <span className="im">{n.img ? <img src={n.img} alt="" loading="lazy" /> : <i>{d.team?.name || p.name}</i>}</span>
                  <small>{ago(n.date)}</small>
                  <b>{n.title}</b>
                </a>
              ))}
            </div>
          </section>
        ) : null}
      </main>
      <SportsFooter lang={lang} />
    </div>
    </LangProvider>
  );
}

const CSS = `
.pp{--red:#e5182a;--ink:#0b0d12;--muted:#6b7280;--line:#e5e7eb;--blue:#1d6bff;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--ink);background:#f4f5f7;min-height:100vh;-webkit-font-smoothing:antialiased}
.pp a{color:inherit;text-decoration:none}
.pp .w{max-width:1240px;margin:0 auto;padding:0 28px}
.pp h2{display:flex;align-items:center;gap:10px;font-family:var(--font-sport),Inter,sans-serif;font-size:24px;font-weight:700;margin:0 0 16px}
.pp h2::before{content:"";width:9px;height:16px;background:var(--red);transform:skewX(-20deg)}
.pp .pc{margin-top:26px;background:#fff;border:1px solid var(--line);border-radius:18px;padding:24px;display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:26px;box-shadow:0 8px 28px #0000000d}
.pp h1{font-family:var(--font-sport),Inter,sans-serif;font-size:clamp(28px,3.6vw,42px);line-height:1.05;font-weight:700;margin:0 0 16px;display:flex;gap:12px;align-items:baseline;flex-wrap:wrap}
.pp h1 span{color:var(--muted);font-weight:600}
.pp .pcg{display:grid;grid-template-columns:150px minmax(0,1fr);gap:22px}
.pp .ph{width:150px;height:190px;border-radius:12px;overflow:hidden;background:linear-gradient(160deg,#e8ebf0,#cfd5de);display:grid;place-items:center}
.pp .ph img{width:100%;height:100%;object-fit:cover;object-position:top}
.pp .ph .no{font-family:var(--font-sport),Inter,sans-serif;font-size:48px;font-weight:700;color:#6b7280}
.pp .bdg{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px}
.pp .bd{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:12px;padding:8px 12px 8px 8px;background:#fafbfc}
.pp .bd .ic{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#eef4ff}
.pp .bd .ic svg{width:16px;height:16px;fill:none;stroke:var(--blue);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.pp .bd .ic.up{background:#ecfdf3}.pp .bd .ic.up svg{stroke:#0a8f3c}
.pp .bd .ic.star{background:#fff7e6}.pp .bd .ic.star svg{stroke:#d97706}
.pp .bd b{font-family:var(--font-sport),Inter,sans-serif;font-size:19px;font-weight:700}
.pp .bd small{font-size:11px;color:var(--muted);max-width:90px;line-height:1.2}
.pp .inf{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 22px;border-top:1px solid var(--line);padding-top:14px}
.pp .inf div{display:flex;flex-direction:column;gap:2px;font-size:13px;min-width:0}
.pp .inf span{color:var(--muted);font-size:12px}
.pp .inf b{font-weight:700;display:flex;align-items:center;gap:6px;overflow:hidden;text-overflow:ellipsis}
.pp .fl{width:18px;height:12px;object-fit:cover;border-radius:2px}
.pp .pcr{display:flex;flex-direction:column;gap:14px}
.pp .club{display:flex;align-items:center;gap:14px;border:1px solid var(--line);border-radius:14px;padding:14px}
.pp .club img{width:72px;height:72px;object-fit:contain;flex:none}
.pp .club span{display:flex;flex-direction:column;gap:3px;min-width:0}
.pp .club b{font-size:18px;font-weight:800;color:#0b4fd6}
.pp .club em{font-style:normal;font-size:13px;font-weight:600}
.pp .club small{font-size:12px;color:var(--muted)}
.pp .club small strong{color:var(--ink)}
.pp .club:hover b{text-decoration:underline}
.pp .mvb{flex:1;min-height:120px;border-radius:14px;background:linear-gradient(135deg,#5aa9ff,#1d6bff);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:18px;box-shadow:0 10px 26px #1d6bff40}
.pp .mvb b{font-family:var(--font-sport),Inter,sans-serif;font-size:52px;line-height:1;font-weight:600}
.pp .mvb small{font-size:12px;opacity:.9}
.pp .mvb.none{background:#eef0f3;color:var(--muted);box-shadow:none}
.pp .sec{margin-top:36px}
.pp .tbl{overflow-x:auto;border:1px solid var(--line);border-radius:14px;background:#fff}
.pp table{border-collapse:collapse;width:100%;font-size:13.5px;white-space:nowrap}
.pp th,.pp td{padding:11px 12px;text-align:center;border-top:1px solid var(--line)}
.pp th{border-top:0;font-size:11.5px;color:var(--muted);font-weight:700;text-transform:uppercase;background:#f8f9fb}
.pp th:first-child,.pp td:first-child{text-align:left;position:sticky;left:0;background:#fff;font-weight:700}
.pp th:first-child{background:#f8f9fb}
.pp .empty{padding:22px;border:1px dashed #d1d5db;border-radius:14px;color:var(--muted);font-size:14px;background:#fff}
.pp .dg{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;align-items:stretch}
.pp .dg.two{grid-template-columns:minmax(0,1fr) minmax(0,1.25fr)}
.pp .vrt{display:grid;grid-template-columns:1fr 1fr;gap:14px;min-height:100%}
.pp .vc{position:relative;display:block;border-radius:14px;overflow:hidden;min-height:420px;background:#111}
.pp .vc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .3s}
.pp .vc:hover img{transform:scale(1.03)}
.pp .vc::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#000e 0%,#0000 60%)}
.pp .vc span{position:absolute;z-index:1;left:18px;right:18px;bottom:18px;height:150px;display:flex;flex-direction:column;justify-content:flex-start;gap:8px;color:#fff}
.pp .vc small{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;display:flex;align-items:center;gap:7px}
.pp .vc small::before{content:"";width:8px;height:12px;background:var(--red);transform:skewX(-20deg)}
.pp .vc b{font-family:var(--font-sport),Inter,sans-serif;font-size:21px;font-weight:600;line-height:1.2;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.pp .act{position:relative;display:block;border-radius:14px;overflow:hidden;min-height:340px;background:#111;margin:0}
.pp .act.pf .bgb{filter:blur(28px) brightness(.55);transform:scale(1.25)}
.pp .act.pf .fg{object-fit:contain;object-position:bottom;inset:8% 0 0 0;height:92%}
.pp .dg.two .dc{height:100%}
.pp .act figcaption{position:absolute;right:10px;bottom:8px;z-index:1;font-size:10px;color:#ffffffb3}
.pp .act img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.pp .act::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,#0008 0%,#0000 30%)}
.pp .act span{position:absolute;z-index:1;left:20px;right:20px;bottom:18px;color:#fff;display:flex;flex-direction:column;gap:6px}
.pp .act small{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:#fca5a5}
.pp .act b{font-family:var(--font-sport),Inter,sans-serif;font-size:22px;font-weight:600;line-height:1.2}
.pp .note{margin:-8px 0 12px;font-size:12.5px;color:var(--muted)}
.pp .dc.inj .st{display:flex;align-items:center;gap:10px;margin-bottom:8px}
.pp .dc.inj .st span{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.05em;padding:5px 10px;border-radius:999px;background:#fee2e2;color:#b91c1c}
.pp .dc.inj .st.ok span{background:#dcfce7;color:#15803d}
.pp .dc.inj .st small{font-size:11px;color:var(--muted)}
.pp .dc.inj p{font-size:13.5px;line-height:1.5;margin:0 0 8px}
.pp .dc.inj p.lg{color:#4b5563;font-size:13px}
.pp .dc.fill{display:flex;flex-direction:column;gap:6px;padding:12px}
.pp .dc.fill .im{position:relative;aspect-ratio:16/10;border-radius:10px;overflow:hidden;background:#e5e7eb}
.pp .dc.fill .im img{width:100%;height:100%;object-fit:cover}
.pp .dc.fill small{font-size:11px;color:var(--muted)}
.pp .dc.fill b{font-size:15px;line-height:1.3}
.pp td.l,.pp th.l{text-align:left}
.pp tr.tot td{font-weight:800;background:#f8f9fb;border-top:2px solid #d1d5db}
.pp .blk{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:22px;background:#fff;border:1px solid var(--line);border-radius:18px;padding:18px;margin-bottom:20px}
.pp .blk.rev .bg{order:2}
.pp .blk a{display:flex;flex-direction:column;gap:6px}
.pp .blk .im{position:relative;display:block;aspect-ratio:16/10;border-radius:12px;overflow:hidden;background:linear-gradient(135deg,#1f2937,#08090c)}
.pp .blk .im img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .3s}
.pp .blk a:hover .im img{transform:scale(1.03)}
.pp .blk .im i{position:absolute;left:12px;bottom:10px;color:#fff;font-style:normal;font-weight:800}
.pp .blk small{font-size:11px;color:var(--muted);margin-top:4px}
.pp .blk b{font-size:15px;line-height:1.3}
.pp .blk a:hover b{text-decoration:underline}
.pp .blk .bg b{font-family:var(--font-sport),Inter,sans-serif;font-size:clamp(20px,2vw,28px);font-weight:600;line-height:1.2}
.pp .blk .sm{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-content:start}
.pp .dc{background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px}
.pp .dc h3{font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;color:var(--red);margin:0 0 10px}
.pp .di div{display:flex;justify-content:space-between;gap:12px;font-size:13px;padding:7px 0;border-top:1px solid #f1f2f4}
.pp .di div:first-child{border-top:0}
.pp .di span{color:#4b5563}
.pp .di b{font-weight:800}
.pp .news{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px 18px}
.pp .news a{display:flex;flex-direction:column;gap:6px}
.pp .news .im{position:relative;aspect-ratio:16/10;border-radius:12px;overflow:hidden;background:linear-gradient(135deg,#1f2937,#08090c)}
.pp .news .im img{width:100%;height:100%;object-fit:cover;transition:transform .3s}
.pp .news a:hover .im img{transform:scale(1.03)}
.pp .news .im i{position:absolute;left:12px;bottom:10px;color:#fff;font-style:normal;font-weight:800;font-size:14px}
.pp .news small{font-size:11px;color:var(--muted);margin-top:4px}
.pp .news b{font-size:15px;line-height:1.3}
.pp .news a:hover b{text-decoration:underline}
@media(max-width:1000px){.pp .dg,.pp .dg.two{grid-template-columns:1fr}.pp .blk{grid-template-columns:1fr}.pp .blk.rev .bg{order:0}.pp .pc{grid-template-columns:1fr}.pp .news{grid-template-columns:repeat(2,minmax(0,1fr))}.pp .inf{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:640px){.pp table{font-size:11px}.pp th,.pp td{padding:8px 3px}.pp th{font-size:9.5px}.pp td:first-child,.pp th:first-child{white-space:normal;min-width:96px;max-width:118px;line-height:1.25}.pp td.l,.pp th.l{white-space:normal;min-width:70px}.pp .dg{grid-template-columns:1fr}.pp .w{padding:0 14px}.pp .pc{padding:16px}.pp .pcg{grid-template-columns:100px minmax(0,1fr);gap:14px}.pp .ph{width:100px;height:128px}.pp .news{grid-template-columns:1fr}.pp .mvb b{font-size:42px}}
.pp .pm,.pp .tmm{display:none}
@media(max-width:640px){
  .pp .pc{display:none}
  .pp .pm{display:block;margin-top:18px;background:#fff;border:1px solid var(--line);border-radius:18px;padding:16px 14px;box-shadow:0 8px 28px #0000000d}
  .pp .pm h1{font-size:28px;margin:0 0 14px}
  .pp .pmg{display:grid;grid-template-columns:118px minmax(0,1fr);gap:14px;align-items:start}
  .pp .pml{display:flex;flex-direction:column;gap:8px}
  .pp .pmph{width:118px;height:148px;border-radius:12px;overflow:hidden;background:linear-gradient(160deg,#e8ebf0,#cfd5de);display:grid;place-items:center}
  .pp .pmph img{width:100%;height:100%;object-fit:cover;object-position:top}
  .pp .pmph .no{font-family:var(--font-sport),Inter,sans-serif;font-size:40px;font-weight:700;color:#6b7280}
  .pp .pmv{border-radius:12px;background:linear-gradient(135deg,#5aa9ff,#1d6bff);color:#fff;display:flex;flex-direction:column;align-items:center;padding:9px 6px 8px;box-shadow:0 8px 20px #1d6bff40}
  .pp .pmv b{font-family:var(--font-sport),Inter,sans-serif;font-size:27px;line-height:1;font-weight:600}
  .pp .pmv small{font-size:10px;opacity:.9;margin-top:3px}
  .pp .pmc{display:flex;align-items:center;gap:9px;padding-bottom:10px;margin-bottom:8px;border-bottom:1px solid var(--line)}
  .pp .pmc img{width:34px;height:34px;object-fit:contain;flex:none}
  .pp .pmc span{display:flex;flex-direction:column;min-width:0}
  .pp .pmc b{font-size:15px;font-weight:800;color:#0b4fd6;line-height:1.15}
  .pp .pmc em{font-style:normal;font-size:11px;color:var(--muted);font-weight:600}
  .pp .pmi{display:flex;flex-direction:column;gap:5px;font-size:12px;line-height:1.3}
  .pp .pmi span{color:var(--muted)}
  .pp .pmi b{font-weight:700;display:inline-flex;align-items:center;gap:4px}
  .pp .pmi .fl{width:16px;height:11px;object-fit:cover;border-radius:2px}
  .pp .pmb{display:flex;gap:8px;margin-top:14px;overflow-x:auto;scrollbar-width:none}
  .pp .pmb div{flex:1 0 auto;display:flex;flex-direction:column;align-items:center;padding:8px 10px;border-radius:12px;background:#f3f5f9;border:1px solid var(--line)}
  .pp .pmb b{font-family:var(--font-sport),Inter,sans-serif;font-size:18px;line-height:1.1}
  .pp .pmb small{font-size:9.5px;color:var(--muted);white-space:nowrap}
  .pp table{font-size:10.5px}.pp th,.pp td{padding:7px 2px}.pp td:first-child,.pp th:first-child{min-width:84px;max-width:104px;padding-left:8px}
  .pp .tmm{display:block;font-weight:500;font-size:10px;color:var(--muted);margin-top:2px}
  .pp td.l,.pp th.l{display:none}
  .pp.dk .pm{background:#14161b;border-color:#262a33}.pp.dk .pmb div{background:#1a1d24;border-color:#262a33}.pp.dk .pmc b{color:#6ea8ff}
}
.pp.dk{background:#0b0d12;color:#e5e7eb;--line:#262a33;--muted:#9ca3af}
.pp.dk .pc,.pp.dk .tbl,.pp.dk .dc,.pp.dk .blk,.pp.dk .club,.pp.dk .empty{background:#14161b;border-color:#262a33}
.pp.dk th,.pp.dk th:first-child,.pp.dk tr.tot td{background:#1a1d24}
.pp.dk td:first-child{background:#14161b}
.pp.dk .bd{background:#1a1d24;border-color:#262a33}
.pp.dk .di div{border-color:#262a33}.pp.dk .di span{color:#9ca3af}
.pp.dk .club b{color:#8fb4ff}
`;

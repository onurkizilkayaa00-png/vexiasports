// /search?q=...: takım, oyuncu, lig ve branş araması. Kaynak: sitedeki ligler/branşlar + ESPN arama.
/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import SportsHeader from '@/app/_components/SportsHeader';
import SportsFooter from '@/app/_components/SportsFooter';
import { THEME_BOOT } from '@/app/_lib/theme';
import { ALL_BRANCHES, branchHref, compHref } from '@/app/_lib/sports';
import { ESPN_LEAGUES, LEAGUE_ORDER, leagueTeams, slugOf } from '@/app/_lib/espn';
import { LangProvider } from '@/app/_components/Lang';
import { lp, tr, type Lang } from '@/app/_lib/i18n';

export const searchMeta = (lang: Lang): Metadata => ({ title: lang === 'tr' ? 'Arama | Vexia Sports' : 'Search | Vexia Sports', robots: { index: false, follow: true } });
type Props = { searchParams: Promise<{ q?: string }> };
type Hit = { name: string; sub: string; href: string; img?: string; kind: string };

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').toLowerCase();

export default async function SearchView({ searchParams }: Props, lang: Lang = 'en') {
  const t = (x: string) => tr(lang, x);
  const L = (h: string) => lp(lang, h);
  const q = ((await searchParams).q || '').trim().slice(0, 80);
  const nq = norm(q);
  const hits: Hit[] = [];
  if (nq.length >= 2) {
    // ligler, branşlar, alt kategoriler
    for (const b of ALL_BRANCHES) {
      if (norm(b.name).includes(nq) || norm(b.short).includes(nq)) hits.push({ name: b.name, sub: 'Sport', href: branchHref(b), kind: 'sport' });
      for (const c of b.comps || []) if (norm(c.name).includes(nq)) hits.push({ name: c.name, sub: b.name, href: compHref(b, c), kind: 'competition' });
    }
    // takımlar (sitedeki ligler)
    const lists = await Promise.all(LEAGUE_ORDER.map(async (lg) => ({ lg, teams: await leagueTeams(lg) })));
    const seen = new Set<string>();
    for (const { lg, teams } of lists)
      for (const t of teams)
        if (norm(t.name).includes(nq) && !seen.has(t.id)) {
          seen.add(t.id);
          hits.push({ name: t.name, sub: ESPN_LEAGUES[lg].name, href: `/team/${t.slug}`, img: t.logo, kind: 'team' });
        }
    // oyuncular ve diğer sporcular (ESPN arama)
    try {
      const r = await fetch(`https://site.web.api.espn.com/apis/search/v2?query=${encodeURIComponent(q)}&limit=20`, { next: { revalidate: 3600 } });
      const d = r.ok ? await r.json() : null;
      for (const grp of d?.results || []) {
        if (grp.type !== 'player') continue;
        for (const p of grp.contents || []) {
          const id = String(p.uid || '').match(/a:(\d+)/)?.[1];
          const sport = String(p.uid || '').match(/s:(\d+)/)?.[1];
          if (!id) continue;
          const sl = `${slugOf(p.displayName)}-${id}`;
          // futbol (s:600) ve basketbol (s:40) → /player; diğerleri ESPN sayfası
          const href = sport === '600' || sport === '40' ? `/player/${sl}` : p.link?.web || '#';
          hits.push({ name: p.displayName, sub: p.subtitle || p.description || 'Player', href, img: p.image?.default, kind: 'player' });
        }
      }
    } catch {}
  }
  const groups: [string, Hit[]][] = [['Teams', hits.filter((h) => h.kind === 'team')], ['Players', hits.filter((h) => h.kind === 'player')], ['Competitions', hits.filter((h) => h.kind === 'competition')], ['Sports', hits.filter((h) => h.kind === 'sport')]];

  return (
    <LangProvider lang={lang}>
    <div className="vse" data-vx-root>
      <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      <style>{CSS}</style>
      <SportsHeader badge="Search" nav={ALL_BRANCHES.filter((b) => !b.group).slice(0, 12).map((b) => ({ name: b.short, href: branchHref(b) }))} />
      <main className="w">
        <form className="sf" action={L('/search')}>
          <input name="q" defaultValue={q} placeholder={t('Search teams, players, leagues, sports…')} autoFocus />
          <button type="submit">{t('Search')}</button>
        </form>
        {q && <p className="cnt">{lang === 'tr' ? `“${q}” için ${hits.length} sonuç` : `${hits.length} results for “${q}”`}</p>}
        {groups.filter(([, h]) => h.length).map(([gt, h]) => (
          <section key={gt}>
            <h2>{tr(lang, gt)}</h2>
            <div className="g">
              {h.slice(0, 24).map((x) => (
                <a key={x.href + x.name} href={L(x.href)} className="it">
                  {x.img ? <img src={x.img} alt="" /> : <span className="ph">{x.name.slice(0, 2)}</span>}
                  <span><b>{x.name}</b><small>{tr(lang, x.sub)}</small></span>
                </a>
              ))}
            </div>
          </section>
        ))}
        {q && !hits.length && <p className="cnt">{lang === 'tr' ? 'Sonuç bulunamadı. Başka bir isim deneyin.' : 'Nothing found. Try another name.'}</p>}
      </main>
      <SportsFooter lang={lang} />
    </div>
    </LangProvider>
  );
}

const CSS = `
.vse{font-family:Inter,system-ui,sans-serif;background:#fff;color:#0b0d12;min-height:100vh}
.vse a{color:inherit;text-decoration:none}
.vse .w{max-width:1100px;margin:0 auto;padding:0 24px 20px}
.vse .sf{display:flex;gap:10px;margin:34px 0 14px}
.vse .sf input{flex:1;min-width:0;height:52px;border:1px solid #e5e7eb;border-radius:14px;padding:0 18px;font:inherit;font-size:17px;outline:none;background:#fff;color:inherit}
.vse .sf input:focus{border-color:#111}
.vse .sf button{height:52px;padding:0 22px;border:0;border-radius:14px;background:#e5182a;color:#fff;font:inherit;font-weight:700;cursor:pointer}
.vse .cnt{color:#6b7280;font-size:14px}
.vse h2{display:flex;align-items:center;gap:10px;font-family:var(--font-sport),Inter,sans-serif;font-size:22px;font-weight:700;margin:28px 0 12px}
.vse h2::before{content:"";width:9px;height:16px;background:#e5182a;transform:skewX(-20deg)}
.vse .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.vse .it{display:flex;align-items:center;gap:12px;border:1px solid #e5e7eb;border-radius:12px;padding:10px 12px}
.vse .it:hover{border-color:#111}
.vse .it img,.vse .it .ph{width:40px;height:40px;object-fit:contain;border-radius:8px;flex:none}
.vse .it .ph{display:grid;place-items:center;background:#f3f4f6;font-weight:800;color:#6b7280;text-transform:uppercase}
.vse .it span{display:flex;flex-direction:column;min-width:0}
.vse .it b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.vse .it small{font-size:12px;color:#6b7280}
.vse.dk{background:#0b0d12;color:#e5e7eb}
.vse.dk .it,.vse.dk .sf input{border-color:#262a33;background:#14161b}
`;

// Haber detay sayfası (İngilizce: /news/[slug], Türkçe: /tr/news/[slug]).
// Tasarım thevexia.com haber sayfasına benzer; vurgu rengi siyah. Özet görünür, "Haberin tamamını oku" ile tam metin açılır.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SportsHeader from '@/app/_components/SportsHeader';
import SportsFooter from '@/app/_components/SportsFooter';
import { LangProvider } from '@/app/_components/Lang';
import { Progress, ReadMore, Share } from '@/app/_components/NewsArticle';
import { THEME_BOOT } from '@/app/_lib/theme';
import { BRANCHES, branchHref } from '@/app/_lib/sports';
import { latestNews, newsBySlug, newsPath, type SportNews } from '@/app/_lib/news';
import { lp, tr, type Lang } from '@/app/_lib/i18n';

export const SITE_URL = 'https://www.vexiasports.com';
const SITE_NAME = 'The Vexia Sports';

/* lig anahtarı → sitedeki sayfası */
const LG_HREF: Record<string, string> = {
  pl: '/premier-league', ucl: '/championsleague', uel: '/europa-league', uecl: '/conference-league', la: '/laliga', sa: '/seria',
  bl: '/bundesliga', l1: '/ligue1', sl: '/turkish-super-league', po: '/primeira-liga', ne: '/eredivisie', nba: '/nba',
  nfl: '/sport/american-football', f1: '/sport/motor-racing', atp: '/sport/tennis', football: '/football', basketball: '/sport/basketball',
};
const leagueHref = (s: SportNews) => LG_HREF[s.lg || ''] || '/';
const leagueName = (lang: Lang, s: SportNews) => tr(lang, s.league || 'Sports');

const short = (s: string, n = 158) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n - 1)) + '…');

export async function newsMeta(lang: Lang, slug: string): Promise<Metadata> {
  const s = await newsBySlug(lang, decodeURIComponent(slug));
  if (!s) return { title: SITE_NAME, robots: { index: false } };
  const url = newsPath(lang, s.slug);
  const description = short(s.summary);
  return {
    title: `${s.title} | ${SITE_NAME}`,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article', url, title: s.title, description, siteName: SITE_NAME, locale: lang === 'tr' ? 'tr_TR' : 'en_GB',
      publishedTime: s.published_at, section: leagueName(lang, s), ...(s.image ? { images: [{ url: s.image, alt: s.title }] } : {}),
    },
    twitter: { card: 'summary_large_image', title: s.title, description, ...(s.image ? { images: [s.image] } : {}) },
    robots: { index: true, follow: true, 'max-image-preview': 'large' },
  };
}

export default async function NewsView({ lang, slug }: { lang: Lang; slug: string }) {
  const s = await newsBySlug(lang, decodeURIComponent(slug));
  if (!s) notFound();
  const T = lang === 'tr';
  const more = (await latestNews(lang, 9)).filter((x) => x.id !== s.id).slice(0, 6);
  const body = s.body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const nav = BRANCHES.filter((b) => !b.group).slice(0, 12).map((b) => ({ name: b.short, href: branchHref(b) }));
  const date = new Date(s.published_at);
  const dateStr = date.toLocaleString(T ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: T ? 'Europe/Istanbul' : 'UTC' }) + (T ? '' : ' UTC');
  const url = SITE_URL + newsPath(lang, s.slug);
  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'NewsArticle', headline: s.title, description: short(s.summary), inLanguage: lang,
      ...(s.image ? { image: [s.image] } : {}), datePublished: s.published_at, dateModified: s.published_at, mainEntityOfPage: url,
      articleSection: leagueName(lang, s), articleBody: [s.summary, ...body].join('\n\n'),
      author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL, logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo-wordmark.png` } },
      isBasedOn: s.source_url,
    },
    {
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: T ? 'Ana Sayfa' : 'Home', item: SITE_URL + lp(lang, '/') },
        { '@type': 'ListItem', position: 2, name: leagueName(lang, s), item: SITE_URL + lp(lang, leagueHref(s)) },
        { '@type': 'ListItem', position: 3, name: s.title, item: url },
      ],
    },
  ];

  return (
    <LangProvider lang={lang}>
      <div className="vsp vna" data-vx-root>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
        <style>{CSS}</style>
        <SportsHeader badge={T ? 'Haberler' : 'News'} badgeHref="/" nav={nav} />
        <Progress />
        <main>
          <article className="vna-a">
            <nav className="vna-bc" aria-label="breadcrumb">
              <a href={lp(lang, '/')}>{T ? 'Ana Sayfa' : 'Home'}</a>
              <span>/</span>
              <a href={lp(lang, leagueHref(s))} className="on">{leagueName(lang, s)}</a>
            </nav>
            <h1>{s.title}</h1>
            <p className="vna-by">{T ? 'Yazan:' : 'By'} {SITE_NAME}</p>
            {s.image && (
              <figure className="vna-fig">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.image} alt={s.title} />
                {s.source_name && <figcaption>{s.source_name}</figcaption>}
              </figure>
            )}
            <div className="vna-meta">
              <time dateTime={s.published_at}>{dateStr}</time>
              <Share title={s.title} label={T ? 'Paylaş' : 'Share'} />
            </div>
            <div className="vna-text">
              <p className="vna-lbl">{T ? 'Özet' : 'The brief'}</p>
              <p className="vna-sum">“{s.summary}”</p>
              <ReadMore body={body} label={T ? 'Haberin tamamını oku' : 'Read full story'} />
              <div className="vna-src">
                <p className="vna-lbl sm">{T ? 'Kaynak' : 'Source'}</p>
                <a href={s.source_url} target="_blank" rel="noopener nofollow">{s.source_name || new URL(s.source_url).hostname} ↗</a>
              </div>
            </div>
          </article>

          {more.length > 0 && (
            <section className="vna-more-list">
              <h2>{T ? 'Diğer haberler' : 'More news'}</h2>
              <div className="g">
                {more.map((m) => (
                  <a key={m.id} href={newsPath(lang, m.slug)} className="c">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {m.image && <img src={m.image} alt="" loading="lazy" />}
                    <small>{leagueName(lang, m)}</small>
                    <b>{m.title}</b>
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
.vna{min-height:100vh;background:#fff;color:#111827}
.vna.dk{background:#0a0a0b;color:#f3f1ee}
.vna main{padding:26px 20px 70px}
.vna-a{max-width:640px;margin:0 auto;font-family:Georgia,'Times New Roman',serif}
.vna-bc{display:flex;gap:8px;font:700 10px/1 Inter,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#6b7280;margin:0 0 14px 76px}
.vna-bc a{color:#6b7280;text-decoration:none}.vna-bc a:hover{color:#000}
.vna-bc a.on{color:#000}
.vna.dk .vna-bc a.on{color:#fff}
.vna-a h1{font-size:34px;line-height:1.16;font-weight:400;letter-spacing:-.01em;margin:0 0 18px 76px}
.vna-by{font:600 12px/1 Inter,system-ui,sans-serif;margin:0 0 22px 76px}
.vna-fig{margin:0}
.vna-fig img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;background:#e5e7eb}
.vna-fig figcaption{font:500 9.5px/1 Inter,system-ui,sans-serif;color:#6b7280;margin-top:8px}
.vna-meta{display:flex;justify-content:space-between;align-items:center;border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb;margin-top:16px;padding:10px 0;font:700 9.5px/1 Inter,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#4b5563}
.vna.dk .vna-meta{border-color:#262626;color:#a3a3a3}
.vna-share{display:inline-flex;align-items:center;gap:5px;background:none;border:0;cursor:pointer;font:inherit;color:inherit;letter-spacing:inherit;text-transform:uppercase}
.vna-text{margin:30px 0 0 76px}
.vna-lbl{font:700 15px/1 Inter,system-ui,sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#000;margin:0 0 14px}
.vna.dk .vna-lbl{color:#fff}
.vna-lbl.sm{font-size:10.5px;letter-spacing:.2em;margin-bottom:10px}
.vna-sum{font-size:19px;line-height:1.6;font-style:italic;border-left:3px solid #000;padding-left:18px;margin:0}
.vna.dk .vna-sum{border-color:#fff}
.vna-more{margin-top:28px;background:#000;color:#fff;border:0;border-radius:2px;padding:10px 16px;font:800 11px/1 Inter,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;cursor:pointer}
.vna-more:hover{background:#262626}
.vna.dk .vna-more{background:#fff;color:#000}
.vna-body{margin-top:26px}
.vna-body p{font-size:19px;line-height:1.7;margin:0 0 20px}
.vna-src{border-top:1px solid #e5e7eb;margin-top:30px;padding-top:18px}
.vna.dk .vna-src{border-color:#262626}
.vna-src a{display:inline-block;font:600 12px/1 Inter,system-ui,sans-serif;color:inherit;text-decoration:none;border:1px solid #d1d5db;border-radius:999px;padding:8px 12px}
.vna-src a:hover{border-color:#000}
.vna-prog{position:fixed;top:0;bottom:0;right:max(14px,calc((100% - 1360px)/2));width:2px;background:#e5e7eb;z-index:40;pointer-events:none}
.vna.dk .vna-prog{background:#262626}
.vna-prog i{position:absolute;top:0;left:0;right:0;background:#000;border-radius:2px}
.vna-prog i::after{content:'';position:absolute;bottom:-3px;left:50%;width:7px;height:7px;border-radius:50%;background:#000;transform:translateX(-50%)}
.vna.dk .vna-prog i,.vna.dk .vna-prog i::after{background:#fff}
.vna-more-list{max-width:980px;margin:60px auto 0;border-top:3px solid #000;padding-top:20px;font-family:Inter,system-ui,sans-serif}
.vna.dk .vna-more-list{border-color:#fff}
.vna-more-list h2{font:800 20px/1 var(--font-sport),Inter,sans-serif;text-transform:uppercase;margin:0 0 18px}
.vna-more-list .g{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.vna-more-list .c{color:inherit;text-decoration:none;display:flex;flex-direction:column;gap:7px}
.vna-more-list .c img{width:100%;aspect-ratio:16/9;object-fit:cover;background:#e5e7eb}
.vna-more-list .c small{font-size:10px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#6b7280}
.vna-more-list .c b{font:400 17px/1.3 Georgia,serif}
.vna-more-list .c:hover b{text-decoration:underline}
@media(max-width:760px){
  .vna main{padding:18px 16px 50px}
  .vna-bc,.vna-a h1,.vna-by,.vna-text{margin-left:0}
  .vna-a h1{font-size:27px}
  .vna-fig{margin:0 -16px}
  .vna-fig figcaption{padding:0 16px}
  .vna-sum,.vna-body p{font-size:17.5px}
  .vna-prog{display:none}
  .vna-more-list .g{grid-template-columns:1fr 1fr;gap:14px}
  .vna-more-list .c b{font-size:15px}
}
`;

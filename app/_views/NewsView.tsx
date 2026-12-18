// Haber detay sayfası (İngilizce: /news/[slug], Türkçe: /tr/news/[slug]).
// Tasarım thevexia.com haber sayfasına benzer; vurgu rengi siyah. Özet görünür, "Haberin tamamını oku" ile tam metin açılır.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SportsHeader from '@/app/_components/SportsHeader';
import SportsFooter from '@/app/_components/SportsFooter';
import { LangProvider } from '@/app/_components/Lang';
import { Progress, ReadMore, Share } from '@/app/_components/NewsArticle';
import { BODY_MARK } from '@/app/_lib/newsBody';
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
  // 'diğer haberler' sorgusu haberin bulunmasını beklemeden aynı anda başlar
  const moreP = latestNews(lang, 9);
  moreP.catch(() => {});
  const s = await newsBySlug(lang, decodeURIComponent(slug));
  if (!s) notFound();
  const T = lang === 'tr';
  const more = (await moreP).filter((x) => x.id !== s.id).slice(0, 6);
  // haberin derlendiği kaynaklar (eski kayıtlarda tek kaynak)
  const srcs = s.sources?.length ? s.sources : [{ name: s.source_name || new URL(s.source_url).hostname, url: s.source_url.split('#')[0] }];
  // robot yalnızca özet yazar: gövde işaretliyse tam metin ilk tıklamada yazılır
  const pending = !s.body || s.body.startsWith(BODY_MARK);
  const body = pending ? [] : s.body.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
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
      isBasedOn: (s.sources?.length ? s.sources.map((x) => x.url) : [s.source_url.split('#')[0]]),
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
        <SportsHeader badge={T ? 'Haberler' : 'News'} badgeHref="/" nav={nav} alwaysDark hideNavMobile />
        <main>
          <div className="vna-wrap">
            <Progress />
            <section className="vna-head">
              <nav className="vna-bc" aria-label="breadcrumb">
                <a href={lp(lang, '/')}>{T ? 'Ana Sayfa' : 'Home'}</a>
                <span>/</span>
                <a href={lp(lang, leagueHref(s))} className="on">{leagueName(lang, s)}</a>
              </nav>
              <h1>{s.title}</h1>
              <p className="vna-by">{T ? 'Yazan:' : 'By'} {SITE_NAME}</p>
            </section>
            <section className="vna-media">
              {s.image && (
                <figure className="vna-fig">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={s.image} alt={s.title} style={{ objectPosition: 'center top' }} />
                  {s.source_name && <figcaption>{s.source_name}</figcaption>}
                </figure>
              )}
              <div className="vna-meta">
                <time dateTime={s.published_at}>{dateStr}</time>
                <Share title={s.title} label={T ? 'Paylaş' : 'Share'} />
              </div>
            </section>
            <article className="vna-main">
              <p className="vna-lbl">{T ? 'Özet' : 'The brief'}</p>
              <p className="vna-sum">“{s.summary}”</p>
              <ReadMore body={pending ? [s.summary] : body} label={T ? 'Haberin tamamını oku' : 'Read full story'} pendingId={pending ? s.id : undefined} loadingLabel={T ? 'Haber yazılıyor…' : 'Writing the story…'} errorLabel={T ? 'Haber şu an yüklenemedi, tekrar deneyin.' : 'Could not load the story, please try again.'} />
              <div className="vna-src">
                <p className="vna-lbl sm">{srcs.length > 1 ? (T ? 'Kaynaklar' : 'Sources') : T ? 'Kaynak' : 'Source'}</p>
                <div className="ch">
                  {srcs.map((x) => (
                    <a key={x.url} href={x.url} target="_blank" rel="noopener nofollow">{x.name} ↗</a>
                  ))}
                </div>
              </div>
            </article>
          </div>
          {more[0] && (
            <a className="vna-next" href={newsPath(lang, more[0].slug)} aria-label={`${T ? 'Sonraki haber' : 'Next story'}: ${more[0].title}`}>
              <span className="pv"><small>{T ? 'Sonraki haber' : 'Next story'}</small><b>{more[0].title}</b></span>
              <span className="tb">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                <em>{T ? 'Sonraki haber' : 'Next story'}</em>
              </span>
            </a>
          )}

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

const SERIF = `ui-serif,Georgia,Cambria,'Times New Roman',Times,serif`;
const SANS = `Inter,system-ui,-apple-system,sans-serif`;
/* ölçüler thevexia.com haber sayfasıyla aynı; vurgu rengi kırmızı yerine siyah */
const CSS = `
.vna{min-height:100vh;background:#fff;color:#111827}
.vna.dk{background:#0a0a0b;color:#f3f1ee}
.vna main{padding:0 0 70px}
.vna-wrap{position:relative;overflow-anchor:none}
.vna-head{max-width:768px;margin:0 auto;padding:40px 16px 24px}
.vna-bc{display:flex;flex-wrap:wrap;gap:4px 8px;font:700 11px/1.4 ${SANS};letter-spacing:.1em;text-transform:uppercase;margin:0 0 16px}
.vna-bc a{color:#6b7280;text-decoration:none}.vna-bc a:hover{color:#000}
.vna-bc span{color:#d1d5db}
.vna-bc a.on{color:#000}.vna-bc a.on:hover{text-decoration:underline}
.vna.dk .vna-bc a{color:#a3a3a3}.vna.dk .vna-bc a.on{color:#fff}.vna.dk .vna-bc span{color:#525252}
.vna-head h1{font:400 46px/1.12 ${SERIF};letter-spacing:-.025em;margin:0}
.vna-by{font:600 14px/1 ${SANS};margin:24px 0 0}
.vna-media{max-width:993px;margin:0 auto 32px;padding:0 16px}
.vna-fig{margin:0}
.vna-fig img{width:100%;height:442px;object-fit:cover;display:block;background:#e5e7eb;box-shadow:0 1px 2px #0000000d}
.vna-fig figcaption{font:400 10px/1 ${SANS};letter-spacing:.025em;color:#6b7280;margin-top:8px}
.vna-meta{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb;margin-top:16px;padding:12px 0;font:500 11px/1 ${SANS};letter-spacing:.05em;text-transform:uppercase;color:#4b5563}
.vna.dk .vna-meta{border-color:#262626;color:#a3a3a3}
.vna-share{display:inline-flex;align-items:center;gap:4px;background:none;border:0;cursor:pointer;font:inherit;color:inherit;letter-spacing:inherit;text-transform:uppercase}
.vna-share:hover{color:#000}.vna.dk .vna-share:hover{color:#fff}
.vna-main{max-width:768px;margin:0 auto;padding:0 16px 48px;font-family:${SERIF}}
.vna-lbl{font:700 20px/1.2 ${SANS};letter-spacing:.25em;text-transform:uppercase;color:#000;margin:0 0 8px}
.vna.dk .vna-lbl{color:#fff}
.vna-lbl.sm{font-size:11px;letter-spacing:.2em;margin-bottom:12px}
.vna-sum{font:italic 400 24px/37px ${SERIF};border-left:3px solid #000;padding-left:20px;margin:0 0 32px}
.vna.dk .vna-sum{border-color:#fff;color:#e5e5e5}
.vna-prev p{font:400 19px/30px ${SERIF};color:#374151b3;margin:0 0 16px;cursor:pointer;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;-webkit-mask-image:linear-gradient(to bottom,rgba(0,0,0,.9) 15%,rgba(0,0,0,.08) 100%);mask-image:linear-gradient(to bottom,rgba(0,0,0,.9) 15%,rgba(0,0,0,.08) 100%)}
.vna.dk .vna-prev p{color:#d4d4d48c}
html{overflow-anchor:none}
.vna-more{margin-top:8px;background:#000;color:#fff;border:0;border-radius:2px;padding:10px 20px;font:700 12px/1 ${SANS};letter-spacing:.1em;text-transform:uppercase;cursor:pointer;transition:background .2s}
.vna-more:hover{background:#262626}
.vna.dk .vna-more{background:#fff;color:#000}.vna.dk .vna-more:hover{background:#e5e5e5}
.vna-body p{font:400 21px/34px ${SERIF};margin:0 0 24px}
.vna-body p.dc::after{content:'';display:table;clear:both}
.vna-body p.dc span{float:left;font:700 68px/54px ${SERIF};padding:8px 12px 4px 0;color:#000}
.vna.dk .vna-body p.dc span{color:#fff}
@media(max-width:700px){.vna-body p.dc span{float:none;font:inherit;padding:0;color:inherit}.vna-body p.dc::after{display:none}}
.vna-src{border-top:1px solid #e5e7eb;margin-top:32px;padding-top:20px}
.vna.dk .vna-src{border-color:#262626}
.vna-src .ch{display:flex;flex-wrap:wrap;gap:8px}
.vna-src a{display:inline-block;font:600 13px/1 ${SANS};color:#1f2937;text-decoration:none;border:1px solid #d1d5db;border-radius:999px;padding:8px 12px;transition:.2s}
.vna-src a:hover{border-color:#000;color:#000}
.vna.dk .vna-src a{color:#e5e5e5;border-color:#404040}.vna.dk .vna-src a:hover{border-color:#fff;color:#fff}
/* sağdaki okuma çubuğu: haber alanı boyunca uzanır, çubuk ekrana yapışık */
.vna-bar{display:none;pointer-events:none;position:absolute;right:256px;top:0;bottom:0;width:3px;z-index:20}
.vna-bar .in{position:sticky;top:112px;height:calc(100vh - 9rem)}
.vna-bar .tr{width:100%;height:100%;border-radius:999px;background:#e5e7eb;position:relative}
.vna.dk .vna-bar .tr{background:#262626}
.vna-bar i{display:block;width:100%;background:#000;border-radius:999px;position:relative;transition:height .15s ease-out}
.vna-bar i::after{content:'';position:absolute;bottom:0;left:50%;width:8px;height:8px;border-radius:50%;background:#000;transform:translate(-50%,50%);box-shadow:0 2px 4px #0003}
.vna.dk .vna-bar i,.vna.dk .vna-bar i::after{background:#fff}
@media(min-width:1280px){.vna-bar{display:block}}
/* sağ kenarda "Sonraki haber" sekmesi (üzerine gelince başlık açılır) */
.vna-next{display:none;position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:40;color:#fff;text-decoration:none}
.vna-next .tb{position:relative;width:52px;height:132px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:#000;border-radius:16px 0 0 16px;box-shadow:0 8px 24px #0000004d}
.vna-next .tb em{font:700 10px/1 ui-monospace,Menlo,monospace;font-style:normal;letter-spacing:.1em;text-transform:uppercase;writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap}
.vna-next .pv{position:absolute;right:100%;top:0;height:100%;width:180px;display:flex;flex-direction:column;justify-content:center;gap:4px;padding:0 16px;background:#000;border-radius:16px 0 0 16px;opacity:0;transform:translateX(8px);transition:.2s;pointer-events:none}
.vna-next .pv small{font:700 10px/1 ui-monospace,Menlo,monospace;letter-spacing:.1em;text-transform:uppercase;opacity:.8}
.vna-next .pv b{font:400 13px/1.35 ${SERIF};display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.vna-next:hover .pv{opacity:1;transform:none}
.vna-next:hover .tb{border-radius:0}
.vna.dk .vna-next,.vna.dk .vna-next .tb,.vna.dk .vna-next .pv{background:#fff;color:#000}
.vna.dk .vna-next{background:none}
@media(min-width:640px){.vna-next{display:block}}
.vna-more-list{max-width:993px;margin:20px auto 0;padding:20px 16px 0;font-family:${SANS}}
.vna-more-list h2{font:800 20px/1 var(--font-sport),${SANS};text-transform:uppercase;margin:0 0 18px;border-top:3px solid #000;padding-top:20px}
.vna.dk .vna-more-list h2{border-color:#fff}
.vna-more-list .g{display:grid;grid-template-columns:repeat(3,1fr);gap:22px}
.vna-more-list .c{color:inherit;text-decoration:none;display:flex;flex-direction:column;gap:7px}
.vna-more-list .c img{width:100%;aspect-ratio:16/9;object-fit:cover;background:#e5e7eb}
.vna-more-list .c small{font-size:10px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#6b7280}
.vna-more-list .c b{font:400 17px/1.3 ${SERIF}}
.vna-more-list .c:hover b{text-decoration:underline}
@media(max-width:639px){
  .vna-head{padding-top:16px}
  .vna-head h1{font-size:36px}
  .vna-fig img{height:auto;aspect-ratio:16/10}
  .vna-sum{font-size:19px;line-height:30px}
  .vna-lbl{font-size:18px}
  .vna-prev p{font-size:18px}
  .vna-body p{font-size:19px;line-height:32px}
  .vna-more-list .g{grid-template-columns:1fr 1fr;gap:14px}
  .vna-more-list .c b{font-size:15px}
}
`;

// Site haritası: ana sayfalar (İngilizce + Türkçe) ve robotun yazdığı haberler.
import type { MetadataRoute } from 'next';
import { BRANCHES, branchHref } from '@/app/_lib/sports';
import { newsForSitemap, newsPath } from '@/app/_lib/news';

const SITE = 'https://www.vexiasports.com';
export const revalidate = 900;

const LEAGUES = ['/premier-league', '/laliga', '/seria', '/bundesliga', '/ligue1', '/turkish-super-league', '/primeira-liga', '/eredivisie', '/championsleague', '/europa-league', '/conference-league', '/nba'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['/', '/live', ...LEAGUES, ...BRANCHES.map(branchHref)];
  const uniq = [...new Set(pages)];
  const now = new Date();
  const out: MetadataRoute.Sitemap = uniq.map((p) => ({
    url: SITE + (p === '/' ? '' : p),
    lastModified: now,
    changeFrequency: p === '/' || p === '/live' ? 'hourly' : 'daily',
    priority: p === '/' ? 1 : 0.8,
    alternates: { languages: { en: SITE + (p === '/' ? '' : p), tr: SITE + '/tr' + (p === '/' ? '' : p) } },
  }));
  out.push(...uniq.map((p) => ({ url: SITE + '/tr' + (p === '/' ? '' : p), lastModified: now, changeFrequency: 'daily' as const, priority: p === '/' ? 1 : 0.8 })));
  const news = await newsForSitemap();
  out.push(...news.map((n) => ({ url: SITE + newsPath(n.lang, n.slug), lastModified: new Date(n.published_at), changeFrequency: 'weekly' as const, priority: 0.7 })));
  return out;
}

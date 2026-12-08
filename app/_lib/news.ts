// Robotun yazdığı haberler (Supabase "sport_news" tablosu). Site yalnızca okur (publishable anahtar).
import type { Lang } from './i18n';

const URL_BASE = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY || '';

export type SportNews = {
  id: number; lang: Lang; slug: string; title: string; summary: string; body: string; image?: string;
  lg?: string; league?: string; source_name?: string; source_url: string; published_at: string;
};

const COLS = 'id,lang,slug,title,summary,image,lg,league,source_name,source_url,published_at';

async function q<T>(path: string, revalidate = 300): Promise<T[]> {
  if (!URL_BASE || !KEY) return [];
  try {
    const r = await fetch(`${URL_BASE}/rest/v1/${path}`, { headers: { apikey: KEY }, next: { revalidate, tags: ['sport-news'] } });
    return r.ok ? ((await r.json()) as T[]) : [];
  } catch {
    return [];
  }
}

export const newsPath = (lang: Lang, slug: string) => `${lang === 'tr' ? '/tr' : ''}/news/${slug}`;

export async function newsBySlug(lang: Lang, slug: string): Promise<SportNews | null> {
  const rows = await q<SportNews>(`sport_news?select=*&lang=eq.${lang}&slug=eq.${encodeURIComponent(slug)}&limit=1`);
  return rows[0] || null;
}

/** en yeni haberler (isteğe bağlı lig filtresi) — tam metin olmadan */
export async function latestNews(lang: Lang, n = 30, lg?: string): Promise<SportNews[]> {
  return q<SportNews>(`sport_news?select=${COLS}&lang=eq.${lang}${lg ? `&lg=eq.${lg}` : ''}&order=published_at.desc&limit=${n}`, 120);
}

/** site haritası için: adres ve tarih */
export async function newsForSitemap(): Promise<Pick<SportNews, 'lang' | 'slug' | 'published_at'>[]> {
  return q(`sport_news?select=lang,slug,published_at&order=published_at.desc&limit=2000`, 900);
}

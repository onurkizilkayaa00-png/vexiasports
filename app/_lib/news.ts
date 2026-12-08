// Robotun yazdığı haberler (Supabase "sport_news" tablosu). Site yalnızca okur (publishable anahtar).
import type { Lang } from './i18n';

const URL_BASE = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const KEY = process.env.SUPABASE_PUBLISHABLE_KEY || '';

export type SportNews = {
  id: number; lang: Lang; slug: string; title: string; summary: string; body: string; image?: string;
  lg?: string; league?: string; source_name?: string; source_url: string; published_at: string;
  hero_ok?: boolean; flash?: boolean;
};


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
  // select=* : hero_ok / flash sütunları eklenmemiş olsa da çalışsın
  return q<SportNews>(`sport_news?select=*&lang=eq.${lang}${lg ? `&lg=eq.${lg}` : ''}&order=published_at.desc&limit=${n}`, 60);
}

/** site haritası için: adres ve tarih */
export async function newsForSitemap(): Promise<Pick<SportNews, 'lang' | 'slug' | 'published_at'>[]> {
  return q(`sport_news?select=lang,slug,published_at&order=published_at.desc&limit=2000`, 900);
}

/* başlık benzerliği: aynı olayı anlatan haberleri ayıklamak için */
const STOP = new Set('the a an and or of to in on for with at by from as is are was were be has have after over into its it this that new says will amid vs ve bir ile için bu da de den mi ne olan oldu etti'.split(' '));
export function titleTokens(t: string): Set<string> {
  return new Set(t.toLocaleLowerCase('tr').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2 && !STOP.has(w)));
}
export function sameStory(a: Set<string>, b: Set<string>): boolean {
  if (!a.size || !b.size) return false;
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return n / Math.min(a.size, b.size) >= 0.5 && n >= 2;
}

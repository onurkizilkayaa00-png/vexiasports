// Haberi kaydeder. hero_ok / flash sütunları henüz eklenmediyse onlarsız tekrar dener.
import { db } from './db.mjs';
import { slugify } from './util.mjs';
import { LEAGUES } from '../sources.mjs';

export function makeRow({ lang, title, summary, body, image, heroOk = true, flash = false, lg, source, url, sources }) {
  const t = String(title).trim();
  return {
    lang,
    slug: slugify(t, 70),
    title: t,
    summary: String(summary).trim(),
    body: (Array.isArray(body) ? body : [body]).map((p) => String(p).trim()).filter(Boolean).join('\n\n'),
    image,
    lg,
    league: LEAGUES[lg] || 'Sports',
    source_name: source,
    source_url: url,
    published_at: new Date().toISOString(),
    hero_ok: heroOk,
    flash,
    sources: sources || [{ name: source, url: url.split('#')[0] }],
  };
}

let noExtraCols = false;
let noSources = false;
// adres yalnızca başlıktan; aynı adres varsa sonuna -2, -3 ... eklenir
async function freeSlug(lang, slug) {
  const rows = await db.select(`sport_news?select=slug&lang=eq.${lang}&slug=like.${encodeURIComponent(slug)}*&limit=200`).catch(() => []);
  const used = new Set(rows.map((r) => r.slug));
  if (!used.has(slug)) return slug;
  for (let i = 2; ; i++) if (!used.has(`${slug}-${i}`)) return `${slug}-${i}`;
}

export async function save(row) {
  if (!row._slugChecked) row = { ...row, slug: await freeSlug(row.lang, row.slug), _slugChecked: true };
  const { _slugChecked, ...clean } = row;
  const r0 = clean;
  const r = noExtraCols ? (({ hero_ok, flash, sources, ...rest }) => rest)(r0) : noSources ? (({ sources, ...rest }) => rest)(r0) : r0;
  try {
    await db.insert('sport_news', r, { returning: false, upsertOn: 'source_url', ignoreDuplicates: true });
  } catch (e) {
    if (!noSources && /sources/.test(e.message)) {
      noSources = true;
      return save(row);
    }
    if (!noExtraCols && /hero_ok|flash/.test(e.message)) {
      noExtraCols = true;
      return save(row);
    }
    throw e;
  }
}

/** son kaydedilen haberlerin kaynak adresleri ve başlıkları (tekrarı önlemek için) */
export async function recent(limit = 600) {
  return db.select(`sport_news?select=lang,lg,title,source_url,created_at,image&order=created_at.desc&limit=${limit}`);
}

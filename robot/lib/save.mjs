// Haberi kaydeder. hero_ok / flash sütunları henüz eklenmediyse onlarsız tekrar dener.
import { db } from './db.mjs';
import { slugify } from './util.mjs';
import { LEAGUES } from '../sources.mjs';

export function makeRow({ lang, title, summary, body, image, heroOk = true, flash = false, lg, source, url, sources }) {
  const t = String(title).trim();
  return {
    lang,
    slug: `${slugify(t, 70)}-${Date.now().toString(36).slice(-5)}`,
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
export async function save(row) {
  const r = noExtraCols ? (({ hero_ok, flash, sources, ...rest }) => rest)(row) : noSources ? (({ sources, ...rest }) => rest)(row) : row;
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
  return db.select(`sport_news?select=lang,title,source_url,created_at&order=created_at.desc&limit=${limit}`);
}

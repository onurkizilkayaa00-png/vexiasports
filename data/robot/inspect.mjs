import { db } from './lib/db.mjs';
const rows = await db.select(`sport_news?select=lang,lg,title,source_url,created_at&created_at=gte.${new Date(Date.now() - 12 * 3600000).toISOString()}&order=created_at.desc&limit=200`);
const byH = {};
for (const r of rows) { const h = r.created_at.slice(0, 13); byH[h] = (byH[h] || 0) + 1; }
console.log(JSON.stringify(byH));
for (const r of rows.slice(0, 25)) console.log(r.created_at.slice(11, 16), r.lang, r.lg, r.title.slice(0, 70), /#/.test(r.source_url) ? r.source_url.split('#')[1] : '');

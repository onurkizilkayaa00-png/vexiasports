import fs from 'fs';
const U = process.env.SUPABASE_URL.replace(/\/+$/, ''), K = process.env.SUPABASE_SECRET_KEY;
const since = new Date(Date.now() - 20 * 3600000).toISOString();
const rows = await fetch(`${U}/rest/v1/sport_news?select=title,image,lang&source_url=like.*%23preview*&lang=eq.en&created_at=gte.${since}&limit=50`, { headers: { apikey: K, Authorization: `Bearer ${K}` } }).then((r) => r.json());
fs.rmSync('data/imgs', { recursive: true, force: true }); fs.mkdirSync('data/imgs');
let i = 0;
for (const r of rows) { const b = Buffer.from(await (await fetch(r.image.split('#')[0])).arrayBuffer()); fs.writeFileSync(`data/imgs/${String(i++).padStart(2, '0')}_${r.title.slice(0, 30).replace(/[^A-Za-z]+/g, '_')}.img`, b); console.log(r.title, r.image.slice(0, 90)); }

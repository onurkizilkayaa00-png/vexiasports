import fs from 'fs';
import sharp from 'sharp';
import { db } from './lib/db.mjs';
const slugs = [...fs.readFileSync('data/shots/tr_hero.txt', 'utf8').split('\n'), ...fs.readFileSync('data/shots/en_hero.txt', 'utf8').split('\n')].map((l) => l.match(/\/news\/(.+)$/)?.[1]).filter(Boolean);
for (const slug of slugs) {
  const [r] = await db.select(`sport_news?select=title,image&slug=eq.${encodeURIComponent(slug)}`);
  if (!r?.image) continue;
  try {
    const buf = Buffer.from(await (await fetch(r.image.split('#')[0])).arrayBuffer());
    const g = await sharp(buf).resize(320, 180, { fit: 'cover' }).greyscale().convolve({ width: 3, height: 3, kernel: [-1, -1, -1, -1, 8, -1, -1, -1, -1] }).raw().toBuffer();
    let low = 0, tot = 0;
    for (let by = 0; by < 180; by += 10) for (let bx = 0; bx < 320; bx += 10) { let s = 0; for (let y = by; y < by + 10; y++) for (let x = bx; x < bx + 10; x++) s += g[y * 320 + x]; tot++; if (s / 100 < 6) low++; }
    console.log((low / tot).toFixed(2), r.title.slice(0, 60));
  } catch (e) { console.log('err', r.title.slice(0, 40)); }
}

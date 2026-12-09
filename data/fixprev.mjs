// bugünkü maç önü haberlerinin fotoğraflarını iki takımın gerçek fotoğrafıyla yeniden seç (yanlış oyuncu fotoğrafları için)
import { db } from './robot/lib/db.mjs';
import { bestImage, pickImage } from './robot/lib/image.mjs';
import { teamWords } from './robot/lib/teamimg.mjs';
const SITE = 'https://site.api.espn.com/apis/site/v2/sports';
const since = new Date(Date.now() - 20 * 3600000).toISOString();
const rows = await db.select(`sport_news?select=id,lang,title,source_url,image,lg&source_url=like.*%23preview*&created_at=gte.${since}&limit=200`);
const PATH = { ucl: 'soccer/uefa.champions', uel: 'soccer/uefa.europa', uecl: 'soccer/uefa.europa.conf' };
const cache = {};
for (const r of rows) {
  const id = r.source_url.match(/gameId\/(\d+)/)?.[1];
  const path = PATH[r.lg];
  if (!id || !path) { console.log('skip', r.lg, r.title); continue; }
  if (!cache[id]) {
    const sum = await fetch(`${SITE}/${path}/summary?event=${id}`).then((x) => x.json());
    const cs = (sum.header?.competitions?.[0]?.competitors || []).map((c) => c.team);
    const t = cs.map((x) => x.displayName);
    let b = await bestImage([], [`${t[0]} ${t[1]}`, `${t[0]} vs ${t[1]}`], 'en', [teamWords(cs[0]), teamWords(cs[1])]);
    if (!b.heroOk) { const v = await pickImage((sum.gameInfo?.venue?.images || []).map((i) => i.href)); if (v.image) b = { ...v, heroOk: true, venue: true }; }
    cache[id] = b;
    console.log(t.join(' - '), JSON.stringify(cache[id]));
  }
  const b = cache[id];
  if (!cache['dl' + id] && b.image) { cache['dl' + id] = 1; const fs = await import('fs'); fs.mkdirSync('data/imgs', { recursive: true }); const buf = Buffer.from(await (await fetch(b.image.split('#')[0])).arrayBuffer()); fs.writeFileSync(`data/imgs/${id}.img`, buf); }
  if (b.image && b.heroOk) { await db.update(`sport_news?id=eq.${r.id}`, { image: b.image, hero_ok: true }); console.log('updated', r.lang, r.title); }
  else console.log('kept', r.lang, r.title, r.image);
}

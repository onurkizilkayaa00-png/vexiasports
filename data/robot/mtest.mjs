// test: maç fotoğrafı seçimi + manşet kesimi (1290x385) önizlemesi
import fs from 'fs';
import sharp from 'sharp';
import { matchImage } from './lib/matchimg.mjs';
import { closeUp } from './lib/image.mjs';
const SITE = 'https://site.api.espn.com/apis/site/v2/sports';
const H = 3600000;
const day = (d) => new Date(Date.now() + 3 * H + d * 24 * H).toISOString().slice(0, 10).replace(/-/g, '');
fs.mkdirSync('data/imgs', { recursive: true });
const games = [];
for (const d of [-1, 0]) {
  const j = await fetch(`${SITE}/soccer/uefa.champions/scoreboard?dates=${day(d)}`).then((r) => r.json());
  for (const e of j.events || []) games.push(e);
}
const want = /Galatasaray|Fenerbah|Bayern|Stuttgart|Roma|Viking|Betis|Arsenal|Liverpool|Barcelona/;
let n = 0;
for (const e of games.filter((e) => want.test(e.name))) {
  const sum = await fetch(`${SITE}/soccer/uefa.champions/summary?event=${e.id}`).then((r) => r.json());
  const teams = [...(sum.header?.competitions?.[0]?.competitors || [])].sort((a, b) => (a.homeAway === 'home' ? 0 : 1) - (b.homeAway === 'home' ? 0 : 1));
  const kind = e.status.type.state === 'post' ? 'final' : 'preview';
  for (const lang of ['tr', 'en']) {
    if (lang === 'tr' && !/Galatasaray|Fenerbah|Bayern|Roma/.test(e.name)) continue;
    const t0 = Date.now();
    const r = await matchImage(sum, teams, lang, kind);
    console.log(`${lang} ${kind} ${e.name} (${Math.round((Date.now() - t0) / 1000)}s) heroOk=${r.heroOk} ${r.image?.slice(0, 140)}`);
    if (!r.image) continue;
    console.log('   ', JSON.stringify(await closeUp(r.image.split('#')[0])));
    try {
      const [u, fy] = [r.image.split('#')[0], Number((r.image.match(/fy=(\d+)/) || [])[1] ?? 50)];
      const buf = Buffer.from(await (await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0' } })).arrayBuffer());
      const m = await sharp(buf).metadata();
      const dispH = Math.round((m.height * 1290) / m.width);
      const big = await sharp(buf).resize(1290, dispH, { fit: 'fill' }).toBuffer();
      const top = dispH > 385 ? Math.round(((dispH - 385) * fy) / 100) : 0;
      await sharp(big).extract({ left: 0, top, width: 1290, height: Math.min(385, dispH) }).resize(645).jpeg().toFile(`data/imgs/${String(n++).padStart(2, '0')}_${lang}_${e.shortName.replace(/[^A-Za-z]+/g, '_')}.jpg`);
    } catch (err) { console.log('render fail', err.message); }
  }
}

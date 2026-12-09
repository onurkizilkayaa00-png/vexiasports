import fs from 'fs';
import { db } from './lib/db.mjs';
import { closeUp } from './lib/image.mjs';
fs.rmSync('data/imgs', { recursive: true, force: true }); fs.mkdirSync('data/imgs');
let i = 0;
for (const slug of ['kawhi-leonard-says-missing-games-with-raptors-is-frustrating', 'mourinho-refuses-to-guarantee-vinicius-junior-s-future-at-real-madrid', 'aek-atina-3-3-galatasaray-maci-berabere-bitti-son-dakikada-gollere-tan', 'lens-sampiyonlar-ligi-nde-bodo-glimt-i-agirliyor', 'arteta-vinicius-un-gelecegi-sorularini-yanitsiz-birakti']) {
  const [r] = await db.select(`sport_news?select=id,lang,title,source_url,image,hero_ok&slug=eq.${slug}`);
  console.log(JSON.stringify(r));
  if (r?.image) { console.log('  ', JSON.stringify(await closeUp(r.image.split('#')[0]))); fs.writeFileSync(`data/imgs/${i++}.img`, Buffer.from(await (await fetch(r.image.split('#')[0])).arrayBuffer())); }
}

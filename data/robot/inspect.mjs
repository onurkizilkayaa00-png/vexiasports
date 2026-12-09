import { db } from './lib/db.mjs';
import { closeUp } from './lib/image.mjs';
for (const slug of ['aek-atina-3-3-galatasaray-maci-berabere-bitti-son-dakikada-gollere-tan', 'belozoglu-lask-maci-oncesi-sampiyonlar-ligi-hedeflerini-ve-taktik-plan', 'chris-paul-lakers-a-gitseydi-nba-de-neler-olurdu']) {
  const [r] = await db.select(`sport_news?select=id,title,source_url,image,hero_ok,created_at&slug=eq.${slug}`);
  console.log(JSON.stringify(r));
  if (r?.image) console.log('  ', JSON.stringify(await closeUp(r.image.split('#')[0])));
}

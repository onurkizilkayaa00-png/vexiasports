import { db } from './lib/db.mjs';
import { closeUp } from './lib/image.mjs';
const rows = await db.select(`sport_news?select=id,lang,title,image,hero_ok,source_url&title=like.*Panathinaikos*&lang=eq.tr`);
for (const r of rows) { console.log(JSON.stringify(r)); console.log('  ', JSON.stringify(await closeUp(r.image.split('#')[0]))); }

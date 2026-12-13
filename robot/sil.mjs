// GECICI: kullanicinin onayladigi 3 haberi siler (tam bu 3 id), sonra bu dosya silinecek.
import { db } from './lib/db.mjs';
const IDS = [779, 728, 787];
const rows = await db.select(`sport_news?select=id,title&id=in.(${IDS.join(',')})`);
console.log('silinecek:', rows.map((r) => r.id + ' ' + r.title).join(' | '));
await db.remove(`sport_news?id=in.(${IDS.join(',')})`);
const left = await db.select(`sport_news?select=id&id=in.(${IDS.join(',')})`);
console.log('kalan:', left.length);

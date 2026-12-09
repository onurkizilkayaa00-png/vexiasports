import { db } from './lib/db.mjs';
const rows = await db.select(`sport_news?select=id,title&title=like.${encodeURIComponent('Slovan Bratislava puan bulam')}*`);
for (const r of rows || []) { await db.update(`sport_news?id=eq.${r.id}`, { title: 'Slovan Bratislava, Shakhtar karşısında kötü gidişi durdurmak istiyor' }); console.log('ok', r.title); }

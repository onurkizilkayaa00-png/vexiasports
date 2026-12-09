import { db } from './lib/db.mjs';
const FIX = [
  ['Slavia Prag, Bayern Münih', "Bayern Münih, Allianz Arena'da Slavia Prag'a 5-3 yenildi"],
  ['Slavia Prague Stun Bayern', 'Bayern Munich stunned 5-3 by Slavia Prague at the Allianz Arena'],
];
for (const [a, b] of FIX) {
  const rows = await db.select(`sport_news?select=id,title&title=like.${encodeURIComponent(a)}*`);
  for (const r of rows || []) { await db.update(`sport_news?id=eq.${r.id}`, { title: b }); console.log('ok', r.title, '->', b); }
}

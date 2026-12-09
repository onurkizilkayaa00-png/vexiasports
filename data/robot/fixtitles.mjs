// bu akşamın maç önü başlıkları: elle düzeltme (form harfleri, tahmin, kalıp başlık yok)
import { db } from './lib/db.mjs';
const FIX = {
  'Betis galibiyeti hedeflerken, Como iki mağlubiyetin gölgesinde': 'Son 5 maçta 4 galibiyet alan Betis, Como karşısında',
  'Slovan Bratislava puan bulamıyor; Shakhtar Donetsk son iki maçta galibiyetsi': 'Slovan Bratislava, Shakhtar karşısında kötü gidişi durdurmak istiyor',
  'LASK Linz ve Fenerbahçe, Raiffeisen Arena’da beş maçlık form farkını kapatmaya çalışıyor': "Fenerbahçe, Avusturya'da LASK Linz karşısında 3 puan peşinde",
  'Real Madrid liderliği korurken Arsenal beraberlik serisini bozacak': "Emirates'te dev randevu: Arsenal ile Real Madrid zirve için sahada",
  'Dortmund 11., Inter 13. sırada: Ev sahibi galibiyet peşinde': 'Dortmund, Inter karşısında üst sıralara tutunmak istiyor',
  'Lens 4 yenilgiyle, Bodø/Glimt 5 galibiyetle sahaya çıkıyor': "Beş maçtır kazanan Bodø/Glimt, Lens deplasmanında",
  "Liverpool 5., Porto 27. sırada: Anfield'te form farkı": "Liverpool, Porto'yu yenip ilk ikiye yerleşmek istiyor",
  "PSV 3, Atlético 2 galibiyetle Philips Stadı'nda": "Yenilmezlik serisindeki PSV, Atlético Madrid'i bekliyor",
  "Stuttgart D-L-D-W-L, Lille WLWLD: MHPArena'da form farkı": 'Stuttgart, Lille maçıyla çıkış arıyor',
  'Betis seek fifth win in five as Como visit La Cartuja': 'In-form Betis look to keep rolling against Como',
  "Arsenal's five-game draw streak ends as Real Madrid visit Emirates": 'Arsenal look to end their draw run against Real Madrid',
  'Dortmund and Inter battle for UCL points at Signal Iduna Park': 'Mid-table Dortmund and Inter collide in Germany',
  'Stuttgart 19th, Lille 30th: UCL battle at MHPArena': 'Struggling Stuttgart need a result against Lille',
};
for (const [a, b] of Object.entries(FIX)) {
  const rows = await db.select(`sport_news?select=id,title&title=eq.${encodeURIComponent(a)}`);
  for (const r of rows || []) { await db.update(`sport_news?id=eq.${r.id}`, { title: b }); console.log('ok', b); }
  if (!rows?.length) console.log('yok', a);
}

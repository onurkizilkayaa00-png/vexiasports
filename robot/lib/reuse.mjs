// Fotoğraf bulunamayan maç haberleri için: o takımın, sitede daha önce yayımlanmış en yeni fotoğrafı kullanılır.
// (Haber fotoğraf yok diye manşetten dışarıda kalmasın.) Yalnızca başlığında o takımın adı geçen, manşete uygun fotoğraflı haberlerden alınır.
import { db } from './db.mjs';
import { teamWords, hasTeam } from './teamimg.mjs';

const fold = (x) => String(x || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');

/** takımın en yeni manşetlik fotoğrafı (yoksa boş) */
export async function reuseTeamPhoto(words, oppWords = [], lang = 'en') {
  try {
    const rows = await db.select(`sport_news?select=image,title,lang&hero_ok=eq.true&image=neq.&order=published_at.desc&limit=150`);
    // Fotoğraf yalnızca haberin ÖZNESİ o takım olan haberlerden alınır (başlığın başında takım adı; transfer / "için" haberleri hariç).
    // Başlıkta sadece adı geçen haberin fotoğrafı başka bir oyuncuya ait olabilir.
    const NOT_SUBJECT = /transfer|\biçin\b|yarış|istiyor|talip|bonservis|ilgileniyor|hedef|\bfor\b|target|linked|interest|bid\b|sign(s|ing)?\b|eyes?\b|want|race|pursu/i;
    const subjectIs = (t) => hasTeam(String(t).split(/[,:–—-]|\s\d/)[0].split(/\s+/).slice(0, 3).join(' '), words) && !NOT_SUBJECT.test(t);
    const ordered = [...rows.filter((r) => r.lang === lang), ...rows.filter((r) => r.lang !== lang)].filter((r) => r.image && subjectIs(r.title));
    // önce yalnızca bu takımın geçtiği haberler; yoksa iki takımın da geçtiği haberler
    const hit = ordered.find((r) => !(oppWords.length && hasTeam(r.title, oppWords))) || ordered[0];
    if (hit) return { image: hit.image, heroOk: true };
  } catch { /* */ }
  return { image: '', heroOk: false };
}

/** Fotoğrafsız kalmış son 3 günün maç haberlerine (sonuç / flaş) fotoğraf bulur. */
export async function backfillImages(log = { written: [] }) {
  try {
    const rows = await db.select(`sport_news?select=id,lang,title,image,hero_ok,source_url,published_at&order=id.desc&limit=150`);
    const empties = rows.filter((r) => !r.image && /#(final|ev-)/.test(r.source_url || '') && Date.now() - Date.parse(r.published_at) < 72 * 3600000);
    let n = 0;
    for (const r of empties) {
      // başlıktaki büyük harfle başlayan takım adları (ör. "Galatasaray", "Manchester City")
      const names = [...(r.title.match(/\p{Lu}[\p{L}'’.]+(?:\s+\p{Lu}[\p{L}'’.]+)?/gu) || [])].map((x) => x.replace(/['’].*$/, ''));
      let got = null;
      for (const nm of names) {
        const w = teamWords({ displayName: nm });
        if (!w.length) continue;
        const rest = names.filter((o) => o !== nm).flatMap((o) => teamWords({ displayName: o }));
        got = await reuseTeamPhoto(w, rest.filter((x) => !w.includes(x)), r.lang);
        if (got.image) break;
      }
      if (got?.image) {
        await db.update(`sport_news?id=eq.${r.id}`, { image: got.image, hero_ok: true });
        n++;
      }
    }
    if (n) log.written.push(`fotoğraf eklendi: ${n} maç haberi`);
    return n;
  } catch (e) {
    return 0;
  }
}

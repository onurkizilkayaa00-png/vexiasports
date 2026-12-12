// Google Görsel Arama (resmî Programmable Search / Custom Search JSON API) ile maç / takım fotoğrafı bulur.
// GitHub'da iki gizli bilgi gerekir: GOOGLE_CSE_KEY (API anahtarı) ve GOOGLE_CSE_CX (arama motoru numarası).
// Günde 100 arama ücretsiz; bu yüzden aynı arama bir turda tekrarlanmaz ve tur başına en fazla 12 arama yapılır.
const KEY = process.env.GOOGLE_CSE_KEY || '';
const CX = process.env.GOOGLE_CSE_CX || '';
export const googleConfigured = () => !!KEY && !!CX;

const memo = new Map();
let used = 0;
const MAX_PER_RUN = 12;
const BAD_HOST = /pinterest|facebook|instagram|twitter|x\.com|tiktok|youtube|ytimg|alamy|shutterstock|gettyimages|istockphoto|dreamstime|123rf|depositphotos|wikipedia\.org\/.*\.svg|\.svg(\?|$)|\.gif(\?|$)|\.png(\?|$)/i;

/** query için en yeni, büyük, fotoğraf biçimli görsel adreslerini döndürür (boşsa []) */
export async function googlePhotos(query, { lang = 'en', days = 5, n = 8 } = {}) {
  if (!googleConfigured()) return [];
  const k = `${lang}|${days}|${query}`;
  if (memo.has(k)) return memo.get(k);
  if (used >= MAX_PER_RUN) return [];
  used++;
  const out = [];
  try {
    for (const recent of [true, false]) {
      const p = new URLSearchParams({
        key: KEY, cx: CX, q: query, searchType: 'image', imgType: 'photo', imgSize: 'xlarge', num: String(Math.min(n, 10)), safe: 'active',
        gl: lang === 'tr' ? 'tr' : 'gb', hl: lang === 'tr' ? 'tr' : 'en',
      });
      if (recent) p.set('dateRestrict', `d${days}`);
      const r = await fetch(`https://www.googleapis.com/customsearch/v1?${p}`);
      if (!r.ok) { console.log(`  Google görsel araması ${r.status}: ${(await r.text()).slice(0, 160)}`); break; }
      const j = await r.json();
      for (const it of j.items || []) {
        const u = it.link || '';
        const w = it.image?.width || 0, h = it.image?.height || 0;
        if (/^https:\/\//.test(u) && !BAD_HOST.test(u) && w >= 900 && w >= h) out.push(u);
      }
      if (out.length >= 3) break; // yeterli: eski sonuçlara bakmaya gerek yok
    }
  } catch (e) {
    console.log(`  Google görsel araması hatası: ${e.message}`);
  }
  memo.set(k, out);
  return out;
}

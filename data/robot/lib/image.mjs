// Haber fotoğrafları: seçim, kontrol ve manşet kesimi.
//
// Kontroller (sharp ile):
//  - logo / yer tutucu / grafik (düz renkli alanlar, düşük renk çeşitliliği, bayrak, forma çizimi) → hiç kullanılmaz
//  - "kelle" (yakın çekim): manşet kesiminde (1290x385, en-boy 3.35) yüzler kadrajın büyük kısmını kaplıyorsa manşete uygun değil
//  - küçük / bulanık fotoğraf → manşete uygun değil
//  - kesim noktası (#fy=): manşet kutusunda kafalar kesilmesin diye en üstteki yüzün biraz üstünden başlar;
//    gerekirse fotoğraf alttan (bacaklardan) kesilir
//
// Fotoğraf arama: Bing Haberler RSS'te konu aranır, çıkan spor sitelerindeki haberlerin ana fotoğrafları (og:image) toplanır.
// Haberin başlığında istenen takım / kişi geçmeyen sayfaların fotoğrafı alınmaz.

import { fetchText, extractArticle } from './util.mjs';
import { parseFeed } from './rss.mjs';
import { BLOCKED } from '../sources.mjs';

// manşet kutusunun görünen kısmı (masaüstü): 1290 x 385
export const HERO_W = 1290;
export const HERO_H = 385;

// logo / yer tutucu / grafik adresleri: hiç kullanılmaz
export const LOGO_URL = /collage|composite|split[-_]?image|predicted|line-?up|[-_]xi[-_.]|infographic|graphic|\/stitcher\/|awayhome|default-article-image|teamlogos|\/logos?\/|logo[-_.]|combiner\/i\?img=[^&]*logo|matchup|default[-_]?(image|img|share|og)|placeholder|og[-_]default|social[-_]default|share[-_]default|cbs[-_]?sports[-_]?logo|\/brand\/|fallback|flag|bayrak|amblem|crest|badge|arma[-_.]/i;
// stok fotoğraf siteleri (filigranlı)
const STOCK = /gettyimages\.|alamy\.|shutterstock\.|istockphoto\.|dreamstime\.|depositphotos\.|123rf\./i;

let sharpMod;
async function getSharp() {
  if (sharpMod !== undefined) return sharpMod;
  try {
    sharpMod = (await import('sharp')).default;
  } catch {
    sharpMod = null;
  }
  return sharpMod;
}

// ten rengi: kırmızı koltuk / kırmızı forma / reklam panosu ten sanılmasın diye oranlar sıkı tutulur
function isSkin(r, g, b) {
  if (r < 90 || g < 40 || b < 20) return false;
  if (!(r > g && g > b)) return false;
  const gr = g / r, br = b / r;
  if (gr < 0.5 || gr > 0.92 || br < 0.28 || br > 0.85) return false;
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  return y > 50 && cb >= 77 && cb <= 127 && cr >= 135 && cr <= 170 && r - b > 20;
}

async function download(url, timeout = 9000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'user-agent': 'Mozilla/5.0 (compatible; VexiaSportsBot/1.0; +https://www.vexiasports.com)' } });
    if (!res.ok || !/image\//.test(res.headers.get('content-type') || 'image/')) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return buf.length < 4000 ? null : buf;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/** Fotoğrafı ölçer → { failed } | { graphic, close, weak, fy, w, h, ... } ya da null (sharp yok) */
export async function closeUp(url) {
  if (!url) return { failed: true };
  const buf = await download(url);
  if (!buf) return { failed: true };
  const sharp = await getSharp();
  if (!sharp) return null;
  try {
    const meta = await sharp(buf).metadata();
    const W = meta.width || 0, Hh = meta.height || 0;
    if (!W || !Hh) return { failed: true };
    // grafik / logo / bayrak: düşük entropi ya da geniş düz renkli alanlar
    const ent = (await sharp(buf).resize(320, 180, { fit: 'cover' }).stats()).entropy;
    const g = await sharp(buf).resize(320, 180, { fit: 'cover' }).greyscale().raw().toBuffer();
    let flat = 0, blocks = 0;
    for (let by = 0; by < 180; by += 10)
      for (let bx = 0; bx < 320; bx += 10) {
        let sum = 0, sq = 0;
        for (let y = by; y < by + 10; y++) for (let x = bx; x < bx + 10; x++) { const v = g[y * 320 + x]; sum += v; sq += v * v; }
        const mean = sum / 100, sd = Math.sqrt(Math.max(0, sq / 100 - mean * mean));
        blocks++;
        if (sd < 1.5 && mean > 40) flat++;
      }
    const flatShare = flat / blocks;
    const graphic = ent < 4.2 || flatShare > 0.12;
    // netlik
    const lap = await sharp(buf).resize(800, Math.round((800 * Hh) / W)).greyscale().convolve({ width: 3, height: 3, kernel: [0, 1, 0, 1, -4, 1, 0, 1, 0] }).stats();
    const sharpness = lap.channels[0].stdev;
    // ten rengi haritası (tam fotoğraf, 160 genişlik)
    const GW = 160, GH = Math.max(20, Math.round((GW * Hh) / W));
    const { data } = await sharp(buf).resize(GW, GH, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const rows = new Array(GH).fill(0);
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = (y * GW + x) * 3; if (isSkin(data[i], data[i + 1], data[i + 2])) rows[y]++; }
    // manşet kesimi: fotoğraf 1290 genişliğe ölçeklenir, 385 yüksekliğinde pencere
    const dispH = (Hh * HERO_W) / W;
    const winFrac = Math.min(1, HERO_H / dispH); // pencerenin fotoğraf yüksekliğine oranı
    // en üstteki yüz: bir satırda en az 2 ten pikseli olan ilk satır (tek tük noktalar sayılmaz)
    const minRow = 2;
    let headTop = -1;
    for (let y = 0; y < GH; y++) if (rows[y] >= minRow && (rows[y + 1] || 0) >= minRow) { headTop = y; break; }
    let fy = 30; // yüz bulunamazsa: üstten az, alttan çok kesilir
    let top = 0; // pencerenin üstü (fotoğraf yüksekliğine oran)
    if (winFrac < 1) {
      const maxTop = 1 - winFrac;
      top = headTop >= 0 ? Math.max(0, headTop / GH - 0.1 * winFrac) : 0.3 * maxTop;
      top = Math.min(top, maxTop);
      fy = Math.round((top / maxTop) * 100);
    } else fy = 50;
    // pencere içindeki ten oranı: yüksekse "kelle" fotoğrafı
    const y0 = Math.floor(top * GH), y1 = Math.min(GH, Math.ceil((top + winFrac) * GH));
    let inWin = 0;
    for (let y = y0; y < y1; y++) inWin += rows[y];
    const skinWin = inWin / Math.max(1, (y1 - y0) * GW);
    // en kalabalık yüz satırının genişliği: tek bir büyük yüz kadrajın yarısını kaplıyorsa kelle
    const widest = Math.max(...rows.slice(y0, y1), 0) / GW;
    const weak = W < 800 || sharpness < 40;
    const tall = W / Hh < 1.3; // dikey / kare fotoğraf manşette çok kırpılır
    const close = skinWin > 0.1 || widest > 0.28 || tall;
    return { graphic, close, weak, fy, w: W, h: Hh, ent: Math.round(ent * 10) / 10, flat: Math.round(flatShare * 100) / 100, skin: Math.round(skinWin * 100) / 100, widest: Math.round(widest * 100) / 100, sharpness: Math.round(sharpness) };
  } catch {
    return { failed: true };
  }
}

const clean = (u) => (u || '').replace(/^http:/, 'https:').replace(/^\/\//, 'https://');

/** aday fotoğraflardan manşete uygun ilkini seçer → { image, heroOk }
 *  logo / grafik hiç kullanılmaz; kelle / bulanık fotoğraf yalnızca başka seçenek yoksa (heroOk=false) */
export async function pickImage(cands, max = 8) {
  const list = [...new Set(cands.filter(Boolean).map(clean).filter((u) => /^https:\/\//.test(u) && !LOGO_URL.test(u) && !STOCK.test(u)))].slice(0, max);
  const checks = await Promise.all(list.map((u) => closeUp(u)));
  let fallback = '';
  for (const [k, u] of list.entries()) {
    const c = checks[k];
    if (!c || c.failed || c.graphic) continue;
    const img = `${u}#fy=${c.fy}`;
    if (!c.close && !c.weak) return { image: img, heroOk: true };
    if (!fallback) fallback = img;
  }
  return { image: fallback, heroOk: false };
}

const fold = (x) => String(x || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
const hasWord = (text, w) => new RegExp(`(^|[^a-z0-9])${w}([^a-z0-9]|$)`).test(text);

// spor siteleri (haber fotoğrafı alınabilecek yerler)
const PHOTO_HOST = /espn|bbc\.|skysports|theguardian|reuters|apnews|independent|telegraph|mirror|dailymail|thesun|goal\.com|marca|as\.com|mundodeportivo|sport\.es|lequipe|gazzetta|corrieredellosport|tuttosport|kicker|bild|eurosport|nba\.com|nfl\.com|si\.com|nytimes|yahoo|foxsports|usatoday|cbssports|bleacherreport|uefa\.com|formula1|motorsport|autosport|atptour|wtatennis|tennis|boxingscene|ringtv|dazn|cricinfo|cricket|football365|fourfourtwo|90min|talksport|sportsmole|standard\.co\.uk|givemesport|onefootball|transfermarkt|ntvspor|aspor|trtspor|trthaber|fanatik|fotomac|sporx|ajansspor|hurriyet|milliyet|sabah|sozcu|ntv\.com|cnnturk|haberturk|aa\.com|dha\.com|iha\.com|star\.com\.tr|takvim|beinsports|tff\.org|galatasaray\.org|fenerbahce\.org|bjk\.com|trabzonspor|spor/i;

/** Bing Haberler'de arar; başlığında aranan isimler geçen spor haberlerinin ana fotoğraflarını döndürür.
 *  must: [[kelimeler], [kelimeler]] → her gruptan en az bir kelime başlıkta geçmeli (ör. iki takım ya da tek takım) */
export async function findPhotos(query, lang = 'en', n = 6, must = null) {
  try {
    const xml = await fetchText(`https://www.bing.com/news/search?q=${encodeURIComponent(query)}&format=rss${lang === 'tr' ? '&setmkt=tr-TR&setlang=tr-TR&cc=TR' : '&setmkt=en-GB&setlang=en-GB&cc=GB'}`, { timeout: 10000 });
    const items = parseFeed(xml)
      .map((it) => ({ url: decodeURIComponent((it.url || '').match(/[?&]url=([^&]+)/)?.[1] || '') || it.url, title: it.title || '' }))
      .filter((it) => it.url && !BLOCKED.test(it.url) && PHOTO_HOST.test(it.url))
      .slice(0, n * 2);
    const keys = fold(query).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !/^(football|soccer|says|with|from|after|over|into|their|will|this|that|have|takim|futbol)$/.test(w));
    const okTitle = (t) => {
      const f = fold(t);
      return must ? must.every((grp) => grp.some((w) => hasWord(f, w))) : keys.filter((k) => hasWord(f, k)).length >= Math.min(2, keys.length);
    };
    const pages = await Promise.all(
      items.filter((it) => okTitle(it.title)).slice(0, n).map((it) =>
        fetchText(it.url, { timeout: 9000 })
          .then((h) => {
            const title = (h.match(/property=["']og:title["'][^>]*content=["']([^"']+)/i)?.[1] || '') + ' ' + (h.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '');
            return okTitle(title) || okTitle(it.title) ? extractArticle(h).image : '';
          })
          .catch(() => '')
      )
    );
    // aramadan gelen PNG'ler çoğunlukla grafik (kadro, tablo): yalnızca fotoğraf biçimleri
    return pages.filter(Boolean).map(clean).filter((u) => !/\.png(\?|$)/i.test(u));
  } catch {
    return [];
  }
}

/** Önce adaylar; manşete uygun (logosuz, kelle olmayan, net) fotoğraf yoksa konuyu arayıp gerçek fotoğraf bulur. */
export async function bestImage(cands, queries = [], lang = 'en', must = null) {
  const first = await pickImage(cands);
  if (first.heroOk) return first;
  for (const q of queries.filter(Boolean)) {
    const alt = await pickImage(await findPhotos(q, lang, 6, must));
    if (alt.heroOk) return alt;
    if (!first.image && alt.image) first.image = alt.image;
  }
  return first;
}

/** Bir takımın güncel fotoğrafı: önce rakibiyle birlikte (bu maç), sonra takımın son haberleri.
 *  Başlığında takımın adı geçen haberlerden alınır. Türk takımlarında Türk spor siteleri (tr arama). */
export async function teamPhoto(words, names, { opponent = '', lang = 'en' } = {}) {
  const must = [words];
  const qs = [...(opponent ? names.map((n) => `${n} ${opponent}`) : []), ...names, ...names.map((n) => (lang === 'tr' ? `${n} maç` : `${n} match`))];
  for (const q of [...new Set(qs)].filter(Boolean)) {
    const alt = await pickImage(await findPhotos(q, lang, 6, must));
    if (alt.heroOk) return alt;
  }
  return { image: '', heroOk: false };
}

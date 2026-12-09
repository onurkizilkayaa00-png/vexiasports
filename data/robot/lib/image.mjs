// Manşet görseli seçimi: yakın çekim (yüzün kadrajı doldurduğu), küçük ya da bulanık fotoğrafları tespit eder.
// Yöntem: görsel 64x36'ya küçültülür, ten rengi piksellerin oranına bakılır. Yakın çekim portrelerde
// bu oran yüksek (yüz kadrajın büyük kısmı), maç / saha / sevinç fotoğraflarında düşüktür.
// sharp yoksa (ör. GitHub'da paket kurulmadıysa) kontrol atlanır, görsel olduğu gibi kullanılır.

import { fetchText, extractArticle } from './util.mjs';
import { parseFeed } from './rss.mjs';
import { BLOCKED } from '../sources.mjs';

// logo / yer tutucu görseller (takım logoları yan yana, CBS Sports logosu, site logoları): hiç kullanılmaz
export const LOGO_URL = /predicted|line-?up|[-_]xi[-_.]|infographic|graphic|\/stitcher\/|awayhome|default-article-image|teamlogos|\/logos?\/|combiner\/i\?img=[^&]*logo|matchup|default[-_]?(image|img|share|og)|placeholder|og[-_]default|social[-_]default|share[-_]default|cbs[-_]?sports[-_]?logo|\/brand\/|fallback/i;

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

function isSkin(r, g, b) {
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  return y > 45 && cb >= 77 && cb <= 127 && cr >= 135 && cr <= 173 && r > g && r > b && r - Math.min(g, b) > 15;
}

/** { close: boolean, ratio } ya da null (ölçülemedi) */
export async function closeUp(url) {
  const sharp = await getSharp();
  if (!url) return null;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch(url, { signal: ctrl.signal });
    clearTimeout(t);
    // açılmayan / görsel olmayan adres: kullanılmaz (sitede kırık görsel çıkmasın)
    if (!res.ok || !/image\//.test(res.headers.get('content-type') || 'image/')) return { failed: true };
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 4000) return { failed: true };
    if (!sharp) return null; // görsel açılıyor; yakın çekim / netlik ölçümü yapılamadı
    // manşet kutusu geniş ve alçak: görselin ortadaki yatay şeridi (kutuda görünen kısım) ölçülür
    // netlik: küçük ya da bulanık (büyütülmüş, grafik) görseller manşete uygun değil
    const meta = await sharp(buf).metadata();
    const lap = await sharp(buf).resize(800, 450, { fit: 'cover' }).greyscale().convolve({ width: 3, height: 3, kernel: [0, 1, 0, 1, -4, 1, 0, 1, 0] }).stats();
    const sharpness = lap.channels[0].stdev;
    // grafik / logo tespiti: fotoğraflarda renk çeşitliliği (entropi) yüksek, düz renkli logo görsellerinde düşüktür
    const ent = (await sharp(buf).resize(320, 180, { fit: 'cover' }).stats()).entropy;
    // düz renkli alan oranı: 10x10 bloklardan tamamen düz (sapma < 1.5) ve karanlık olmayanların payı
    // (çizim / forma grafiği / logo arka planı: ~0.2+, fotoğraflar: ≤ 0.05)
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
    const { data, info } = await sharp(buf).resize(64, 36, { fit: 'cover' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let skin = 0, mid = 0, midN = 0, ySum = 0, topSkin = -1;
    for (let y = 0; y < info.height; y++)
      for (let x = 0; x < info.width; x++) {
        const i = (y * info.width + x) * 3;
        const s = isSkin(data[i], data[i + 1], data[i + 2]);
        if (s) { skin++; ySum += y; if (topSkin < 0) topSkin = y; }
        if (y >= 6 && y < 30) { midN++; if (s) mid++; }
      }
    const ratio = skin / (info.width * info.height);
    const midRatio = mid / midN;
    const weak = (meta.width || 0) < 800 || sharpness < 40;
    // odak noktası: yüzlerin (ten rengi) dikeydeki yeri; manşette kırpma buna göre yapılır, kafalar kesilmez
    const fy = skin >= 6 ? Math.round(((topSkin + ySum / skin) / 2 / info.height) * 100) : null;
    // az renkli (düz renk) ya da çok az farklı renk içeren görsel: logo / grafik
    const colors = new Set();
    for (let i = 0; i < data.length; i += 3) colors.add(((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4));
    const graphic = ent < 4.2 || flatShare > 0.12; // ölçüm: logo / yer tutucu entropi 0.4–3.6 (fotoğraf 5.8–7.9); grafik düz alan 0.22 (fotoğraf ≤ 0.05)
    return { close: ratio > 0.17 || midRatio > 0.22 || weak, graphic, flat: Math.round(flatShare * 100) / 100, ent: Math.round(ent * 10) / 10, colors: colors.size, ratio: Math.round(ratio * 100) / 100, sharpness: Math.round(sharpness), width: meta.width, fy };
  } catch (e) {
    return e?.name === 'AbortError' ? { failed: true } : null;
  }
}

/** aday görsellerden manşete uygun ilkini seçer → { image, heroOk }
 *  logo / grafik görseller hiç kullanılmaz; yakın çekim (kafa) fotoğrafı yalnızca başka seçenek yoksa (heroOk=false) */
export async function pickImage(cands, max = 8) {
  const list = [...new Set(cands.filter(Boolean).map((u) => u.replace(/^http:/, 'https:')).filter((u) => !LOGO_URL.test(u)))].slice(0, max);
  const okList = [];
  const checks = await Promise.all(list.map((u) => closeUp(u))); // aynı anda ölçülür (hız)
  for (const [k, u] of list.entries()) {
    const c = checks[k];
    if (c?.failed || c?.graphic) continue;
    okList.push(c?.fy != null ? `${u}#fy=${c.fy}` : u);
    // odak noktası adresin sonuna (#fy=..) yazılır: site görseli bu yüksekliğe göre kırpar (sunucuya gitmez)
    if (!c || !c.close) return { image: okList[okList.length - 1], heroOk: true };
  }
  return { image: okList[0] || '', heroOk: false };
}

/** Gerçek fotoğraf bulucu: Bing Haberler'de konuyu arar, spor sitelerindeki haberlerin ana fotoğraflarını (og:image) toplar. */
const PHOTO_HOST = /espn|bbc\.|skysports|theguardian|reuters|apnews|independent|telegraph|mirror|dailymail|thesun|goal\.com|marca|as\.com|mundodeportivo|sport\.es|lequipe|gazzetta|kicker|bild|eurosport|nba\.com|nfl\.com|si\.com|nytimes|athletic|yahoo|foxsports|usatoday|cbssports|bleacherreport|uefa|formula1|motorsport|autosport|atptour|tennis|boxingscene|ringtv|dazn|cricinfo|cricket|ntvspor|aspor|trtspor|fanatik|fotomac|sporx|ajansspor|hurriyet|milliyet|sabah|sozcu|ntv\.com|cnnturk|haberturk|aa\.com|dha\.com|iha\.com|spor/i;
export async function findPhotos(query, lang = 'en', n = 5, must = null) {
  try {
    const xml = await fetchText(`https://www.bing.com/news/search?q=${encodeURIComponent(query)}&format=rss${lang === 'tr' ? '&setmkt=tr-TR&setlang=tr-TR&cc=TR' : '&setmkt=en-GB&setlang=en-GB&cc=GB'}`, { timeout: 10000 });
    const urls = parseFeed(xml)
      .map((it) => decodeURIComponent((it.url || '').match(/[?&]url=([^&]+)/)?.[1] || '') || it.url)
      .filter((u) => u && !BLOCKED.test(u) && PHOTO_HOST.test(u))
      .slice(0, n);
    // sayfa başlığında aranan isimlerden en az biri geçmeli (ilgisiz fotoğraf gelmesin)
    const fold = (x) => String(x || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    const keys = fold(query).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !/^(football|soccer|says|with|from|after|over|into|their|will|this|that|have)$/.test(w));
    const imgs = await Promise.all(
      urls.map((u) =>
        fetchText(u, { timeout: 9000 })
          .then((h) => {
            const title = fold((h.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '') + ' ' + (h.match(/property=["']og:title["'][^>]*content=["']([^"']+)/i)?.[1] || ''));
            const has = (w) => new RegExp(`(^|[^a-z0-9])${w}([^a-z0-9]|$)`).test(title);
            // maç: başlıkta iki takımın da adı geçmeli; diğer haberler: aranan isimlerden en az ikisi
            const ok = must ? must.every((g) => g.some(has)) : keys.filter(has).length >= Math.min(2, keys.length);
            return ok ? extractArticle(h).image : '';
          })
          .catch(() => '')
      )
    );
    // aramadan gelen PNG'ler çoğunlukla grafik (kadro, tablo): yalnızca fotoğraf biçimleri
    return imgs.filter(Boolean).map((u) => (u.startsWith('//') ? `https:${u}` : u)).filter((u) => !/\.png(\?|$)/i.test(u));
  } catch {
    return [];
  }
}

/** Önce adaylar; manşete uygun (logosuz, kafa olmayan, net) fotoğraf yoksa konuyu arayıp gerçek fotoğraf bulur. */
export async function bestImage(cands, queries = [], lang = 'en', must = null) {
  const first = await pickImage(cands);
  if (first.heroOk) return first;
  for (const q of queries.filter(Boolean)) {
    const alt = await pickImage(await findPhotos(q, lang, 5, must));
    if (alt.heroOk) return alt;
    if (!first.image && alt.image) first.image = alt.image;
  }
  return first;
}

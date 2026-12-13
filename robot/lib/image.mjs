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
import { BLOCKED, BIG4, BIG_CLUBS } from '../sources.mjs';
import { faces as findFaces } from './face.mjs';

// manşet kutusunun görünen kısmı (masaüstü): 1290 x 385
export const HERO_W = 1290;
export const HERO_H = 385;

// logo / yer tutucu / grafik adresleri: hiç kullanılmaz
export const LOGO_URL = /gemini|generated|ai-?image|midjourney|dall-?e|collage|composite|split[-_]?image|predicted|line-?up|[-_]xi[-_.]|infographic|graphic|\/stitcher\/|awayhome|default-article-image|teamlogos|\/logos?\/|logo[-_.]|combiner\/i\?img=[^&]*logo|matchup|default[-_]?(image|img|share|og)|placeholder|og[-_]default|social[-_]default|share[-_]default|cbs[-_]?sports[-_]?logo|\/brand\/|fallback|flag|bayrak|amblem|crest|badge|arma[-_.]/i;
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
    // manşet kesimi: fotoğraf 1290 genişliğe ölçeklenir, 385 yüksekliğinde pencere
    const dispH = (Hh * HERO_W) / W;
    const winFrac = Math.min(1, HERO_H / dispH); // pencerenin fotoğraf yüksekliğine oranı
    const maxTop = 1 - winFrac;
    // yüzler (640 genişlikte gri görüntü)
    const FW = 640, FH = Math.round((FW * Hh) / W);
    const gray = await sharp(buf).resize(FW, FH, { fit: 'fill' }).greyscale().raw().toBuffer();
    const fs = await findFaces(gray, FW, FH).catch(() => null);
    let top, close, nFaces = fs ? fs.length : -1, faceMax = 0;
    const strong = fs ? fs.filter((f) => f.score > 35).length : -1; // güçlü (kesin) yüz sayısı: arma / logo gibi yanlış yüzler elenir
    if (fs && fs.length) {
      // kafalar kesilmesin: en üstteki yüzün saç payı dahil üstünden başla (en büyük yüzler öncelikli)
      const big = Math.max(...fs.map((f) => f.size));
      const main = fs.filter((f) => f.size >= big * 0.5);
      const headTop = Math.min(...main.map((f) => (f.y - f.size * 0.85) / FH));
      top = Math.max(0, Math.min(maxTop, headTop - 0.04));
      // kelle: en büyük yüz pencere yüksekliğinin üçte birinden büyükse
      faceMax = big / FH / winFrac;
      close = faceMax > 0.2; // yüz kutusu baştan küçüktür: 0.2 ≈ kafa pencerenin üçte biri
    } else {
      // yüz yok / model yok: ten rengiyle tahmin (yoksa üstten az, alttan çok kesilir)
      const GW = 160, GH = Math.max(20, Math.round((GW * Hh) / W));
      const { data } = await sharp(buf).resize(GW, GH, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      const rows = new Array(GH).fill(0);
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const i = (y * GW + x) * 3; if (isSkin(data[i], data[i + 1], data[i + 2])) rows[y]++; }
      let headTop = -1;
      for (let y = 0; y < GH; y++) if (rows[y] >= 2 && (rows[y + 1] || 0) >= 2) { headTop = y; break; }
      top = headTop >= 0 ? Math.max(0, Math.min(maxTop, headTop / GH - 0.1 * winFrac)) : 0.3 * maxTop;
      const y0 = Math.floor(top * GH), y1 = Math.min(GH, Math.ceil((top + winFrac) * GH));
      let inWin = 0;
      for (let y = y0; y < y1; y++) inWin += rows[y];
      close = inWin / Math.max(1, (y1 - y0) * GW) > 0.1 || Math.max(...rows.slice(y0, y1), 0) / GW > 0.28;
    }
    const fy = winFrac < 1 && maxTop > 0 ? Math.round((top / maxTop) * 100) : 50;
    // portre / kelle (yüz yandan da olsa): arka planı bulanık ya da karanlık, ayrıntı tek bir büyük alanda.
    // Ölçüm: ayrıntısız blok payı kelle fotoğraflarda 0.54–0.73, saha / takım fotoğraflarında 0.03–0.45
    const lapl = await sharp(buf).resize(320, 180, { fit: 'cover' }).greyscale().convolve({ width: 3, height: 3, kernel: [-1, -1, -1, -1, 8, -1, -1, -1, -1] }).raw().toBuffer();
    let lowB = 0, allB = 0;
    for (let by = 0; by < 180; by += 10)
      for (let bx = 0; bx < 320; bx += 10) {
        let sm = 0;
        for (let y = by; y < by + 10; y++) for (let x = bx; x < bx + 10; x++) sm += lapl[y * 320 + x];
        allB++;
        if (sm / 100 < 6) lowB++;
      }
    const lowDetail = lowB / allB;
    if (lowDetail > 0.5) close = true;
    // site paylaşım görselleri / ekran görüntüleri çoğunlukla PNG: içinde yüz yoksa ve düz alan varsa grafik sayılır
    const graphic2 = graphic || (/\.png(\?|#|$)/i.test(url) && nFaces <= 0 && flatShare >= 0.06);
    // küçük ama net fotoğraf (ör. ESPN 608px) manşette kullanılabilir; yalnızca çok küçük ya da bulanık olan zayıf sayılır
    const weak = W < 560 || sharpness < 28;
    if (W / Hh < 1.3) close = true; // dikey / kare fotoğraf manşette çok kırpılır
    if (nFaces >= 8) close = true; // tribün / kalabalık fotoğrafı: manşette asıl kişi kaybolur
    return { graphic: graphic2, close, weak, fy, faces: nFaces, strong, lowDetail: Math.round(lowDetail * 100) / 100, faceMax: Math.round(faceMax * 100) / 100, w: W, h: Hh, ent: Math.round(ent * 10) / 10, flat: Math.round(flatShare * 100) / 100, sharpness: Math.round(sharpness) };
  } catch {
    return { failed: true };
  }
}

const clean = (u) => (u || '').replace(/^http:/, 'https:').replace(/^\/\//, 'https://');

/** aday fotoğraflardan manşete uygun ilkini seçer → { image, heroOk }
 *  logo / grafik hiç kullanılmaz; kelle / bulanık fotoğraf yalnızca başka seçenek yoksa (heroOk=false) */
export async function pickImage(cands, max = 8, { needFace = false, preferGroup = false, skip = null } = {}) {
  // BBC: logolu (branded_sport) yerine logosuz sürüm
  // Guardian: logolu kaplama parametreleri (overlay-*) çıkarılır
  const variants = (u) => {
    if (/ichef\.bbci\.co\.uk\/ace\/branded_sport\//.test(u)) return [u.replace(/\/ace\/branded_sport\/\d+\//, '/ace/standard/1024/')];
    if (/i\.guim\.co\.uk/.test(u) && /overlay-/.test(u)) return [u.replace(/([?&])overlay-[^&]*/g, '$1').replace(/[?&]+$/, '').replace(/&&+/g, '&').replace(/\?&/, '?')];
    return [u];
  };
  const list = [...new Set(cands.filter(Boolean).map(clean).flatMap(variants).filter((u) => /^https:\/\//.test(u) && !LOGO_URL.test(u) && !STOCK.test(u) && !(skip && skip.has(u))))].slice(0, max);
  const checks = await Promise.all(list.map((u) => closeUp(u)));
  let fallback = '';
  // takım fotoğrafı tercih edilir: 2-8 kişinin göründüğü, manşete uygun fotoğraf
  if (preferGroup)
    for (const [k, u] of list.entries()) {
      const c = checks[k];
      if (c && !c.failed && !c.graphic && !c.close && !c.weak && c.strong >= 2 && c.faces <= 8) return { image: `${u}#fy=${c.fy}`, heroOk: true };
    }
  for (const [k, u] of list.entries()) {
    const c = checks[k];
    if (!c || c.failed || c.graphic) continue;
    // aramadan gelen fotoğrafta insan (yüz) olmalı: logo / arma / stadyum çizimi gelmesin
    if (needFace && (c.faces === 0 || c.strong === 0)) continue;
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
export async function findPhotos(query, lang = 'en', n = 6, must = null, deny = null) {
  try {
    const xml = await fetchText(`https://www.bing.com/news/search?q=${encodeURIComponent(query)}&format=rss${lang === 'tr' ? '&setmkt=tr-TR&setlang=tr-TR&cc=TR' : '&setmkt=en-GB&setlang=en-GB&cc=GB'}`, { timeout: 10000 });
    const items = parseFeed(xml)
      .map((it) => ({ url: decodeURIComponent((it.url || '').match(/[?&]url=([^&]+)/)?.[1] || '') || it.url, title: it.title || '' }))
      .filter((it) => it.url && !BLOCKED.test(it.url) && PHOTO_HOST.test(it.url))
      .slice(0, n * 2);
    const keys = fold(query).split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !/^(football|soccer|says|with|from|after|over|into|their|will|this|that|have|takim|futbol)$/.test(w));
    const okTitle = (t) => {
      const f = fold(t);
      if (deny && deny.test(t)) return false; // başlıkta başka büyük kulüp: o kulübün fotoğrafı olabilir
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
    const alt = await pickImage(await findPhotos(q, lang, 6, must), 8, { needFace: true });
    if (alt.heroOk) return alt;
    if (!first.image && alt.image) first.image = alt.image;
  }
  return first;
}

/** Bir takımın güncel fotoğrafı: önce bu maçın haberleri (başlıkta iki takım da geçer), sonra takımın son haberleri
 *  (başlıkta takım geçer, başka büyük kulüp geçmez). Türk takımlarında Türk spor siteleri (tr arama). Fotoğrafta insan olmalı. */
export async function teamPhoto(words, names, { opponent = '', oppWords = [], lang = 'en', deny = null } = {}) {
  // önce yalnızca öznenin haberleri (başka büyük kulüp geçmeyen başlıklar): fotoğraf kesin o takımın; sonra bu maçın haberleri
  const tries = [];
  for (const n of names) tries.push([n, [words], deny], [lang === 'tr' ? `${n} maç` : `${n} match`, [words], deny]);
  if (opponent && oppWords.length) for (const n of names) tries.push([`${n} ${opponent}`, [words, oppWords], null]);
  const langs = lang === 'tr' ? ['tr', 'en'] : ['en', 'tr'];
  for (const L of langs)
    for (const [q, must, dn] of tries) {
      const alt = await pickImage(await findPhotos(q, L, 6, must, dn), 8, { needFace: true, preferGroup: true });
      if (alt.heroOk) return alt;
    }
  return { image: '', heroOk: false };
}

/** Haberin öznesinin (başlığın başındaki kişi ya da takım) güncel fotoğrafı: "Raphinha ..." → Raphinha'nın fotoğrafı,
 *  "Enzo Fernandez says ..." → Enzo Fernandez. Başlığında bu ad geçen spor haberlerinden, fotoğrafta insan olmalı. */
const SUBJ_STOP = /^(the|a|an|why|how|what|who|when|where|after|before|with|from|breaking|watch|live|report|exclusive|official|bu|son|dakika)$/i;
export function titleSubject(title = '') {
  const t = String(title).replace(/^['"“‘]/, '');
  const m = t.match(/^((?:[A-ZÇĞİÖŞÜ][\p{L}'’.-]+)(?:\s+(?:[A-ZÇĞİÖŞÜ][\p{L}'’.-]+|de|da|di|van|von|dos|del|la|le))*)/u);
  if (!m) return '';
  const ws = [];
  for (const w of m[1].split(/\s+/)) {
    if (SUBJ_STOP.test(w)) continue;
    if (/['’]/.test(w)) { ws.push(w.replace(/['’].*$/u, '')); break; } // iyelik eki: "Galatasaray'ın" → Galatasaray
    ws.push(w);
  }
  return ws.slice(0, 3).join(' ');
}
const SPORT_WORD = { boxing: 'boxing', mma: 'UFC', nba: 'NBA', basketball: 'basketball', nfl: 'NFL', f1: 'F1', atp: 'tennis', cricket: 'cricket', el: 'basketball', golf: 'golf' };
const NOT_PERSON = /Galatasaray|Fenerbah|Be[sş]ikta|Trabzon|Ba[sş]ak[sş]ehir|Premier|League|Lig|Liga|Serie|Bundesliga|Champions|Europa|Conference|UEFA|FIFA|NBA|NFL|Cup|Kupa|Real|Madrid|Barcelona|Bayern|Manchester|City|United|Liverpool|Arsenal|Chelsea|Tottenham|Newcastle|Aston|Villa|Atl[eé]tico|Dortmund|Leverkusen|Juventus|Milan|Inter|Napoli|Roma|Lazio|Paris|Saint|Germain|Sparta|Prag|Porto|Benfica|Sporting|Ajax|Celtic|Rangers/;
/** başlıktaki ilk kişi adı (iki ya da üç büyük harfli kelime; kulüp / lig adı olmayan) */
export function titlePerson(title = '') {
  const re = /(?:^|[\s,:;'"“‘(])((?:[A-ZÇĞİÖŞÜ][\p{L}.-]+)(?:\s+(?:[A-ZÇĞİÖŞÜ][\p{L}.-]+)){1,2})/gu;
  for (const m of String(title).matchAll(re)) {
    const ws = m[1].replace(/['’][\p{L}]*/gu, '').split(/\s+/).filter(Boolean);
    if (ws.length >= 2 && !ws.some((w) => NOT_PERSON.test(w))) return ws.slice(0, 3).join(' ');
  }
  return '';
}
export async function subjectPhoto(title, lang = 'en', lg = '') {
  // haberde kişi varsa (ör. "Galatasaray, Barış Alper Yılmaz'ın kırmızı kartı...") önce o kişinin fotoğrafı
  const person = titlePerson(title);
  if (person && person !== titleSubject(title)) {
    const p = await subjectPhoto(person, lang, lg);
    if (p.heroOk) return p;
  }
  let subj = titleSubject(title);
  // sürpriz sonuç: başlıkta büyük bir kulüp varsa (Sparta Prag, Bayern'i yendi) özne büyük kulüp olur
  const big = String(title).match(BIG_CLUBS) || String(title).match(BIG4);
  if (big && !(subj && (BIG_CLUBS.test(subj) || BIG4.test(subj)))) subj = big[0];
  if (!subj || subj.length < 3) return { image: '', heroOk: false };
  const words = fold(subj).split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
  if (!words.length) return { image: '', heroOk: false };
  // soyadı (son kelime) başlıkta geçmeli
  const must = [[words[words.length - 1]]];
  // özne büyük bir kulüpse (Fenerbahçe), başlığında başka büyük kulüp geçen haberlerin (derbi: Galatasaray) fotoğrafı alınmaz
  const clubs = [BIG4, BIG_CLUBS].flatMap((re) => re.source.split('|'));
  const mine = clubs.filter((x) => { try { return new RegExp(x, 'i').test(subj); } catch { return false; } });
  const deny = mine.length ? new RegExp(clubs.filter((x) => !mine.includes(x)).join('|'), 'i') : null;
  for (const L of lang === 'tr' ? ['tr', 'en'] : ['en', 'tr']) {
    // tek kelimelik özne (ör. "Fury") başka anlama gelebilir: branş adıyla aranır
    const q = subj.includes(' ') ? subj : `${subj} ${SPORT_WORD[lg] || (L === 'tr' ? 'futbol' : 'football')}`;
    const alt = await pickImage(await findPhotos(q, L, 6, must, deny), 8, { needFace: true });
    if (alt.heroOk) return alt;
  }
  return { image: '', heroOk: false };
}

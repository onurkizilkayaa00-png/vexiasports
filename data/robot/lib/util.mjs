// Ortak yardımcılar: zaman aşımlı fetch, HTML/metin temizleme, slug, benzerlik.

export const UA =
  'Mozilla/5.0 (compatible; VexiaSportsBot/1.0; +https://www.vexiasports.com)';

export async function fetchText(url, { timeout = 12000, headers = {} } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      redirect: 'follow',
      headers: { 'user-agent': UA, accept: '*/*', ...headers },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    // karakter kümesine göre çöz (Sporx gibi windows-1254 kullanan siteler)
    const buf = await res.arrayBuffer();
    const head = new TextDecoder('latin1').decode(buf.slice(0, 1500));
    const cs = ((res.headers.get('content-type') || '').match(/charset=([\w-]+)/i)?.[1] || head.match(/encoding=["']([\w-]+)["']/i)?.[1] || head.match(/<meta[^>]+charset=["']?([\w-]+)/i)?.[1] || 'utf-8').toLowerCase();
    try {
      return new TextDecoder(cs === 'iso-8859-9' ? 'windows-1254' : cs).decode(buf);
    } catch {
      return new TextDecoder('utf-8').decode(buf);
    }
  } finally {
    clearTimeout(t);
  }
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };

export function decodeEntities(s = '') {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}

export function stripTags(html = '') {
  return decodeEntities(
    html
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/<(script|style|noscript|svg|figure|aside|nav|footer|header)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/[ \t\r\f\v]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim();
}

// Haber sayfasından paylaşım görseli ve paragraf metni çıkarır
export function extractArticle(html = '') {
  const meta = (prop) => {
    const re = new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]*>`, 'i');
    const tag = html.match(re)?.[0];
    return tag ? decodeEntities(tag.match(/content=["']([^"']+)["']/i)?.[1] || '') : '';
  };
  const image = meta('og:image') || meta('twitter:image') || meta('og:image:url');
  const description = meta('og:description') || meta('description');
  const paragraphs = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((m) => stripTags(m[1]))
    .filter((p) => p.length > 60 && !/cookie|subscribe|newsletter|sign up|abonne|abonn|çerez|abone/i.test(p));
  return { image, description, text: paragraphs.join('\n').slice(0, 4000) };
}

const TR_MAP = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u', ß: 'ss', æ: 'ae', ø: 'o', œ: 'oe' };

// Başlıktan adres parçası üretir. Latin olmayan alfabelerde (Arapça) harfleri korur.
export function slugify(text = '', max = 80) {
  const s = text
    .toLowerCase()
    .replace(/[çğıöşüâîûßæøœ]/g, (c) => TR_MAP[c] || c)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return s.slice(0, max).replace(/-+$/g, '') || 'story';
}

// Başlık benzerliği (aynı olayı anlatan haberleri gruplamak için)
const STOP = new Set(
  'the a an and or of to in on for with at by from as is are was were be has have had after over into its it this that new says said will after amid us uk de la le les des du et en el los las y un una que del al ve bir ile için bu da de den der die das und mit von zu im ist für auf o os as do da dos das em no na um uma'.split(' ')
);

export function tokens(title = '') {
  return new Set(
    title
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .split(/[^\p{L}\p{N}]+/u)
      .filter((w) => w.length > 2 && !STOP.has(w))
  );
}

export function similarity(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const w of a) if (b.has(w)) inter++;
  return inter / Math.min(a.size, b.size);
}

export function hoursAgo(date) {
  return (Date.now() - new Date(date).getTime()) / 3600000;
}

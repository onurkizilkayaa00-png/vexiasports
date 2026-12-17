// Fotoğraf kontrolü: görme yeteneği olan yapay zekâ fotoğrafa bakar.
// Üstüne sonradan yazılmış yazı (manşet, slogan, alt yazı, filigran), kolaj ya da çizim varsa fotoğraf kullanılmaz.
import sharp from 'sharp';
import { pickImage } from './image.mjs';
import { usage } from './ai.mjs';
import { UA, sleep } from './util.mjs';
import { TR_HOST } from '../sources.mjs';

const BASE = 'https://api.groq.com/openai/v1';
const MODEL = process.env.VISION_MODEL || 'qwen/qwen3.8-27b';
const PROMPT = `You check news photos for a sports website. Look at the picture and answer ONLY with JSON:
{"what": "one short phrase: what the picture shows", "text_overlay": true or false, "text": "the added text you read, or empty"}
- text_overlay = true only if a caption, headline, slogan, quote, score banner, date, watermark or logo text was added ON TOP of the picture (a news graphic, a screenshot of a TV or web page). Ignore text that belongs to the scene: shirt sponsors, advertising boards, stadium signs, numbers on shirts.`;

/** Tek fotoğraf: { ok, why } — ok=false ise kullanılmaz. Görme modeli yanıt veremezse de ok=false (yazılı fotoğraf sızmasın) */
export async function photoCheck(url, log = {}) {
  const key = process.env.GROQ_API_KEY || '';
  const base = String(url).split('#')[0];
  let data;
  try {
    const r = await fetch(base, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(12000) });
    if (!r.ok) return { ok: false, why: `fotoğraf açılmadı (HTTP ${r.status})` };
    const small = await sharp(Buffer.from(await r.arrayBuffer())).resize({ width: 640, withoutEnlargement: true }).jpeg({ quality: 70 }).toBuffer();
    data = `data:image/jpeg;base64,${small.toString('base64')}`;
  } catch (e) {
    return { ok: false, why: `fotoğraf okunamadı (${String(e.message).slice(0, 40)})` };
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`${BASE}/chat/completions`, {
        method: 'POST',
        headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
        body: JSON.stringify({
          model: MODEL, temperature: 0, max_tokens: 200, reasoning_effort: 'none',
          messages: [{ role: 'user', content: [{ type: 'text', text: PROMPT }, { type: 'image_url', image_url: { url: data } }] }],
        }),
        signal: AbortSignal.timeout(30000),
      });
      if (res.status === 429 || res.status === 503) {
        const body429 = await res.clone().text().catch(() => '');
        usage.errors.push(`görme ${res.status} retry-after=${res.headers.get('retry-after')} ${body429.slice(0, 220)}`);
        const wait = Math.min(25000, (Number(res.headers.get('retry-after')) || 8) * 1000);
        await sleep(wait);
        continue;
      }
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        usage.errors.push(`görme ${res.status}: ${JSON.stringify(j).slice(0, 140)}`);
        return { ok: false, why: `görme modeli hata ${res.status}`, error: true };
      }
      usage.calls++;
      usage.tokens += j.usage?.total_tokens || 0;
      usage.byModel[MODEL] = (usage.byModel[MODEL] || 0) + (j.usage?.total_tokens || 0);
      const txt = j.choices?.[0]?.message?.content || '';
      const o = JSON.parse((txt.match(/\{[\s\S]*\}/) || ['{}'])[0]);
      if (o.text_overlay === true) return { ok: false, why: `üstünde yazı var: ${String(o.text || '').slice(0, 50)} (${String(o.what || '').slice(0, 40)})` };
      return { ok: true };
    } catch (e) {
      if (attempt === 2) return { ok: false, why: `görme modeli yanıtlamadı (${String(e.message).slice(0, 40)})`, error: true };
    }
  }
  return { ok: false, why: 'görme modeli sınırda', error: true };
}

/** Aday fotoğraflardan manşete uygun, üstünde yazı olmayan ilkini seçer; en fazla 3 fotoğraf kontrol edilir */
const TRUSTED_PHOTO = /(^|[/.])(sozcu\.com\.tr|trtspor\.com\.tr|trthaber\.com|pr\.trt\.com\.tr|cdn\.sozcu|sozcu)/i;
const JUNK_URL = /canl[ıi]|ilk-?11|muhtemel|kadro|infografik|iddaa|tahmin|banner|manset-?gorsel|1245-464|premier-league_7314479|talksport\.com|emisorasunidas\.com/i;
/* son günlerde başka bir haberde kullanılmış fotoğraflar (aynı fotoğraf ikinci habere konmaz) */
export const usedImages = new Set();
/* Görme modeli kontrolü bu zamana kadar KAPALI (Groq günlük kotası doldu). 18 Aralık 07:00 İstanbul = 04:00 UTC'den itibaren kendiliğinden açılır.
   Kapalıyken fotoğrafın yerel kontrolü (net mi, kelle mi) yine yapılır; yalnızca üstündeki yazıyı arayan görme modeli çağrılmaz. */
export const VISION_FROM = Date.parse('2026-12-18T04:00:00Z');
export const imgKey = (u) => { const n = String(u || '').split(/[?#]/)[0].split('/').pop().replace(/\.[a-z0-9]+$/i, '').replace(/_\d+x\d+.*$/, ''); return n.length >= 10 ? n : String(u || '').split(/[?#]/)[0]; }; // aynı fotoğraf farklı boyutta da aynı sayılır
export async function pickCleanImage(cands, log, { max = 8, needFace = false, budget = null, noCheck = false } = {}) {
  const skip = new Set();
  const pool = (cands || []).filter((u) => u && !JUNK_URL.test(String(u)) && !TR_HOST.test(String(u)) && !usedImages.has(imgKey(u)));
  for (let i = 0; i < 3; i++) {
    if (budget && budget.left <= 0) break;
    const p = await pickImage(pool, max, { needFace, skip });
    if (!p.image) break;
    // manşete çıkmayacak haber: fotoğraf kontrol edilmez (hakkı manşet haberlerine kalsın); manşete uygun sayılmaz
    if (noCheck) return { ...p, heroOk: false };
    if (Date.now() < VISION_FROM) return { ...p, heroOk: true }; // görme modeli kapalı dönem: "yakın çekim" işareti konmaz, fotoğraf alttan kırpılır
    // Sözcü ve TRT Spor fotoğrafları (Türkçe haberler) kullanıcı kararıyla kontrolsüz kullanılır
    if (TRUSTED_PHOTO.test(String(p.image))) return p;
    if (budget) budget.left--;
    const c = await photoCheck(p.image, log);
    if (c.ok) return p;
    (log.photoRejected ||= []).push(`${p.image.split('#')[0].slice(0, 100)} → ${c.why}`);
    if (c.error) break;
    skip.add(p.image.split('#')[0]);
  }
  return { image: '', heroOk: false };
}

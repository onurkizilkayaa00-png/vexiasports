// Fotoğraf kontrolü: görme yeteneği olan yapay zekâ fotoğrafa bakar.
// Üstüne sonradan yazılmış yazı (manşet, slogan, alt yazı, filigran), kolaj ya da çizim varsa fotoğraf kullanılmaz.
import sharp from 'sharp';
import { pickImage } from './image.mjs';
import { usage } from './ai.mjs';
import { UA, sleep } from './util.mjs';

const BASE = 'https://api.groq.com/openai/v1';
const MODEL = process.env.VISION_MODEL || 'qwen/qwen3.8-27b';
const PROMPT = `You check news photos for a sports website. Look at the picture and answer ONLY with JSON:
{"what": "one short phrase: what the picture shows", "text_overlay": true or false, "graphic": true or false, "text": "the added text you read, or empty"}
- text_overlay = true if any caption, headline, slogan, quote, score banner, date, watermark or logo text was added ON TOP of the picture (a news graphic, a screenshot of a TV or web page). Ignore text that belongs to the scene: shirt sponsors, advertising boards, stadium signs, numbers on shirts.
- graphic = true ONLY if it is clearly not a single real photograph: a collage of several separate pictures, an illustration or cartoon, a poster, an infographic, a line-up or score graphic, or a club logo. A normal press or action photo of players, a coach or a crowd is NOT a graphic, even if it is a close-up or has a blurred background.`;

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
      if (o.graphic === true) return { ok: false, why: `kolaj / çizim / logo (${String(o.what || '').slice(0, 60)})` };
      return { ok: true };
    } catch (e) {
      if (attempt === 2) return { ok: false, why: `görme modeli yanıtlamadı (${String(e.message).slice(0, 40)})`, error: true };
    }
  }
  return { ok: false, why: 'görme modeli sınırda', error: true };
}

/** Aday fotoğraflardan manşete uygun, üstünde yazı olmayan ilkini seçer; en fazla 3 fotoğraf kontrol edilir */
const JUNK_URL = /canl[ıi]|ilk-?11|muhtemel|kadro|infografik|iddaa|tahmin|banner|manset-?gorsel|1245-464/i;
export async function pickCleanImage(cands, log, { max = 8, needFace = false, budget = null } = {}) {
  const skip = new Set();
  const pool = (cands || []).filter((u) => u && !JUNK_URL.test(String(u)));
  for (let i = 0; i < 3; i++) {
    if (budget && budget.left <= 0) break;
    const p = await pickImage(pool, max, { needFace, skip });
    if (!p.image) break;
    if (budget) budget.left--;
    const c = await photoCheck(p.image, log);
    if (c.ok) return p;
    (log.photoRejected ||= []).push(`${p.image.split('#')[0].slice(0, 100)} → ${c.why}`);
    if (c.error) break;
    skip.add(p.image.split('#')[0]);
  }
  return { image: '', heroOk: false };
}

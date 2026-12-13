// Haberin tam metni: robot yalnızca özeti yazar; tam metin ilk okuyucu "Haberin tamamını oku"ya basınca yazılır ve veritabanına kaydedilir.
// Yalnızca sunucuda. Gerekli Cloudflare değişkenleri: SUPABASE_URL, SUPABASE_SECRET_KEY, GROQ_API_KEY
export const BODY_MARK = '\u0001SRC\u0001';

const DB = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const DB_KEY = process.env.SUPABASE_SECRET_KEY || '';
const GROQ_KEY = process.env.GROQ_API_KEY || '';
const MODELS = ['openai/gpt-oss-120b', 'qwen/qwen3.8-27b', 'openai/gpt-oss-20b'];

export const bodyConfigured = () => !!(DB && DB_KEY && GROQ_KEY);

const db = (path: string, init: RequestInit = {}) =>
  fetch(`${DB}/rest/v1/${path}`, { ...init, cache: 'no-store', headers: { apikey: DB_KEY, 'content-type': 'application/json', ...(init.headers || {}) } });

// Türkçe: thevexia'nın haber yazma talimatıyla aynı (İngilizce, kısa kurallar); uzun Türkçe kural listesi kaldırıldı.
const SYSTEM = {
  en: 'You are a sports journalist at Vexia Sports. Write an original English news story in your own words from the source material. Never copy sentences. Do not invent facts, quotes, scores or numbers that are not in the material. Plain, clear, neutral language.',
  tr: 'You are the sports desk of Vexia Sports, a fast, accurate sports news site with a young audience.\nRules you must follow:\n- Use ONLY facts found in the sources provided. Never invent names, numbers, quotes, dates or events.\n- Write in your own words. Do not copy sentences from the sources.\n- Keep the certainty of claims: keep "alleged", "reportedly", "according to" when the source uses them.\n- Be clear, lively and engaging for young readers, but never clickbait, never misleading, never sensational.\n- Neutral, precise language. No opinions.\n- Never reverse what a person said: praise stays praise, criticism stays criticism.',
};

type Prep = { done: string } | { system: string; user: string; id: number };

async function prepare(id: number): Promise<Prep> {
  const rows = await db(`sport_news?select=id,lang,title,summary,body&id=eq.${id}&limit=1`).then((r) => r.json()).catch(() => []);
  const row = rows?.[0];
  if (!row) throw new Error('not found');
  const body: string = row.body || '';
  if (body && !body.startsWith(BODY_MARK)) return { done: body };
  const material = body.slice(BODY_MARK.length) || row.summary;
  const L = row.lang === 'tr' ? 'Turkish' : 'English';
  const user = `Headline: ${row.title}\nBrief: ${row.summary}\n\nMATERIAL:\n${material.slice(0, 5000)}\n\nWrite the full story in ${L}, written natively in that language, not word-for-word, 4 to 7 short paragraphs (200-380 words), telling what happened with context, only as far as the material supports. Do not repeat the brief word for word. No headline, no list, no markdown. Return only the story text: paragraphs separated by one blank line, nothing before or after.`;
  return { system: SYSTEM[row.lang as 'en' | 'tr'] || SYSTEM.en, user, id };
}

async function save(id: number, body: string) {
  // yalnızca henüz yazılmamışsa kaydeder
  await db(`sport_news?id=eq.${id}&body=like.${encodeURIComponent(BODY_MARK)}*`, { method: 'PATCH', headers: { prefer: 'return=minimal' }, body: JSON.stringify({ body }) });
}

export async function streamNewsBody(id: number): Promise<ReadableStream<Uint8Array>> {
  const enc = new TextEncoder();
  const prep = await prepare(id);
  if ('done' in prep) return new ReadableStream({ start(c) { c.enqueue(enc.encode(prep.done)); c.close(); } });
  let upstream: Response | null = null;
  for (const model of MODELS) {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { authorization: `Bearer ${GROQ_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        model, temperature: 0.4, max_tokens: 1600, stream: true,
        ...(model.includes('gpt-oss') ? { reasoning_effort: 'low' } : model.includes('qwen') ? { reasoning_effort: 'none' } : {}),
        messages: [{ role: 'system', content: prep.system }, { role: 'user', content: prep.user }],
      }),
    });
    if (res.ok && res.body) { upstream = res; break; } // sınıra takıldıysa sıradaki model
  }
  if (!upstream?.body) throw new Error('ai');
  const reader = upstream.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  let full = '';
  return new ReadableStream<Uint8Array>({
    async pull(ctrl) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) {
          const text = full.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
          if (text.length > 250) await save(id, text).catch(() => {});
          ctrl.close();
          return;
        }
        buf += dec.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop() || '';
        let out = '';
        for (const line of lines) {
          const m = line.match(/^data: (.*)$/);
          if (!m || m[1] === '[DONE]') continue;
          try { const d = JSON.parse(m[1])?.choices?.[0]?.delta?.content; if (d) out += d; } catch { /* yarım satır */ }
        }
        if (out) { full += out; ctrl.enqueue(enc.encode(out)); return; }
      }
    },
    cancel() { reader.cancel().catch(() => {}); },
  });
}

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

const TR_RULES = `

TÜRKÇE YAZIM KURALLARI (hepsine uy):
1) Veri listesini cümleye çevirme; olayı bir Türk spor gazetecisi gibi anlat. Her cümlenin öznesi ve yüklemi olsun.
2) Kartlar: "X sarı kart gördü", "Y kırmızı kartla oyundan atıldı". ASLA "Sarı kartlar X ve Y'dan geldi" yazma.
3) Goller: "X gol attı", "X'in golüyle", "ilk yarıyı 2-0 önde kapattı".
4) "mağlup olarak yenildi", "mağlubiyet yaşadı", "yenilgi yaşadı", "galibiyet elde etti", "ile sonuçlandı", "gerçekleştirdi" gibi çeviri kokan kalıplar YASAK; "yenildi", "kazandı", "yendi", "attı" gibi sade fiiller kullan.
5) Kaynakta olmayan skor, isim, dakika, alıntı ve sayı yazma; verilen sayıları aynen koru.`;
const SYSTEM = {
  en: 'You are a sports journalist at Vexia Sports. Write an original English news story in your own words from the source material. Never copy sentences. Do not invent facts, quotes, scores or numbers that are not in the material. Plain, clear, neutral language.',
  tr: "Vexia Sports'ta çalışan bir spor muhabirisin. Verilen kaynak metinden kendi cümlelerinle özgün Türkçe haber yazarsın. Kaynaktan cümle kopyalama. Kaynakta olmayan bilgi, alıntı, skor ya da sayı uydurma. Sade, anlaşılır, tarafsız ve doğru Türkçe kullan; çeviri gibi değil, baştan bir Türk spor muhabiri yazmış gibi yaz. Metindeki kişinin görüşünü asla tersine çevirme." + TR_RULES,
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
  const user = `Headline: ${row.title}\nBrief: ${row.summary}\n\nMATERIAL:\n${material.slice(0, 5000)}\n\nWrite the full story in ${L}, 4 to 7 short paragraphs (200-380 words), telling what happened with context, only as far as the material supports. Do not repeat the brief word for word. No headline, no list, no markdown. Return only the story text: paragraphs separated by one blank line, nothing before or after.`;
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

// Groq (ücretsiz plan) ile metin üretimi (thevexia robotundan uyarlandı).
// Birden fazla model sırayla denenir: biri dakikalık/günlük sınıra takılırsa diğerine geçilir.
import { sleep } from './util.mjs';

const KEY = process.env.GROQ_API_KEY || '';
const BASE = 'https://api.groq.com/openai/v1';

// Ek (ücretsiz) sağlayıcılar: yalnızca anahtarı GitHub secret olarak tanımlıysa devreye girer; Groq'un günlük hakkı bitince sırayla bunlara geçilir.
const EXTRA = [];
if (process.env.CEREBRAS_API_KEY) EXTRA.push({ name: 'cerebras/gpt-oss-120b', base: 'https://api.cerebras.ai/v1', key: process.env.CEREBRAS_API_KEY, model: 'gpt-oss-120b' });
if (process.env.GEMINI_API_KEY) EXTRA.push({ name: 'gemini/gemini-2.5-flash-lite', base: 'https://generativelanguage.googleapis.com/v1beta/openai', key: process.env.GEMINI_API_KEY, model: 'gemini-2.5-flash-lite' });
export const hasExtraProvider = EXTRA.length > 0;
const cfgOf = (name) => EXTRA.find((e) => e.name === name) || { name, base: BASE, key: KEY, model: name };

// Tercih sırası. Hesapta açık olmayanlar başlangıçta elenir.
// qwen yazı için KULLANILMAZ: günlük kotası fotoğraf kontrolüyle ortak (yazıda harcanırsa fotoğraf kontrolünün hakkı biter)
const PREFERRED = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'];

let models = [];
const blockedUntil = new Map(); // model -> zaman (ms)
const noJsonMode = new Set(); // JSON modunu desteklemeyen modeller
const noReasoningParam = new Set(); // reasoning_effort parametresini kabul etmeyen modeller
export const usage = { calls: 0, tokens: 0, byModel: {}, errors: [] };

export async function initModels() {
  if (!KEY && !EXTRA.length) throw new Error('GROQ_API_KEY tanımlı değil');
  if (!KEY) { models = EXTRA.map((e) => e.name); return models; }
  try {
    const res = await fetch(`${BASE}/models`, { headers: { authorization: `Bearer ${KEY}` } });
    const data = await res.json();
    const available = new Set((data.data || []).map((m) => m.id));
    if (process.env.LIST_MODELS) console.log('  Groq modelleri:', [...available].join(', '));
    models = PREFERRED.filter((m) => available.has(m));
    if (!models.length) {
      // Tercih listesinden hiçbiri yoksa, sohbet için uygun ilk modelleri kullan
      models = [...available].filter((id) => !/whisper|tts|orpheus|guard|safety|qwen/i.test(id)).slice(0, 3);
    }
  } catch (e) {
    models = PREFERRED.slice(0, 2);
    usage.errors.push(`models: ${e.message}`);
  }
  models = [...models, ...EXTRA.map((e) => e.name)];
  return models;
}

function nextModel() {
  const now = Date.now();
  return models.find((m) => (blockedUntil.get(m) || 0) <= now) || null;
}

function parseRetry(res) {
  const ra = Number(res.headers.get('retry-after'));
  if (ra > 0) return ra * 1000;
  return 20000;
}

// JSON döndüren sohbet çağrısı. deadline: robotun durması gereken zaman (ms)
export async function chatJSON({ system, user, maxTokens = 2500, deadline }) {
  for (let attempt = 0; attempt < 10; attempt++) {
    if (deadline && Date.now() > deadline) throw new Error('zaman doldu');
    const model = nextModel();
    if (!model) {
      // Hepsi beklemede: en kısa bekleme süresi kadar bekle (en fazla 30 sn)
      const wait = Math.min(...models.map((m) => (blockedUntil.get(m) || 0) - Date.now()));
      if (wait > 75000) throw new Error('tüm modeller sınırda');
      await sleep(Math.max(wait, 1000));
      continue;
    }
    const cfg = cfgOf(model);
    const res = await fetch(`${cfg.base}/chat/completions`, {
      method: 'POST',
      headers: { authorization: `Bearer ${cfg.key}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        model: cfg.model,
        temperature: 0.4,
        max_tokens: maxTokens,
        // Düşünme adımını kısa tut: kota yazıya harcansın
        ...(noReasoningParam.has(model) ? {} : /gpt-oss/.test(cfg.model) ? { reasoning_effort: 'low' } : /qwen/.test(model) ? { reasoning_effort: 'none' } : {}),
        ...(noJsonMode.has(model) ? {} : { response_format: { type: 'json_object' } }),
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
    });
    if (res.status === 429 || res.status === 503) {
      const wait = parseRetry(res);
      blockedUntil.set(model, Date.now() + wait);
      // Teşhis: dakikalık mı günlük sınır mı?
      const body = (await res.text().catch(() => '')).slice(0, 220);
      if (usage.errors.filter((e) => e.startsWith('429')).length < 6) usage.errors.push(`429 ${model} bekle ${Math.round(wait / 1000)}sn: ${body}`);
      continue;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = JSON.stringify(data);
      // Desteklenmeyen parametre: parametreyi kaldırıp aynı modelle tekrar dene
      if (res.status === 400 && /reasoning/i.test(msg) && !noReasoningParam.has(model)) {
        noReasoningParam.add(model);
        continue;
      }
      if (res.status === 400 && /response_format|json/i.test(msg) && !noJsonMode.has(model)) {
        noJsonMode.add(model);
        continue;
      }
      usage.errors.push(`${model}: ${res.status} ${msg.slice(0, 200)}`);
      // Model bu isteği desteklemiyorsa bu çalıştırmada bir daha kullanma
      blockedUntil.set(model, Date.now() + 10 * 60 * 1000);
      continue;
    }
    usage.calls++;
    const t = data.usage?.total_tokens || 0;
    usage.tokens += t;
    usage.byModel[model] = (usage.byModel[model] || 0) + t;
    const content = data.choices?.[0]?.message?.content || '';
    try {
      return JSON.parse(content);
    } catch {
      const m = content.match(/\{[\s\S]*\}/);
      if (m) {
        try {
          return JSON.parse(m[0]);
        } catch {
          /* aşağıda tekrar denenir */
        }
      }
      usage.errors.push(`${model}: JSON okunamadı`);
    }
  }
  throw new Error('yapay zekâ yanıt vermedi');
}

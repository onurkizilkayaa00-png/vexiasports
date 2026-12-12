// Vercel'siz çalışma: GitHub Actions'ta saatlik iş, içinde robotu birkaç dakikada bir çalıştırır.
// /api/robot ile aynı tick() çağrısı (aynı günlük kota ve sıra); fark: sunucu CPU'su Vercel'den değil GitHub'dan harcanır.
// Gizli anahtarlar: SUPABASE_URL, SUPABASE_SECRET_KEY, GROQ_API_KEY
// Seçenekler: --minutes=55 (toplam süre), --every=3 (tur arası dakika)
import { tick } from './tick.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const end = Date.now() + Number(args.minutes || 55) * 60000;
const every = Math.max(1, Number(args.every || 3)) * 60000;
let fatal = 0;
while (Date.now() < end) {
  const t0 = Date.now();
  try {
    const log = await tick({ deadline: t0 + 50000, maxWrites: 3 });
    console.log(new Date().toISOString(), JSON.stringify({ written: log.written?.length, general: log.general, errors: log.errors?.slice(0, 3) }));
    fatal = 0;
  } catch (e) {
    console.log('tur hatası:', String(e).slice(0, 200));
    if (++fatal >= 5) process.exit(1);
  }
  const wait = Math.min(every - (Date.now() - t0), end - Date.now());
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
}

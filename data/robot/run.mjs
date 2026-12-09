// Vexia Sports haber robotu — elle çalıştırma (GitHub > Actions > Sports news robot > Run workflow).
// Normalde robot sitenin /api/robot adresinden birkaç dakikada bir çalışır (robot/tick.mjs).
//
// Gizli anahtarlar: SUPABASE_URL, SUPABASE_SECRET_KEY, GROQ_API_KEY
// Seçenekler: --per=4 (genel haber sayısı, diller toplamı), --minutes=8, --lang=en|tr
import { tick } from './tick.mjs';

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const per = Math.max(0, Math.min(40, Number(args.per || 4)));
const log = await tick({
  deadline: Date.now() + Number(args.minutes || 8) * 60000,
  maxWrites: 200,
  generalPer: per,
  langs: args.lang ? [args.lang] : ['en', 'tr'],
  fill: Number(args.fill || 0),
});
console.log(JSON.stringify(log, null, 2));
if (log.errors.some((e) => e.startsWith('HATA'))) process.exitCode = 1;

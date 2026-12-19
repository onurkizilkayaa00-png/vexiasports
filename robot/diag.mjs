// Yalnızca ölçüm: kaynaklardan kaç haber geliyor, kaçı yazılmamış aday. Hiçbir şey yazılmaz, yapay zekâ kullanılmaz.
import { collect, candidates } from './lib/general.mjs';
import { recent } from './lib/save.mjs';
const log = { failed: [] };
const all = await collect(['en'], log, 30);
const rows = await recent(1500);
const now = Date.now();
const h = (it) => (now - Date.parse(it.published_at || 0)) / 3600000;
const by = {};
for (const it of all) { const k = it.lg || (it.source + '?'); (by[k] ||= []).push(h(it)); }
const lines = Object.entries(by).map(([k, a]) => `${k.padEnd(18)} toplam=${a.length} <2s=${a.filter((x) => x < 2).length} <8s=${a.filter((x) => x < 8).length} <24s=${a.filter((x) => x < 24).length} enyeni=${Math.min(...a).toFixed(1)}s`);
const cand = candidates(all, 'en', rows);
const cf = (m) => cand.filter((it) => h(it) < m).length;
const cb = {};
for (const it of cand.filter((x) => h(x) < 8)) cb[it.lg || it.source] = (cb[it.lg || it.source] || 0) + 1;
console.log('KAYNAKLAR (lig / kaynak):\n' + lines.join('\n'));
console.log(`\nTOPLAM toplanan=${all.length}; yazılmamış aday: <2s=${cf(2)} <8s=${cf(8)} <24s=${cf(24)}`);
console.log('8 saatten yeni adaylar:', JSON.stringify(cb));
console.log('başarısız kaynaklar:', log.failed.join(' | ') || 'yok');
console.log('son 1 saatte yazılan genel haber:', rows.filter((r) => now - Date.parse(r.created_at) < 3600000 && r.lang === 'en').length);

// GEÇİCİ TEŞHİS (yalnızca okur, hiçbir şey yazmaz, yapay zekâya gitmez): kaynaklarda kaç haber var, robot neden az haber yazıyor?
import { collect, candidates } from './lib/general.mjs';
import { recent } from './lib/save.mjs';
import { tokens, similarity } from './lib/util.mjs';
import { BIG4, NOT_NEWS, SEO_NEWS } from './sources.mjs';

const log = { failed: [], written: [], skipped: 0, errors: [] };
const rows = await recent(1500);
const all = await collect(['tr'], log, 30);
const done = new Set(rows.map((r) => r.source_url));
const recentTok = rows.filter((r) => r.lang === 'tr').map((r) => ({ t: r.title, tk: tokens(r.title) }));

const bySrc = {};
all.forEach((x) => (bySrc[x.source] = (bySrc[x.source] || 0) + 1));
console.log('TOPLAM_ADAY(TR, son 30 saat):', all.length, JSON.stringify(bySrc));
console.log('KAYNAK_HATASI:', JSON.stringify(log.failed.slice(0, 6)));

const big = all.filter((x) => BIG4.test(x.title));
const team = (t) => (/Galatasaray/i.test(t) ? 'GS' : /Fenerbah[cç]e/i.test(t) ? 'FB' : /Be[sş]ikta[sş]/i.test(t) ? 'BJK' : /Trabzonspor/i.test(t) ? 'TS' : '?');
const cnt = {};
big.forEach((x) => (cnt[team(x.title)] = (cnt[team(x.title)] || 0) + 1));
console.log('BUYUK4_ADAY:', big.length, JSON.stringify(cnt));

const why = { yazilmis: 0, haber_degil: 0, seo_galeri: 0, benzer_yazilmis: 0, kalan: 0 };
const kalan = [];
for (const it of big) {
  if (done.has(it.url)) { why.yazilmis++; continue; }
  if (NOT_NEWS.test(it.title)) { why.haber_degil++; continue; }
  if (SEO_NEWS.test(`${it.title} ${it.url}`)) { why.seo_galeri++; continue; }
  const tk = tokens(it.title);
  if (recentTok.some((r) => similarity(r.tk, tk) >= 0.55)) { why.benzer_yazilmis++; continue; }
  why.kalan++;
  kalan.push(`${team(it.title)} · ${it.source} · ${it.title.slice(0, 70)}`);
}
console.log('BUYUK4_NEDEN_ELENDI:', JSON.stringify(why));
console.log('BUYUK4_YAZILABILIR:', JSON.stringify(kalan.slice(0, 25)));

const cand = candidates(all, 'tr', rows);
console.log('ROBOTUN_ADAY_SIRASI(ilk 20):', JSON.stringify(cand.slice(0, 20).map((c) => `${c.source} · ${team(c.title)} · ${c.title.slice(0, 55)}`)));
process.exit(0);

import { writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('data/logos', { recursive: true });
const H = { 'user-agent': 'VexiaSportsBot/1.0 (https://thevexia.com)' };
for (const [k, f] of [['dikey', 'Trendyol_Süper_Lig_logo_dikey.svg'], ['yatay', 'Trendyol_super_lig_logo.svg']]) {
  const u = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}?width=400`;
  const r = await fetch(u, { headers: H });
  console.log(k, r.status, r.url);
  if (r.ok) writeFileSync(`data/logos/sl_${k}.png`, Buffer.from(await r.arrayBuffer()));
}

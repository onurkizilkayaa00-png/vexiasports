const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
for (const q of ['Fenerbahçe LASK']) {
  const u = `https://www.bing.com/images/search?q=${encodeURIComponent(q)}&qft=+filterui:imagesize-large+filterui:aspect-wide+filterui:age-lt10080&form=IRFLTR&first=1`;
  const r = await fetch(u, { headers: { 'user-agent': UA, 'accept-language': 'tr-TR,tr;q=0.9,en;q=0.8' } });
  const h = await r.text();
  const items = [...h.matchAll(/class="iusc"[^>]*\sm="([^"]+)"/g)].map((m) => { try { return JSON.parse(m[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&')); } catch { return null; } }).filter(Boolean);
  console.log(q, r.status, h.length, items.length); const i = h.indexOf('murl'); console.log(JSON.stringify(h.slice(Math.max(0,i-400), i+600))); const j=h.indexOf('mediaurl='); console.log(JSON.stringify(h.slice(Math.max(0,j-200), j+400)));
  for (const it of items.slice(0, 8)) console.log('  ', it.murl?.slice(0, 110), '|', it.purl?.slice(0, 60), '|', (it.t || '').slice(0, 60));
}

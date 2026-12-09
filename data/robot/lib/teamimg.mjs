// Bir takımın ESPN haberlerinden YALNIZCA o takıma ait fotoğraflar.
// Fotoğraf açıklaması (caption) varsa takımın adı açıklamada geçmeli; açıklama yoksa haber başlığında geçmeli.
// (Böylece "Betis" haberine Barcelona oyuncusu, "Bratislava" haberine Pochettino gelmez.)
const fold = (x) => String(x || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
const GEN = new Set(['club', 'united', 'city', 'real', 'the', 'fc', 'cf', 'sc', 'ac', 'as', 'de', 'fk', 'sk', 'afc', 'cp', 'and', 'saint', 'st']);
export const teamWords = (t) =>
  [...new Set([t?.displayName, t?.shortDisplayName, t?.name, t?.location].filter(Boolean).flatMap((n) => fold(n).split(/[^a-z0-9]+/)).filter((w) => w.length >= 3 && !GEN.has(w)))];
export const hasTeam = (text, words) => {
  const f = fold(text);
  return words.some((w) => new RegExp(`(^|[^a-z0-9])${w}([^a-z0-9]|$)`).test(f));
};
export async function teamImages(site, path, team, n = 4) {
  try {
    const words = teamWords(team);
    if (!words.length) return [];
    const d = await fetch(`${site}/${path}/teams/${team.id}/news?limit=10`).then((r) => r.json());
    const out = [];
    for (const a of d.articles || []) {
      const headOk = hasTeam(`${a.headline || ''} ${a.description || ''}`, words);
      for (const i of a.images || []) {
        if ((i.width || 0) < 600) continue;
        const cap = `${i.caption || ''} ${i.alt || ''}`.trim();
        if (cap ? hasTeam(cap, words) : headOk) out.push(i.url);
      }
    }
    return out.slice(0, n);
  } catch {
    return [];
  }
}

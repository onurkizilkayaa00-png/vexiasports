// BÜYÜK HARFLE yazılmış başlıkları normal yazıma çevirir ("8 ARALIK 2026 MAÇ PROGRAMI" → "8 Aralık 2026 Maç Programı").
// Kısaltmalar (UEFA, NBA, PSG...) olduğu gibi kalır.
const KEEP = new Set(['UEFA', 'FIFA', 'NBA', 'WNBA', 'NFL', 'NHL', 'MLB', 'MLS', 'UFC', 'MMA', 'ATP', 'WTA', 'F1', 'PSG', 'AEK', 'PAOK', 'TFF', 'VAR', 'AC', 'FC', 'SK', 'GS', 'FB', 'BJK', 'TS', 'ABD', 'AB', 'TV', 'CEO', 'BBC', 'ESPN', 'RB', 'PSV', 'AZ', 'II', 'III', 'TBF', 'FIBA', 'NCAA', 'MVP', 'KAP', 'TRT', 'AA', 'UCL', 'UEL', 'VS', 'GP', 'MOTOGP']);
const isUp = (w: string) => /\p{Lu}/u.test(w) && w === w.toLocaleUpperCase('tr') && w !== w.toLocaleLowerCase('tr');
export function fixCaps(t: string): string {
  if (!t) return t;
  const words = t.split(/(\s+)/);
  const ups = words.filter((w) => /\p{L}{2,}/u.test(w) && isUp(w.replace(/[^\p{L}\d]/gu, '')));
  if (ups.length < 2) return t;
  return words
    .map((w) => {
      const core = w.replace(/[^\p{L}\d]/gu, '');
      if (core.length < 2 || !isUp(core) || KEEP.has(core.toLocaleUpperCase('en'))) return w;
      const low = w.toLocaleLowerCase('tr');
      return low.replace(/\p{L}/u, (c) => c.toLocaleUpperCase('tr'));
    })
    .join('');
}

/** Slider açıklaması: yalnızca ilk cümle (çok uzunsa kelime sınırında kısaltılır) */
export function oneSentence(t: string, max = 170): string {
  const s = (t || '').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  const m = /^(.{35,}?[.!?])(?:\s+(?=[A-ZÇĞİÖŞÜ0-9“"'‘])|$)/.exec(s);
  let out = m ? m[1] : s;
  if (out.length > max) {
    out = out.slice(0, max);
    out = out.slice(0, Math.max(out.lastIndexOf(' '), 40)).replace(/[\s,;:–-]+$/, '') + '…';
  }
  return out;
}

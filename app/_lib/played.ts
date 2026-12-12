// Maçı başlamış / bitmiş karşılaşmanın, maçtan ÖNCE yazılmış (iki takımın da geçtiği) maç önü haberleri
// sitenin hiçbir listesinde (ana sayfa, takım, lig, branş sayfaları) gösterilmez. Haberin kendi sayfası durur.
import { todayGames } from './today';
import type { ScoreItem } from './sports';

const fold = (x: string) => x.toLocaleLowerCase('tr').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
const GEN = new Set(['club', 'united', 'city', 'real', 'the', 'fc', 'cf', 'sc', 'ac', 'as', 'de', 'fk', 'sk', 'afc', 'cp', 'and', 'saint', 'st']);
const ALIAS: Record<string, string[]> = { athens: ['atina'], munich: ['munih'], prague: ['prag'], lisbon: ['lizbon'] };
const toks = (n: string) => fold(n).split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !GEN.has(w)).flatMap((w) => [w, ...(ALIAS[w] || [])]);
const has = (t: string, w: string) => new RegExp(`(^|[^a-z0-9])${w}`).test(t);
const both = (text: string, g: ScoreItem) => (g.teams || []).length === 2 && (g.teams || []).every((tm) => tm.name && toks(tm.name).some((w) => has(text, w)));

let memo: { at: number; p: Promise<ScoreItem[]> } | null = null;
// başlamış / bitmiş maçlar (son 2 gün); 60 sn boyunca aynı sonuç kullanılır
function playedGames(): Promise<ScoreItem[]> {
  if (!memo || Date.now() - memo.at > 60000) {
    memo = { at: Date.now(), p: todayGames('en').then((a) => a.filter((g) => g.state !== 'pre' && (g.teams || []).length === 2 && Date.now() - Date.parse(g.date) < 48 * 3600000)).catch(() => []) };
  }
  return memo.p;
}

export async function dropPlayedPreviews<T extends { title: string; published_at?: string; date?: string; summary?: string; desc?: string }>(rows: T[]): Promise<T[]> {
  if (!rows.length) return rows;
  const games = await playedGames();
  if (!games.length) return rows;
  return rows.filter((r) => {
    const t = Date.parse(r.published_at || r.date || '');
    if (!t) return true;
    const text = fold(`${r.title} ${r.summary || r.desc || ''}`);
    return !games.some((g) => t < Date.parse(g.date) && both(text, g));
  });
}

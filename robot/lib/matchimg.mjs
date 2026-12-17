// Maç haberlerinin fotoğrafı: iki takımdan birinin (odak takım) güncel fotoğrafı.
//  - Türkçe haberde Türk takımı odaktır (Fenerbahçe–LASK → Fenerbahçe fotoğrafı, Türk spor sitelerinden)
//  - İngilizce haberde büyük kulüp, yoksa ev sahibi
//  - ESPN'in maç fotoğrafı yalnızca fotoğraf açıklamasında bu maçın takımlarından biri geçiyorsa kullanılır
//    (ESPN bazen o gecenin özet haberini verir: GS–AEK haberine Barcelona fotoğrafı gelmesinin sebebi buydu)
//  - Fotoğraf yalnızca başlığında odak takımın adı geçen haberlerden alınır; logo, bayrak, grafik, kelle olmaz
import { pickCleanImage } from './vision.mjs';
import { teamWords, hasTeam } from './teamimg.mjs';
export { trName };
import { BIG_CLUBS, HERO_LG } from '../sources.mjs';

const BIG4 = /Galatasaray|Fenerbah|Be[sş]ikta|Trabzon/i;
const TR_NAME = { fenerbahce: 'Fenerbahçe', galatasaray: 'Galatasaray', besiktas: 'Beşiktaş', trabzonspor: 'Trabzonspor' };
const trName = (n) => {
  const k = Object.keys(TR_NAME).find((x) => n.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').includes(x));
  return k ? TR_NAME[k] : n;
};

const foldS = (x) => String(x || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
/** haberin öznesi olan takım: başlıkta önce geçen takım; başlık yoksa Türkçede Türk takımı, sonra büyük kulüp, sonra ev sahibi */
export function focusIndex(teams, lang, title = '') {
  const T = teams.map((c) => c.team || c || {});
  const name = (t) => t.displayName || t.name || '';
  if (title) {
    const f = foldS(title);
    const pos = T.map((t) => {
      const ws = [...teamWords(t), ...(BIG4.test(name(t)) ? teamWords({ displayName: trName(name(t)) }) : [])];
      const idx = ws.map((w) => f.search(new RegExp(`(^|[^a-z0-9])${w}`))).filter((i) => i >= 0);
      return idx.length ? Math.min(...idx) : 1e9;
    });
    if (pos[0] !== pos[1]) return pos[0] < pos[1] ? 0 : 1;
  }
  if (lang === 'tr' && T.some((t) => BIG4.test(name(t)))) return T.findIndex((t) => BIG4.test(name(t)));
  if (T.some((t) => BIG_CLUBS.test(name(t)))) return T.findIndex((t) => BIG_CLUBS.test(name(t)));
  return 0;
}

export async function matchImage(sum, teams, lang, kind, title = '', log = {}, lg = '') {
  const T = teams.map((c) => c.team || {});
  const name = (t) => t.displayName || t.name || '';
  const fi = focusIndex(teams, lang, title);
  const focus = T[fi], opp = T[1 - fi];
  const words = [...teamWords(focus), ...(BIG4.test(name(focus)) ? teamWords({ displayName: trName(name(focus)) }) : [])];
  const oppWords = teamWords(opp);
  // yalnızca ESPN'in bu maça ait fotoğrafı (açıklamasında takımlardan biri geçmeli); başka haberin / aramanın fotoğrafı kullanılmaz
  const espn = (sum.article?.images || []).filter((i) => hasTeam(`${i.caption || ''} ${i.alt || ''} ${i.name || ''}`, [...words, ...oppWords])).map((i) => i.url);
  return kind === 'preview' ? { image: '', heroOk: false } : pickCleanImage(espn, log, { needFace: true, noCheck: !!lg && !HERO_LG.includes(lg) }); // fotoğraf kontrolü yalnızca manşete çıkabilen liglerde
}

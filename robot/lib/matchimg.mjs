// Maç haberlerinin fotoğrafı: iki takımdan birinin (odak takım) güncel fotoğrafı.
//  - Türkçe haberde Türk takımı odaktır (Fenerbahçe–LASK → Fenerbahçe fotoğrafı, Türk spor sitelerinden)
//  - İngilizce haberde büyük kulüp, yoksa ev sahibi
//  - ESPN'in maç fotoğrafı yalnızca fotoğraf açıklamasında bu maçın takımlarından biri geçiyorsa kullanılır
//    (ESPN bazen o gecenin özet haberini verir: GS–AEK haberine Barcelona fotoğrafı gelmesinin sebebi buydu)
//  - Fotoğraf yalnızca başlığında odak takımın adı geçen haberlerden alınır; logo, bayrak, grafik, kelle olmaz
import { pickImage, teamPhoto } from './image.mjs';
import { teamWords, hasTeam } from './teamimg.mjs';
import { reuseTeamPhoto } from './reuse.mjs';
import { googlePhotos } from './gimage.mjs';
export { trName };
import { BIG_CLUBS } from '../sources.mjs';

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

export async function matchImage(sum, teams, lang, kind, title = '') {
  const T = teams.map((c) => c.team || {});
  const name = (t) => t.displayName || t.name || '';
  const fi = focusIndex(teams, lang, title);
  const focus = T[fi], opp = T[1 - fi];
  const words = [...teamWords(focus), ...(BIG4.test(name(focus)) ? teamWords({ displayName: trName(name(focus)) }) : [])];
  const oppWords = teamWords(opp);

  // 1) ESPN maç fotoğrafı: açıklamasında takımlardan biri geçiyorsa (yalnızca maç sonu / maç içi)
  if (kind !== 'preview') {
    const espn = (sum.article?.images || []).filter((i) => hasTeam(`${i.caption || ''} ${i.alt || ''} ${i.name || ''}`, [...words, ...oppWords])).map((i) => i.url);
    const e = await pickImage(espn, 8, { needFace: true });
    if (e.heroOk) return e;
  }
  // 1b) Google görsel araması: bu maçın (iki takım) en yeni fotoğrafları; bulunamazsa yalnızca odak takımın fotoğrafları
  {
    const nm = (t) => (BIG4.test(name(t)) ? trName(name(t)) : name(t));
    for (const q of [`${nm(focus)} ${nm(opp)} ${lang === 'tr' ? 'maç' : 'match'}`, `${nm(focus)} ${lang === 'tr' ? 'futbolcu' : 'players'}`]) {
      const g = await pickImage(await googlePhotos(q, { lang }), 8, { needFace: true });
      if (g.heroOk) return g;
    }
  }
  // 2) odak takımın güncel fotoğrafı (Türk takımı: Türk spor siteleri)
  const trTeam = BIG4.test(name(focus));
  // başlığında başka bir büyük kulüp geçen haberin fotoğrafı alınmaz (o kulübün oyuncusu olabilir)
  const TR_OTHERS = 'Galatasaray|Fenerbah|Be[sş]ikta|Trabzon|Ba[sş]ak[sş]ehir|Samsunspor|G[oö]ztepe|Kas[ıi]mpa[sş]a|Rizespor|Konyaspor|Alanyaspor|Antalyaspor|Sivasspor|Kayserispor|Ey[uü]pspor|Gaziantep|Kocaelispor|Karag[uü]mr[uü]k|Gen[cç]lerbirli';
  const others = (t) => new RegExp([...BIG_CLUBS.source.split('|'), ...TR_OTHERS.split('|')].filter((x) => !new RegExp(x, 'i').test(name(t)) && !new RegExp(x, 'i').test(name(t === focus ? opp : focus))).join('|'), 'i');
  const a = await teamPhoto(words, trTeam ? [trName(name(focus))] : [name(focus)], { opponent: name(opp), oppWords, lang: trTeam ? 'tr' : 'en', deny: others(focus) });
  if (a.heroOk) return a;
  // 3) rakip takımın güncel fotoğrafı
  const b = await teamPhoto(oppWords, [name(opp)], { opponent: name(focus), oppWords: words, lang: BIG4.test(name(opp)) ? 'tr' : 'en', deny: others(opp) });
  if (b.heroOk) return b;
  // 4) stadyum
  const v = await pickImage((sum.gameInfo?.venue?.images || []).map((i) => i.href));
  if (v.image) return v;
  // 5) sitede daha önce yayımlanmış odak takım fotoğrafı (haber fotoğraf yüzünden manşetten dışarıda kalmasın)
  const r = await reuseTeamPhoto(words, oppWords, lang);
  if (r.image) return r;
  const r2 = await reuseTeamPhoto(oppWords, words, lang);
  if (r2.image) return r2;
  return { image: a.image || b.image || '', heroOk: false };
}

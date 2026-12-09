// manşet ve alt manşetteki haberlerin fotoğraflarını yeni kurallarla yeniden seç (yalnızca daha iyisi bulunursa değişir)
import fs from 'fs';
import { db } from './lib/db.mjs';
import { closeUp, subjectPhoto } from './lib/image.mjs';
import { matchImage } from './lib/matchimg.mjs';
import { MATCH_LEAGUES } from './lib/matches.mjs';
const slugs = ['tr_hero', 'en_hero', 'tr_sub', 'en_sub'].flatMap((f) => fs.readFileSync(`data/shots/${f}.txt`, 'utf8').split('\n')).map((l) => l.match(/\/news\/(.+)$/)?.[1]).filter(Boolean);
for (const slug of [...new Set(slugs)]) {
  const [r] = await db.select(`sport_news?select=id,lang,lg,title,source_url,image&slug=eq.${encodeURIComponent(slug)}`);
  if (!r) continue;
  try {
    let best = null;
    const id = r.source_url.match(/gameId\/(\d+)/)?.[1];
    const path = MATCH_LEAGUES.find(([, lg]) => lg === r.lg)?.[0];
    if (/#(final|preview|ev-)/.test(r.source_url) && id && path) {
      const sum = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${path}/summary?event=${id}`).then((x) => x.json());
      const teams = [...(sum.header?.competitions?.[0]?.competitors || [])].sort((a, b) => (a.homeAway === 'home' ? 0 : 1) - (b.homeAway === 'home' ? 0 : 1));
      if (teams.length === 2) best = await matchImage(sum, teams, r.lang, /#preview/.test(r.source_url) ? 'preview' : 'final', r.title);
    } else best = await subjectPhoto(r.title, r.lang, r.lg);
    const old = r.image ? await closeUp(r.image.split('#')[0]) : null;
    if (best?.heroOk && best.image.split('#')[0] !== (r.image || '').split('#')[0]) {
      await db.update(`sport_news?id=eq.${r.id}`, { image: best.image, hero_ok: true });
      console.log('YENİ', r.title.slice(0, 60), best.image.slice(0, 90));
    } else {
      if (old && (old.graphic || old.close || old.strong === 0 && /football|ucl|pl|la|sa|bl|l1|sl|nba|nfl/.test(r.lg))) { await db.update(`sport_news?id=eq.${r.id}`, { hero_ok: false }); console.log('ÇIKAR', r.title.slice(0, 60)); }
      else console.log('aynı', r.title.slice(0, 60));
    }
  } catch (e) { console.log('hata', r.title.slice(0, 40), e.message); }
}

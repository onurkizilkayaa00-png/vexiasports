// Robotun tek turu. Siteden (/api/robot) birkaç dakikada bir çağrılır; GitHub'dan elle de çalıştırılabilir.
// Öncelik: 1) maç içi flaş anlar  2) biten maçların sonuçları  3) genel haberler (günlük kota gün boyuna yayılır)
import { initModels, usage, hasExtraProvider } from './lib/ai.mjs';
import { collect, candidates, writeGeneral, VARIANT } from './lib/general.mjs';
import { matchJobs, writeMatch } from './lib/matches.mjs';
import { recent } from './lib/save.mjs';
import { usedImages, imgKey } from './lib/vision.mjs';
import { SMALL, BIG4, HERO_LG, HERO_TITLE, BIG_CLUBS } from './sources.mjs';

// Groq'un bu hesaptaki günlük sınırı ~600 bin token (3 model x 200 bin); haber başına ~1.700 token.
// Maç haberlerine pay bırakmak için genel haberler günde en fazla bu kadar:
const GENERAL_PER_DAY = hasExtraProvider ? 600 : 180; // Groq günlük hakkına göre (maç haberleri ve tıklayınca yazılan tam haberler ayrıca ~35 + ~130K token)

/* Gece 01:00-07:00 arası (yerel saat) o bölge için genel haber yazılmaz; thevexia'daki kuralla aynı.
   Türkçe haberler Türkiye saatine, İngilizce ABD ligleri (NBA, NFL, MLB, NHL, golf) ABD (New York) saatine,
   diğer İngilizce haberler Avrupa (Londra) saatine bakar. Maç haberleri bundan etkilenmez. */
const US_LG = ['nba', 'nfl', 'mlb', 'nhl', 'golf', 'mls', 'mma'];
const zoneOf = (it) => (it.lang === 'tr' ? 'Europe/Istanbul' : US_LG.includes(it.lg) ? 'America/New_York' : 'Europe/London');
const localHour = (tz) => Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: tz }).format(new Date())) % 24;
const awake = (it) => { const h = localHour(zoneOf(it)); return !(h >= 1 && h < 7); };

const trMinutes = () => {
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).split(':');
  return +p[0] * 60 + +p[1];
};

/* branş doldurma (elle): her branştan her dilde en fazla N haber — ana sayfadaki branş bölümleri boş kalmasın */
// her branş bölümünde 5 haber var (1 büyük + 4 küçük)
const FILL_GROUPS = [['nfl'], ['mlb'], ['nhl'], ['cricket'], ['atp'], ['boxing'], ['f1'], ['volleyball'], ['rugby'], ['golf'], ['athletics'], ['swimming'], ['snooker'], ['cycling'], ['skiing'], ['mma'], ['basketball'], ['table-tennis'], ['badminton']];

export async function tick({ deadline = Date.now() + 50000, maxWrites = 3, general = true, generalPer, langs = ['en'], fill = 0, small = false } = {}) {
  const log = { failed: [], written: [], skipped: 0, errors: [] };
  try {
    await initModels();
    const rows = await recent(1500);
    for (const r of rows) if (r.image) usedImages.add(imgKey(r.image)); // son haberlerde kullanılan fotoğraf yeni habere konmaz
    const done = new Set(rows.map((r) => r.source_url));
    let writes = 0;

    // günlük küçük branş turu (her gün 08:00 İstanbul): her küçük branştan bugün 5'e tamamlanana kadar haber yazılır; başka iş yapılmaz
    if (small) {
      const midnight = Date.now() - trMinutes() * 60000;
      const all = await collect(langs, log, 72);
      for (const lang of langs) {
        const q = candidates(all, lang, rows);
        for (const lg of SMALL) {
          let need = Math.max(0, 5 - rows.filter((r) => r.lang === lang && r.lg === lg && Date.parse(r.created_at) >= midnight).length);
          for (const it of q.filter((x) => x.lg === lg)) {
            if (need <= 0 || Date.now() > deadline - 30000) break;
            try {
              if (await writeGeneral(it, deadline, log)) need--;
            } catch (e) {
              log.errors.push(`${it.source}: ${e.message.slice(0, 140)}`);
              if (/zaman doldu|tüm modeller/.test(e.message)) return log;
            }
          }
        }
      }
      return log;
    }

    if (fill > 0) {
      // az haber çıkan branşlar için son 7 günün haberleri de aday
      const all = await collect(langs, log, 168);
      for (const lang of langs) {
        const q = candidates(all, lang, rows);
        for (const g of FILL_GROUPS) {
          const have = rows.filter((r) => r.lang === lang && g.includes(r.lg)).length;
          let need = Math.max(0, fill - have);
          for (const it of q.filter((x) => g.includes(x.lg))) {
            if (need <= 0 || Date.now() > deadline - 30000) break;
            try {
              if (await writeGeneral(it, deadline, log)) need--;
            } catch (e) {
              log.errors.push(`${it.source}: ${e.message.slice(0, 140)}`);
              if (/zaman doldu|tüm modeller/.test(e.message)) return log;
            }
          }
        }
      }
      return log;
    }

    // 1–2) maç haberleri
    for (const job of await matchJobs(done, log)) {
      if (writes >= maxWrites || Date.now() > deadline - 15000) break;
      if (!langs.includes(job.lang)) continue;
      try {
        if (await writeMatch(job, deadline, log)) writes++;
      } catch (e) {
        log.errors.push(`maç ${job.id}: ${e.message.slice(0, 140)}`);
        if (/zaman doldu|tüm modeller/.test(e.message)) return log;
      }
    }

    // 3) genel haberler: bugün (TR saati) yazılan genel haber sayısı gün içindeki paya göre
    if (general && writes < maxWrites && Date.now() < deadline - 20000) {
      const midnight = Date.now() - trMinutes() * 60000;
      // yalnızca genel haberler sayılır: maç haberleri ve küçük branş doldurmaları günlük paydan yemez (gün ortasında haber akışı durmasın)
      const today = rows.filter((r) => Date.parse(r.created_at) >= midnight && !/#(final|ev-|preview)/.test(r.source_url) && !SMALL.includes(r.lg)).length;
      const allowed = generalPer ?? Math.max(0, Math.ceil(GENERAL_PER_DAY * (trMinutes() + 30) / 1440) - today);
      log.general = { today, allowed };
      // küçük branşlar: her dilde günde en fazla 5
      const midnight2 = Date.now() - trMinutes() * 60000;
      const smallToday = {};
      rows.filter((r) => Date.parse(r.created_at) >= midnight2 && SMALL.includes(r.lg)).forEach((r) => { const k = `${r.lang}:${r.lg}`; smallToday[k] = (smallToday[k] || 0) + 1; });
      // küçük branşlar saatlik turda yazılmaz; günde bir kere 08:00'de ayrı iş yazar (robot/small.mjs)
      const smallOk = (it) => !SMALL.includes(it.lg);
      const all = await collect(langs, log);
      if (allowed > 0) {
        // Türkçe manşet 4 büyük takımın (GS, FB, BJK, TS) haberleriyle dolsun: son 30 saatte bu haberler 20'den azsa Türkçe kuyrukta önce onlar yazılır, takımlar sırayla (kaynaklarda bol, robot az yazıyordu)
        const b4Recent = rows.filter((r) => r.lang === 'tr' && BIG4.test(r.title || '') && Date.now() - Date.parse(r.created_at) < 30 * 3600000).length;
        const isB4 = (it) => it.lang === 'tr' && !it.fromEn && BIG4.test(it.title) && !VARIANT.test(it.title);
        const teamNo = (t) => (/Galatasaray/i.test(t) ? 0 : /Fenerbah[cç]e/i.test(t) ? 1 : /Be[sş]ikta[sş]/i.test(t) ? 2 : 3);
        const queues = langs.map((l) => {
          // tüm kota manşete: yalnızca manşete girebilecek lig / branş haberleri yazılır (alt manşet manşetten düşenlerle dolar, ayrı haber yazılmaz)
          const heroable = (it) => (it.lg ? HERO_LG.includes(it.lg) || it.lg === 'basketball' : HERO_TITLE.test(it.title) || BIG_CLUBS.test(it.title));
          const q = candidates(all, l, rows).filter(awake).filter(heroable);
          if (l !== 'tr' || b4Recent >= 20) return q;
          const per = [[], [], [], []];
          q.filter(isB4).forEach((x) => per[teamNo(x.title)].push(x));
          const mixed = [];
          while (per.some((a) => a.length)) for (const a of per) if (a.length) mixed.push(a.shift());
          return [...mixed, ...q.filter((x) => !isB4(x))];
        });
        // maç haberleri turun hakkını bitirse bile her turda en az 6 genel haber yazılır (4 büyük takımın haberleri manşeti doldursun)
        let left = Math.min(allowed, Math.max(maxWrites - writes, 6) + (generalPer ? 99 : 0));
        // diller sırayla: en, tr, en, tr ...
        for (let i = 0; left > 0 && queues.some((q) => q.length); i++) {
          // Türkçe ağırlıklı: 5 haberin 3'ü Türkçe, 2'si İngilizce (Türkiye manşeti 4 büyük takımın haberleriyle dolsun)
          const q = queues[langs.length === 2 && langs.includes('tr') ? langs.indexOf(i % 5 < 3 ? 'tr' : langs.find((l) => l !== 'tr')) : i % queues.length];
          const it = q.shift();
          if (!it || !smallOk(it)) continue;
          if (Date.now() > deadline - 20000) break;
          try {
            if (await writeGeneral(it, deadline, log)) {
              left--;
              if (SMALL.includes(it.lg)) smallToday[`${it.lang}:${it.lg}`] = (smallToday[`${it.lang}:${it.lg}`] || 0) + 1;
            }
          } catch (e) {
            log.errors.push(`${it.source}: ${e.message.slice(0, 140)}`);
            if (/zaman doldu|tüm modeller/.test(e.message)) break;
          }
        }
      }
      // küçük branş tamamlama: bugün 5'i dolmamış bir branştan turda en fazla bir haber (gün boyunca her branş 5'e ulaşır)
      if (false) {
        const need = [];
        for (const lang of langs) for (const lg of SMALL) if ((smallToday[`${lang}:${lg}`] || 0) < 5) need.push([lang, lg]);
        for (const [lang, lg] of need.sort(() => Math.random() - 0.5)) {
          const it = candidates(all, lang, rows).find((x) => x.lg === lg && awake(x));
          if (!it) continue;
          try {
            if (await writeGeneral(it, deadline, log)) break;
          } catch (e) {
            log.errors.push(`${it.source}: ${e.message.slice(0, 140)}`);
            break;
          }
        }
      }
    }
  } catch (e) {
    log.errors.push(`HATA: ${e.message}`);
  }
  log.ai = { calls: usage.calls, tokens: usage.tokens, byModel: usage.byModel, errors: usage.errors.slice(0, 4).map((x) => x.slice(0, 160)) };
  return log;
}

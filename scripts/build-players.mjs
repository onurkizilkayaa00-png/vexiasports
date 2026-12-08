// Haftalık oyuncu verisi: piyasa değeri (Transfermarkt açık veri seti, transfermarkt-datasets) + fotoğraf (Wikipedia/Commons).
// ESPN oyuncu numarasıyla eşleştirip app/_data/players.json dosyasına yazar. GitHub Actions'ta çalışır (players.yml).
import { gunzipSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const R2 = 'https://pub-e682421888d945d684bcae8890b0ec20.r2.dev/data';
const ESPN = 'https://site.api.espn.com/apis/site/v2/sports/soccer';
const LEAGUES = { 'eng.1': 'GB1', 'esp.1': 'ES1', 'ita.1': 'IT1', 'ger.1': 'L1', 'fra.1': 'FR1', 'tur.1': 'TR1', 'por.1': 'PO1', 'ned.1': 'NL1' };
const WUA = 'VexiaSportsBot/1.0 (https://thevexia.com; contact@thevexia.com)';

const norm = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/ø/g, 'o').replace(/ß/g, 'ss').toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
const CLUB_STOP = new Set(['fc', 'cf', 'sc', 'ac', 'as', 'ssc', 'sv', 'vfl', 'vfb', 'tsg', 'fk', 'sk', 'afc', 'rc', 'ud', 'cd', 'rcd', 'sd', 'de', 'la', 'club', 'football', 'futbol', 'calcio', 'spa', 's', 'p', 'a', 'and', 'the', 'kulubu', 'spor', 'sporting', 'clube', 'sad', 'e', 'futebol', 'ca', 'ss', 'us', 'olympique', 'stade', 'real', 'athletic', 'united', 'city']);
const clubTokens = (s) => new Set(norm(s).split(' ').filter((t) => t.length > 2 && !CLUB_STOP.has(t)));
const sameClub = (a, b) => { const A = clubTokens(a), B = clubTokens(b); for (const t of A) if (B.has(t)) return true; return false; };

function parseCSV(txt) {
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (c === '"') { if (txt[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (c !== '\r') cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  const [h, ...rest] = rows;
  return rest.map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]])));
}
const getJson = async (u, h = {}) => { for (let t = 0; t < 3; t++) { try { const r = await fetch(u, { headers: h }); if (r.ok) return await r.json(); if (r.status === 429) await new Promise((s) => setTimeout(s, 3000)); } catch {} } return null; };
async function pool(items, n, fn) { const out = []; let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k); } })); return out; }

/* 1) Transfermarkt veri seti */
const csv = async (f) => parseCSV(gunzipSync(Buffer.from(await (await fetch(`${R2}/${f}.csv.gz`)).arrayBuffer())).toString());
const tmAll = await csv('players');
const maxSeason = Math.max(...tmAll.map((p) => +p.last_season || 0));
const comps = new Set(Object.values(LEAGUES));
const tm = tmAll.filter((p) => comps.has(p.current_club_domestic_competition_id) && +p.last_season >= maxSeason - 1);
console.log('TM players', tm.length, 'season', maxSeason);
const byName = new Map();
for (const p of tm) { const k = norm(p.name); if (!byName.has(k)) byName.set(k, []); byName.get(k).push(p); }
// doğum tarihine göre (transfer olmuş / adı farklı yazılan oyuncular için): son 3 sezonda oynamış tüm oyuncular
const byDob = new Map();
for (const p of tmAll) {
  if (+p.last_season < maxSeason - 2 || !p.date_of_birth) continue;
  const k = p.date_of_birth.slice(0, 10);
  if (!byDob.has(k)) byDob.set(k, []);
  byDob.get(k).push(p);
}
const toks = (s) => new Set(norm(s).split(' ').filter((t) => t.length > 2));
const shareTok = (a, b) => { const B = toks(b); for (const t of toks(a)) if (B.has(t)) return true; return false; };
const byLast = new Map();
for (const p of tm) { const k = norm(p.last_name || p.name.split(' ').pop()); if (!byLast.has(k)) byLast.set(k, []); byLast.get(k).push(p); }

/* 2) ESPN kadroları */
const teams = [];
for (const [code] of Object.entries(LEAGUES)) {
  const d = await getJson(`${ESPN}/${code}/teams`);
  for (const { team: t } of d?.sports?.[0]?.leagues?.[0]?.teams || []) teams.push({ code, id: String(t.id), name: t.displayName });
}
console.log('ESPN teams', teams.length);
const players = [];
await pool(teams, 6, async (t) => {
  const r = await getJson(`${ESPN}/${t.code}/teams/${t.id}/roster`);
  for (const a of r?.athletes || []) players.push({ id: String(a.id), name: a.displayName || a.fullName, full: a.fullName, first: a.firstName, last: a.lastName, dob: (a.dateOfBirth || '').slice(0, 10), team: t });
});
console.log('ESPN players', players.length);

/* 3) eşleştirme */
const P = {}, T = {};
let matched = 0;
for (const p of players) {
  let c = byName.get(norm(p.name)) || [];
  if (c.length !== 1) c = c.filter((x) => sameClub(x.current_club_name, p.team.name));
  if (!c.length) {
    const ln = byLast.get(norm(p.last || p.name.split(' ').pop())) || [];
    c = ln.filter((x) => sameClub(x.current_club_name, p.team.name) && norm(x.first_name || x.name)[0] === norm(p.first || p.name)[0]);
  }
  // doğum tarihi + ad eşleşmesi: tek aday kalırsa kesin kabul edilir (önceki eşleşmeden de önce gelir)
  if (p.dob) {
    let d = (byDob.get(p.dob) || []).filter((x) => shareTok(x.name, `${p.name} ${p.full || ''}`));
    if (d.length > 1) d = d.filter((x) => sameClub(x.current_club_name, p.team.name));
    if (d.length === 1) c = d;
  }
  const m = c.length === 1 ? c[0] : null;
  const v = m ? +m.market_value_in_eur || 0 : 0;
  const img = m && m.image_url && !/default/.test(m.image_url) ? m.image_url : '';
  if (m) matched++;
  // [değer, foto, milli maç, milli gol, ayak, sözleşme sonu, en yüksek değer, doğum yeri, mevki]
  P[p.id] = m
    ? [v, img, +m.international_caps || 0, +m.international_goals || 0, m.foot || '', (m.contract_expiration_date || '').slice(0, 10), +m.highest_market_value_in_eur || 0, (m.city_of_birth || '').trim(), m.sub_position || '']
    : [0, ''];
  if (v) T[p.team.id] = (T[p.team.id] || 0) + v;
}
console.log('matched', matched, '/', players.length);

/* 4) Wikipedia fotoğrafları (özgür lisanslı); yoksa veri setindeki fotoğraf kalır */
const isFootballer = (pg) => /football|soccer/i.test(pg.description || '') || /footballer/i.test(pg.title);
async function wiki(titles) {
  const out = new Map();
  for (let i = 0; i < titles.length; i += 50) {
    const chunk = titles.slice(i, i + 50);
    const d = await getJson(`https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages|description&pithumbsize=400&redirects=1&titles=${encodeURIComponent(chunk.join('|'))}`, { 'user-agent': WUA });
    const back = new Map();
    for (const r of [...(d?.query?.normalized || []), ...(d?.query?.redirects || [])]) back.set(r.to, back.get(r.from) || r.from);
    for (const pg of Object.values(d?.query?.pages || {})) {
      if (!pg.thumbnail?.source || !isFootballer(pg)) continue;
      let t = pg.title; while (back.has(t) && !chunk.includes(t)) t = back.get(t);
      out.set(t, pg.thumbnail.source);
    }
    await new Promise((s) => setTimeout(s, 250));
  }
  return out;
}
const names = [...new Set(players.map((p) => p.name))];
const w1 = await wiki(names);
const miss = names.filter((n) => !w1.has(n));
const w2 = await wiki(miss.map((n) => `${n} (footballer)`));
// 3. deneme: Wikipedia araması (ad + kulüp), ilk sonuç futbolcuysa
const w3 = new Map();
const miss2 = players.filter((p) => !w1.has(p.name) && !w2.has(`${p.name} (footballer)`));
await pool(miss2, 4, async (p) => {
  const d = await getJson(`https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=1&gsrsearch=${encodeURIComponent(`${p.name} footballer ${p.team.name}`)}&prop=pageimages|description&pithumbsize=400`, { 'user-agent': WUA });
  const pg = Object.values(d?.query?.pages || {})[0];
  const last = norm(p.last || p.name.split(' ').pop());
  if (pg?.thumbnail?.source && isFootballer(pg) && norm(pg.title).includes(last)) w3.set(p.id, pg.thumbnail.source);
});
let photos = 0;
for (const p of players) {
  // Öncelik: veri setindeki kulüp portresi (oyuncu güncel takımının formasıyla); yoksa Wikipedia
  const u = w1.get(p.name) || w2.get(`${p.name} (footballer)`) || w3.get(p.id);
  if (u && !P[p.id][1]) { P[p.id][1] = u.replace(/\?utm_[^#]*$/, ''); }
  if (P[p.id][1]) photos++;
}
console.log('photos', photos, '/', players.length, 'wiki', w1.size + w2.size + w3.size);

writeFileSync('app/_data/players.json', JSON.stringify({ updated: new Date().toISOString().slice(0, 10), source: 'transfermarkt-datasets + Wikipedia', p: P, t: T }));

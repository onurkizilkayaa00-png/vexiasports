'use client';
// Branş sayfalarındaki maç kutusu: ana sayfadaki "Today's Matches" ile birebir aynı ölçüler (aynı sınıflar ve CSS).
/* eslint-disable @next/next/no-img-element */
import { useLang } from '@/app/_components/Lang';
import { useEffect, useRef, useState } from 'react';
import type { ScoreItem } from '@/app/_lib/sports';

const hm = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
const TV = <svg viewBox="0 0 24 24"><rect x="2.5" y="6.5" width="19" height="13" rx="2.5" /><path d="M8 2.5l4 4 4-4" /></svg>;

export default function MatchBox({ games: allGames, calendar = false, prefer }: { games: ScoreItem[]; calendar?: boolean; prefer?: string }) {
  const { t, lang } = useLang();
  // yalnızca BUGÜN oynanacak ve henüz başlamamış maçlar (başlayan / biten maçlar canlı skor bandında ve canlı skorlar sayfasında).
  // "Bugün" ziyaretçinin saat dilimine göre; sunucuda (ilk çizim) Türkiye saati.
  const [tz, setTz] = useState('Europe/Istanbul');
  useEffect(() => { try { setTz(Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Istanbul'); } catch { /* */ } }, []);
  const dayOf = (iso: string | number) => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
  const todayStr = dayOf(Date.now());
  // takvim kipi (ana sayfa): seçilen ligin bugünkü maçları (biten/canlı dahil) + önümüzdeki günlerin maçları
  const dayLabel = (iso: string) => new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-GB', { timeZone: tz, day: 'numeric', month: 'short', weekday: 'short' }).format(new Date(iso));
  // başlama saati geçen maç takvimden kalkar (veri 2 saatte bir yenilendiği için kayıtlı duruma güvenilmez; ziyaretçinin saatine bakılır)
  const [now, setNow] = useState(0);
  useEffect(() => { setNow(Date.now()); const id = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(id); }, []);
  const notStarted = (g: ScoreItem) => !now || Date.parse(g.date) > now;
  const games = calendar
    ? allGames.filter((g) => dayOf(g.date) >= todayStr && notStarted(g) && !/TBD|Belirsiz|postponed/i.test(g.detail || ''))
    : allGames.filter((g) => g.state === 'pre' && notStarted(g) && dayOf(g.date) === todayStr && !/TBD|Belirsiz|postponed/i.test(g.detail || ''));
  // Şampiyonlar Ligi maçı varsa her zaman ilk sırada ve seçili gelir
  const all = [...new Set(games.map((g) => g.lg))];
  // Avrupa kupaları (Şampiyonlar Ligi, Avrupa Ligi, Konferans Ligi) varsa her zaman önde; ilki seçili gelir
  const rank = (x: string) => (/champions league|şampiyonlar ligi|^ucl$/i.test(x) ? 0 : /europa league|avrupa ligi/i.test(x) ? 1 : /conference|konferans/i.test(x) ? 2 : 3);
  const lgs = [...all].sort((a, b) => (calendar && prefer ? Number(b === prefer) - Number(a === prefer) : 0) || rank(a) - rank(b));
  const [lg, setLg] = useState(lgs[0]);
  const [ready, setReady] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: false, r: false });
  const cur = lgs.includes(lg) ? lg : lgs[0];
  const list = games.filter((g) => g.lg === cur).slice(0, calendar ? 16 : 999);
  const sync = () => {
    const t = trackRef.current;
    if (t) setEdge({ l: t.scrollLeft > 4, r: t.scrollLeft + t.clientWidth < t.scrollWidth - 4 });
  };
  useEffect(() => { setReady(true); }, []);
  useEffect(() => { if (trackRef.current) trackRef.current.scrollLeft = 0; sync(); }, [lg]);
  if (!games.length) return null;
  const slide = (d: number) => trackRef.current?.scrollBy({ left: d * trackRef.current.clientWidth, behavior: 'smooth' });
  return (
    <div className="sp vx-mb">
      <style>{CSS}</style>
      <section className="sp-tmwrap">
        <div className="sp-tmbox">
          <div className="sp-tmh">
            <div className="sp-tmt">
              <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4M9 14.5h2V18" /></svg>
              {calendar ? t('Match Calendar') : t("Today’s Matches")}
            </div>
            <div className="sp-pills">
              {lgs.map((x) => <button key={x} className={x === cur ? 'on' : ''} onClick={() => setLg(x)}>{x}</button>)}
            </div>
          </div>
          <div className="sp-tmrow">
            <div className="sp-tmpad">
              <button className="sp-tmarr" style={{ visibility: edge.l ? 'visible' : 'hidden' }} onClick={() => slide(-1)} aria-label="Previous matches"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg></button>
            </div>
            <div className="sp-tmtrack" ref={trackRef} onScroll={sync}>
              {list.map((g) => g.teams ? (
                <div key={g.id} className="sp-tmcard">
                  <div className="side">{g.teams[0].logo ? <img className="sp-logo" src={g.teams[0].logo} alt="" width={34} height={34} /> : <span className="nl" />}<span>{g.teams[0].name}</span></div>
                  <div className="time">
                    <span className="tv" title={g.tv || t('TBA')}>{TV}<span>{g.tv || t('TBA')}</span></span>
                    <b className={g.state === 'in' ? 'lv' : ''}>{g.state === 'pre' ? (ready ? hm(g.date) : '') : `${g.teams[0].score ?? ''} - ${g.teams[1].score ?? ''}`}</b>
                    {g.state !== 'pre' && <small className={g.state === 'in' ? 'lv' : ''}>{g.state === 'in' ? g.detail : t('FT')}</small>}
                    {calendar && dayOf(g.date) !== todayStr && <small>{dayLabel(g.date)}</small>}
                  </div>
                  <div className="side">{g.teams[1].logo ? <img className="sp-logo" src={g.teams[1].logo} alt="" width={34} height={34} /> : <span className="nl" />}<span>{g.teams[1].name}</span></div>
                </div>
              ) : (
                <div key={g.id} className="sp-tmcard ev">
                  <div className="time"><b>{g.name}</b><small>{g.detail}</small>{g.tv && <span className="tv">{TV}<span>{g.tv}</span></span>}</div>
                </div>
              ))}
            </div>
            <div className="sp-tmpad">
              <button className="sp-tmarr" style={{ visibility: edge.r ? 'visible' : 'hidden' }} onClick={() => slide(1)} aria-label="Next matches"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg></button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

const CSS = String.raw`
.sp.vx-mb{min-height:0!important;background:none!important;padding:0!important}
.vx-mb{--line:#e8eaee;--red:#e5182a;--muted:#6b7280;--bg:#f6f7f9;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#0b0d12}
.vx-mb button{border:0;cursor:pointer;font:inherit}
.vx-mb img.sp-logo{width:34px;height:34px;object-fit:contain}
.vx-mb .nl{width:34px;height:34px}
/* ---------- today's matches ---------- */
.sp-tmwrap{margin-top:22px}
.sp-tmbox{background:#fff;border:1px solid var(--line);border-radius:18px;box-shadow:0 8px 28px #0000000f}
.sp-tmh{position:relative;display:flex;align-items:center;gap:18px;padding:12px 20px 2px}
.sp-tmt{display:flex;align-items:center;gap:10px;flex:none;font-size:15px;font-weight:800;text-transform:uppercase;letter-spacing:.01em;white-space:nowrap}
.sp-tmt svg{width:24px;height:24px;stroke:var(--red);fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.sp-pills{flex:1;min-width:0;display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:2px 0}
.sp-pills::-webkit-scrollbar{display:none}
.sp .sp-pills button,.sp .sp-tmh>button{flex:none;display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border-radius:999px;background:#f3f4f6;font-size:12.5px;font-weight:600;color:#111;white-space:nowrap;transition:.2s}
.sp .sp-pills button:hover,.sp .sp-tmh>button:hover{background:#e5e7eb}
.sp .sp-pills button.on,.sp .sp-tmh>button.on{background:#0b0d12;color:#fff}
.sp .sp-tmh>button.sp-parr{padding:0;width:28px;height:28px;border-radius:50%;justify-content:center;gap:0}
.sp-pills svg,.sp-tmh>button svg{width:12px;height:12px;stroke:currentColor;fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.sp-tmmenu{position:absolute;z-index:30;right:20px;top:calc(100% - 2px);min-width:230px;background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:0 14px 32px #0002;padding:6px;display:flex;flex-direction:column}
.sp .sp-tmmenu button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:9px 10px;font-size:12.5px;font-weight:600;border-radius:8px}
.sp .sp-tmmenu button:hover{background:var(--bg)}
.sp .sp-tmmenu button.on{background:#0b0d12;color:#fff}
.sp-tmrow{display:flex;align-items:center;padding:2px 0 10px}
.sp-tmpad{flex:none;width:52px;display:grid;place-items:center}
.sp .sp-tmarr{width:34px;height:34px;border-radius:50%;background:#f1f2f4;display:grid;place-items:center;transition:.2s}
.sp .sp-tmarr:hover{background:#e5e7eb}
.sp-tmarr svg{width:16px;height:16px;stroke:#111;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.sp-tmtrack{flex:1;min-width:0;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.sp-tmtrack::-webkit-scrollbar{display:none}
.sp-tmcard{flex:0 0 33.3333%;scroll-snap-align:start;display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:12px;padding:8px 20px;border-left:1px solid var(--line);transition:.2s}
.sp-tmcard:first-child{border-left:0}
.sp-tmcard:hover{background:#fafbfc}
.sp-tmcard .side{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;font-size:12px;font-weight:600;line-height:1.2;min-width:0}
.sp-tmcard .time{display:flex;flex-direction:column;align-items:center;gap:2px}
.sp-tmcard .time small{font-size:10px;color:var(--muted);font-weight:600;max-width:96px;text-align:center;line-height:1.2}
.sp-tmcard .time .tv{display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:600;color:#6b7280;max-width:112px;line-height:1.2}
.sp-tmcard .time .tv svg{width:14px;height:14px;flex:none;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.sp-tmcard .time .tv span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sp-tmcard .time b{font-size:15px;font-weight:700}
.sp .sp-tmcard a.side:hover span{text-decoration:underline}
@media(max-width:1100px){
.sp .sp-tmcard{flex-basis:50%}
}
@media(max-width:768px){
.sp .sp-tmwrap{margin-top:16px}
.sp .sp-tmh{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:6px 8px;padding:10px 12px 0}
.sp .sp-tmt{font-size:13px;grid-column:1/-1;gap:8px}
.sp .sp-tmt svg{width:18px;height:18px}
.sp .sp-tmh>button{padding:6px 12px;font-size:11.5px}
.sp .sp-pills button{padding:6px 12px;font-size:11.5px}
.sp .sp-tmmenu{left:14px;right:14px;min-width:0}
.sp .sp-tmpad{display:none}
.sp .sp-tmrow{padding:2px 0 8px}
.sp .sp-tmcard{flex-basis:46%;padding:8px 6px;gap:6px 4px;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-areas:"t t" "a b";align-items:start}
.sp .sp-tmcard .time{grid-area:t;flex-direction:column;justify-content:center;gap:2px}
.sp .sp-tmcard .time b{font-size:13px}
.sp .sp-tmcard .time .tv{font-size:9.5px;max-width:100%}
.sp .sp-tmcard .side:first-child{grid-area:a}
.sp .sp-tmcard .side:last-child{grid-area:b}
.sp .sp-tmcard .side{gap:4px;font-size:10.5px}
.sp .sp-tmcard .side img.sp-logo,.sp .sp-tmcard .side .sp-badge{width:28px!important;height:28px!important}
.sp .sp-tmcard .side span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}
}
@media(max-width:768px){
/* today's matches: scroll arrows */
  .sp .sp-tmh>button.sp-parr{padding:0;width:28px;height:28px;border-radius:50%;justify-content:center;gap:0}
.sp .sp-tmrow{position:relative}
.sp .sp-tmpad:first-child{display:block;position:absolute;left:6px;top:50%;transform:translateY(-50%);width:auto;z-index:4}
.sp .sp-tmpad:first-child .sp-tmarr{width:28px;height:28px;background:#fff;box-shadow:0 2px 10px #0003}
.sp .sp-tmpad:last-child{display:block;position:absolute;right:6px;top:50%;transform:translateY(-50%);width:auto;z-index:4}
.sp .sp-tmpad:last-child .sp-tmarr{width:28px;height:28px;background:#fff;box-shadow:0 2px 10px #0003}
}
@media(max-width:768px){
.sp .sp-tmh{position:relative!important}
.sp .sp-tmh>.sp-pills{grid-column:1/-1!important}
.sp .sp-tmh>button.sp-parr{position:absolute!important;bottom:3px!important;z-index:3!important;background:#fff!important;box-shadow:0 2px 8px #0002!important}
.sp .sp-tmh>button.sp-parr:first-of-type{left:12px!important}
.sp .sp-tmh>button.sp-parr:last-of-type{right:12px!important}
.sp .sp-tmh>button.sp-parr[style*="hidden"]{display:none!important}
}
@media(max-width:768px){
/* Today's Matches: ikonlu başlık Champions League pill'i ile aynı boyutta, kartlar tek satır, küçük */
  .sp .sp-tmwrap{margin-top:10px}
.sp .sp-tmt{display:flex;align-items:center;flex:none;gap:4px;margin-right:8px;padding:4px 0;font-size:10px;line-height:normal}
.sp .sp-tmt svg{width:14px;height:14px}
.sp .sp-tmh{display:flex;padding:9px 12px 6px;gap:0}
.sp .sp-pills{padding:0;gap:6px}
.sp .sp-pills button{padding:4px 9px;font-size:10px}
.sp .sp-tmh>button.sp-parr{width:24px!important;height:24px!important;bottom:8px!important}
/* sol ok: başlığın değil, kategori pill'lerinin (Champions League) başladığı yerde, pill'lerin üstünde dursun */
  .sp .sp-tmh>button.sp-parr:first-of-type{position:relative!important;left:auto!important;bottom:auto!important;align-self:center;margin-right:-24px}
.sp .sp-tmrow{padding:4px 26px 6px 0}
.sp .sp-tmcard{flex-basis:50%;padding:4px 3px;gap:2px;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);grid-template-areas:none;align-items:center}
.sp .sp-tmcard .time,.sp .sp-tmcard .side:first-child,.sp .sp-tmcard .side:last-child{grid-area:auto}
.sp .sp-tmcard .time{gap:0}
.sp .sp-tmcard .time b{font-size:12.5px}
.sp .sp-tmcard .time .tv{font-size:8.5px;max-width:52px;gap:2px}
.sp .sp-tmcard .time .tv svg{width:11px;height:11px}
.sp .sp-tmcard .side{gap:2px;font-size:9px}
.sp .sp-tmcard .side img.sp-logo,.sp .sp-tmcard .side .sp-badge{width:22px!important;height:22px!important}
.sp .sp-tmpad:first-child{left:2px}
.sp .sp-tmpad:last-child{right:2px}
.sp .sp-tmpad:first-child .sp-tmarr,.sp .sp-tmpad:last-child .sp-tmarr{width:22px;height:22px}
.sp .sp-tmarr svg{width:12px;height:12px}
.sp .sp-tmcard .side span{-webkit-line-clamp:1}
}
.sp.dk .sp-st,.sp.dk .sp-menu,.sp.dk .sp-match,.sp.dk .sp-tmbox,.sp.dk .sp-tmmenu,.sp.dk .sp-blk,.sp.dk .sp-lg{background:#12151b}
.sp.dk .sp-narr,.sp.dk .sp-tmarr,.sp.dk .sp-pills button,.sp.dk .sp-tmh>button{background:#1c2029;color:#f3f4f6}
.sp.dk .sp-narr:hover,.sp.dk .sp-tmarr:hover,.sp.dk .sp-pills button:hover,.sp.dk .sp-tmh>button:hover{background:#262c38}
.sp.dk .sp-pills button.on,.sp.dk .sp-tmh>button.on,.sp.dk .sp-cats button.on,.sp.dk .sp-tmmenu button.on{background:#fff;color:#0b0d12;border-color:#fff}
.sp.dk .sp-narr svg,.sp.dk .sp-tools svg,.sp.dk .sp-tmarr svg,.sp.dk .sp-dd svg{stroke:#fff}
.sp.dk .sp-menu button:hover,.sp.dk .sp-tmmenu button:hover{background:#1c2029}
.sp.dk .sp-tmcard:hover{background:#171b22}
.sp.dk .sp-st,.sp.dk .sp-tmbox{box-shadow:none}
@media (max-width:768px){
.sp.dk .sp-narr,.sp.dk .sp-tmpad .sp-tmarr,.sp.dk .sp-tmh>button.sp-parr{background:#1c2029!important;color:#fff}
}
.vx-mb .sp-tmtrack>:first-child{margin-left:auto}.vx-mb .sp-tmtrack>:last-child{margin-right:auto}
.vx-mb .lv{color:var(--red)!important}
.vx-mb .sp-tmcard.ev{grid-template-columns:1fr}
.vx-mb .sp-tmcard.ev .time b{font-size:13px;text-align:center;line-height:1.3}
.dk .vx-mb{color:#e5e7eb}
.dk .vx-mb .sp-tmbox{background:#14161b;border-color:#262a33}
.dk .vx-mb .sp-pills button,.dk .vx-mb .sp-tmarr{background:#1f232b;color:#e5e7eb}
.dk .vx-mb .sp-tmarr svg{stroke:#e5e7eb}
.dk .vx-mb .sp-pills button.on{background:#fff;color:#0b0d12}
.dk .vx-mb .sp-tmcard{border-color:#262a33}
.dk .vx-mb .sp-tmcard:hover{background:#1a1d24}

/* seçili lig büyük, diğerleri küçük */
@media(min-width:901px){
  .sp .sp-pills{align-items:center}
  .sp .sp-pills button:not(.on){padding:6px 12px;font-size:11.5px}
}
`;

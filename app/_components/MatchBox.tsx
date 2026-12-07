'use client';
// Branş sayfalarındaki maç kutusu: ana sayfadaki "Today's Matches" ile aynı görünüm.
// Üstte lig seçimi, altında kaydırılabilen maç kartları (takım logoları, yayın kanalı, saat ya da skor).
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import type { ScoreItem } from '@/app/_lib/sports';

const hm = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

export default function MatchBox({ games }: { games: ScoreItem[] }) {
  const lgs = [...new Set(games.map((g) => g.lg))];
  const [lg, setLg] = useState(lgs[0]);
  const [ready, setReady] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: false, r: false });
  const list = games.filter((g) => g.lg === lg);
  const sync = () => {
    const t = trackRef.current;
    if (t) setEdge({ l: t.scrollLeft > 4, r: t.scrollLeft + t.clientWidth < t.scrollWidth - 4 });
  };
  useEffect(() => { setReady(true); }, []);
  useEffect(() => { if (trackRef.current) trackRef.current.scrollLeft = 0; sync(); }, [lg]);
  if (!games.length) return null;
  const slide = (d: number) => trackRef.current?.scrollBy({ left: d * trackRef.current.clientWidth * 0.8, behavior: 'smooth' });
  const live = list.some((g) => g.state === 'in');
  return (
    <section className="mbx">
      <style>{CSS}</style>
      <div className="box">
        <div className="hd">
          <div className="tt">
            <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4M9 14.5h2V18" /></svg>
            {live ? 'Live Now' : list.every((g) => g.state === 'post') ? 'Latest Results' : 'Matches'}
          </div>
          <div className="pl">{lgs.map((x) => <button key={x} className={x === lg ? 'on' : ''} onClick={() => setLg(x)}>{x}</button>)}</div>
        </div>
        <div className="row">
          <button className="ar" style={{ visibility: edge.l ? 'visible' : 'hidden' }} onClick={() => slide(-1)} aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg></button>
          <div className="tr" ref={trackRef} onScroll={sync}>
            {list.map((g) => (
              <div key={g.id} className={'cd' + (g.teams ? '' : ' ev')}>
                {g.teams ? (
                  <>
                    <div className="sd">{g.teams[0].logo ? <img src={g.teams[0].logo} alt="" /> : <span className="nl" />}<span>{g.teams[0].name}</span></div>
                    <div className="tm">
                      <span className="tv"><svg viewBox="0 0 24 24"><rect x="2.5" y="6.5" width="19" height="13" rx="2.5" /><path d="M8 2.5l4 4 4-4" /></svg><span>{g.tv || 'TBA'}</span></span>
                      <b className={g.state === 'in' ? 'lv' : ''}>{g.state === 'pre' ? (ready ? hm(g.date) : '') : `${g.teams[0].score ?? ''} - ${g.teams[1].score ?? ''}`}</b>
                      {g.state !== 'pre' && <small className={g.state === 'in' ? 'lv' : ''}>{g.state === 'in' ? g.detail : 'FT'}</small>}
                    </div>
                    <div className="sd">{g.teams[1].logo ? <img src={g.teams[1].logo} alt="" /> : <span className="nl" />}<span>{g.teams[1].name}</span></div>
                  </>
                ) : (
                  <div className="evb"><b>{g.name}</b><small>{g.detail}</small>{g.tv && <small className="tvt">{g.tv}</small>}</div>
                )}
              </div>
            ))}
          </div>
          <button className="ar" style={{ visibility: edge.r ? 'visible' : 'hidden' }} onClick={() => slide(1)} aria-label="Next"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg></button>
        </div>
      </div>
    </section>
  );
}

const CSS = `
.mbx{margin-top:22px}
.mbx .box{background:#fff;border:1px solid #e8eaee;border-radius:18px;box-shadow:0 8px 28px #0000000f}
.mbx .hd{display:flex;align-items:center;gap:18px;padding:12px 20px 2px}
.mbx .tt{display:flex;align-items:center;gap:10px;flex:none;font-size:15px;font-weight:800;text-transform:uppercase;white-space:nowrap}
.mbx .tt svg{width:24px;height:24px;stroke:#e5182a;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.mbx .pl{flex:1;min-width:0;display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;padding:2px 0}
.mbx .pl::-webkit-scrollbar{display:none}
.mbx .pl button{flex:none;border:0;cursor:pointer;padding:8px 16px;border-radius:999px;background:#f3f4f6;font:inherit;font-size:12.5px;font-weight:600;color:#111}
.mbx .pl button.on{background:#0b0d12;color:#fff}
.mbx .row{display:flex;align-items:center;gap:6px;padding:6px 10px 10px}
.mbx .ar{flex:none;width:32px;height:32px;border-radius:50%;border:0;background:#f3f4f6;cursor:pointer;display:grid;place-items:center}
.mbx .ar svg{width:14px;height:14px;stroke:#111;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.mbx .tr{flex:1;min-width:0;display:flex;overflow-x:auto;scrollbar-width:none;scroll-behavior:smooth}
.mbx .tr::-webkit-scrollbar{display:none}
.mbx .tr>:first-child{margin-left:auto}.mbx .tr>:last-child{margin-right:auto}
.mbx .cd{flex:none;width:300px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;padding:6px 12px;border-left:1px solid #e8eaee}
.mbx .cd:first-child{border-left:0}
.mbx .sd{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0;text-align:center}
.mbx .sd img,.mbx .sd .nl{width:34px;height:34px;object-fit:contain}
.mbx .sd span{font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.mbx .tm{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:84px}
.mbx .tv{display:flex;align-items:center;gap:4px;font-size:10px;color:#6b7280;max-width:110px}
.mbx .tv span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mbx .tv svg{width:12px;height:12px;stroke:currentColor;fill:none;stroke-width:2;flex:none}
.mbx .tm b{font-size:17px;font-weight:800}
.mbx .tm small{font-size:10px;font-weight:700;color:#6b7280;text-transform:uppercase}
.mbx .lv{color:#e5182a!important}
.mbx .cd.ev{grid-template-columns:1fr}
.mbx .evb{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}
.mbx .evb b{font-size:13px;font-weight:700;line-height:1.3}
.mbx .evb small{font-size:11px;color:#6b7280}
.dk .mbx .box{background:#14161b;border-color:#262a33}
.dk .mbx .pl button,.dk .mbx .ar{background:#1f232b;color:#e5e7eb}
.dk .mbx .ar svg{stroke:#e5e7eb}
.dk .mbx .pl button.on{background:#fff;color:#0b0d12}
.dk .mbx .cd{border-color:#262a33}
@media(max-width:640px){
  .mbx .hd{gap:10px;padding:10px 12px 0}
  .mbx .tt{font-size:12.5px;gap:6px}.mbx .tt svg{width:18px;height:18px}
  .mbx .pl button{padding:6px 12px;font-size:11.5px}
  .mbx .row{padding:4px 6px 8px;gap:4px}
  .mbx .ar{width:26px;height:26px}
  .mbx .cd{width:176px;padding:4px 6px;gap:4px;grid-template-columns:1fr auto 1fr}
  .mbx .sd img,.mbx .sd .nl{width:26px;height:26px}
  .mbx .sd span{font-size:10.5px}
  .mbx .tm{min-width:54px}.mbx .tm b{font-size:14px}.mbx .tv{font-size:9px;max-width:60px}
}
`;

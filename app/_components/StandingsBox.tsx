'use client';
// Puan durumu / sıralama kutusu: üstte lig seçimi (oklarla kaydırılır), altında (varsa) grup seçimi
// (ör. AFC / NFC, Pilotlar / Takımlar). Tablo kesilmeden tam gösterilir.
/* eslint-disable @next/next/no-img-element */
import { useLang } from '@/app/_components/Lang';
import { useEffect, useRef, useState } from 'react';
import type { Table } from '@/app/_lib/sports';

/* seçili ligin istatistik liderleri (veri yoksa kutu hiç görünmez) */
function LeaderBox({ t }: { t: Table }) {
  const [gi, setGi] = useState(0);
  const g = t.groups[Math.min(gi, t.groups.length - 1)];
  const { t: tt } = useLang();
  return (
    <div className="sbx" style={{ marginTop: 18 }}>
      <h3>{tt('Stats Leaders')} · {tt(t.title)}</h3>
      <div className="gb">{t.groups.map((x, i) => <button key={x.name + i} className={i === gi ? 'on' : ''} onClick={() => setGi(i)}>{tt(x.name)}</button>)}</div>
      <table>
        <thead><tr><th>#</th><th className="n">{tt('Player')}</th>{g.cols.map((c, i) => <th key={i}>{tt(c)}</th>)}</tr></thead>
        <tbody>
          {g.rows.map((r, i) => (
            <tr key={i}>
              <td className="p">{r.pos}</td>
              <td className="n"><span className="nw">{r.logo ? <img src={r.logo} alt="" loading="lazy" /> : <span className="nl" />}{r.href ? <a href={r.href}>{r.name}</a> : <span>{r.name}</span>}</span></td>
              {r.vals.map((v, j) => <td key={j} className="b">{v}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function StandingsBox({ tables, title = 'Standings', leaders = [], limit, links = {}, bare = false }: { tables: Table[]; title?: string; bare?: boolean; leaders?: Table[]; limit?: number; links?: Record<string, string> }) {
  const { t: T, lp } = useLang();
  const [ti, setTi] = useState(0);
  const [gi, setGi] = useState(0);
  const tbRef = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: false, r: false });
  const sync = () => {
    const n = tbRef.current;
    if (n) setEdge({ l: n.scrollLeft > 4, r: n.scrollLeft + n.clientWidth < n.scrollWidth - 4 });
  };
  useEffect(() => {
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);
  if (!tables.length) return null;
  const t = tables[Math.min(ti, tables.length - 1)];
  const g = t.groups[Math.min(gi, t.groups.length - 1)];
  const pick = (i: number) => {
    setTi(i);
    setGi(0);
    const b = tbRef.current?.children[i] as HTMLElement | undefined;
    b?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };
  const slide = (d: number) => {
    const n = Math.max(0, Math.min(tables.length - 1, ti + d));
    pick(n);
  };
  const lead = leaders.find((l) => l.key === t.key);
  return (
    <>
    <div className="sbx">
      <style>{CSS}</style>
      {!bare && <h3>{T(title)}</h3>}
      {tables.length > 1 && (
        <div className="tw0">
          <button className="ar" disabled={ti === 0 && !edge.l} onClick={() => slide(-1)} aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg></button>
          <div className="tb" ref={tbRef} onScroll={sync}>
            {tables.map((x, i) => <button key={x.key} className={i === ti ? 'on' : ''} onClick={() => pick(i)}>{T(x.title)}</button>)}
          </div>
          <button className="ar" disabled={ti === tables.length - 1 && !edge.r} onClick={() => slide(1)} aria-label="Next"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg></button>
        </div>
      )}
      {t.groups.length > 1 && (
        <div className="gb">{t.groups.map((x, i) => <button key={x.name + i} className={i === gi ? 'on' : ''} onClick={() => setGi(i)}>{T(x.name)}</button>)}</div>
      )}
      {t.groups.length === 1 && !bare && <div className="gn">{T(g.name)}</div>}
      <div className={'tsc' + (g.rows.length > 25 ? ' long' : '')}>
      <table>
        <thead><tr><th>#</th><th className="n">{T(t.title)}</th>{g.cols.map((c, i) => <th key={i}>{T(c)}</th>)}</tr></thead>
        <tbody>
          {(limit ? g.rows.slice(0, limit) : g.rows).map((r, i) => (
            <tr key={i}>
              <td className="p">{r.pos}</td>
              <td className="n">
                <span className="nw">
                  {r.logo ? <img src={r.logo} alt="" loading="lazy" /> : <span className="nl" />}
                  {r.href ? <a href={r.href}>{r.name}</a> : <span>{r.name}</span>}
                </span>
              </td>
              {r.vals.map((v, j) => <td key={j} className={j === r.vals.length - 1 ? 'b' : ''}>{v}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {limit && links[t.key] && <a className="full" href={lp(links[t.key])}>{T('View Full Table →')}</a>}
    </div>
    {lead && <LeaderBox key={lead.key} t={lead} />}
    </>
  );
}

const CSS = `
.sbx{border:1px solid #e8eaee;border-radius:16px;padding:16px 16px 10px;background:#fff}
.sbx h3{display:flex;align-items:center;gap:10px;font-family:var(--font-sport),Inter,sans-serif;font-size:20px;font-weight:700;margin:0 0 12px}
.sbx h3::before{content:"";width:8px;height:14px;background:#e5182a;transform:skewX(-20deg)}
.sbx button{border:0;cursor:pointer;font:inherit}
.sbx .tw0{display:flex;align-items:center;gap:6px;margin-bottom:10px}
.sbx .ar{flex:none;width:30px;height:30px;border-radius:50%;background:#f3f4f6;display:grid;place-items:center}
.sbx .ar:hover:not(:disabled){background:#0b0d12}
.sbx .ar:hover:not(:disabled) svg{stroke:#fff}
.sbx .ar:disabled{opacity:.35;cursor:default}
.sbx .ar svg{width:15px;height:15px;stroke:#111;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.sbx .tb{flex:1;min-width:0;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;scroll-behavior:smooth}
.sbx .tb::-webkit-scrollbar{display:none}
.sbx .tb button{flex:none;padding:7px 12px;border-radius:999px;background:#f3f4f6;font-size:12.5px;font-weight:700;color:#374151}
.sbx .tb button.on{background:#0b0d12;color:#fff}
.sbx .gb{display:flex;gap:4px;border-bottom:1px solid #e8eaee;margin-bottom:6px;overflow-x:auto;scrollbar-width:none}
.sbx .gb button{flex:none;background:none;padding:8px 10px;font-size:12px;font-weight:700;color:#6b7280;border-bottom:2px solid transparent;margin-bottom:-1px}
.sbx .gb button.on{color:#0b0d12;border-color:#e5182a}
.sbx .gn{font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:.05em;margin:2px 0 6px}
.sbx table{width:100%;border-collapse:collapse;font-size:13px;table-layout:auto}
.sbx th{font-size:10.5px;color:#6b7280;font-weight:700;text-transform:uppercase;padding:7px 4px;text-align:center;border-bottom:1px solid #e8eaee}
.sbx td{padding:8px 4px;text-align:center;border-bottom:1px solid #f1f2f4;white-space:nowrap}
.sbx .p{color:#6b7280;font-weight:700;width:24px}
/* takım adı kalan yeri alır ve gerekirse kısalır; sayılar hiç kesilmez */
.sbx th.n,.sbx td.n{text-align:left;width:100%;max-width:0}
.sbx td.n .nw{display:flex;align-items:center;gap:8px;font-weight:700;min-width:0}
.sbx td.n img,.sbx td.n .nl{width:20px;height:20px;object-fit:contain;flex:none}
.sbx td.n a,.sbx td.n .nw>span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sbx td.n a:hover{color:#e5182a}
.sbx td.b{font-weight:800}
.sbx tr:nth-child(-n+4) td.p{color:#0a8f3c}
.sbx .full{display:block;text-align:center;font-size:13px;font-weight:700;padding:12px 0 4px;color:inherit;text-decoration:none}
.sbx .full:hover{color:#e5182a}
@media(max-width:700px){
  /* telefonda ilk 6 sıra görünür, kalanı kutu içinde kaydırılır */
  .sbx .tsc{max-height:272px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}
  .sbx .tsc th{position:sticky;top:0;background:#fff;z-index:1}
  .dk .sbx .tsc th{background:#14161b}
}
@media(max-width:520px){.sbx td,.sbx th{padding-left:3px;padding-right:3px}.sbx table{font-size:12px}.sbx{padding:14px 10px 8px}.sbx td.n .nw{gap:6px}.sbx td.n img{width:18px;height:18px}}
.sbx .tsc.long{max-height:760px;overflow-y:auto;scrollbar-width:thin}
.sbx .tsc.long th{position:sticky;top:0;background:#fff;z-index:1}
.dk .sbx{background:#14161b;border-color:#262a33;color:#e5e7eb}
.dk .sbx .tb button,.dk .sbx .ar{background:#1f232b;color:#d1d5db}
.dk .sbx .ar svg{stroke:#e5e7eb}
.dk .sbx .tb button.on{background:#fff;color:#0b0d12}
.dk .sbx th,.dk .sbx .tsc.long th{background:#14161b;border-color:#262a33}
.dk .sbx td{border-color:#1f232b}
.dk .sbx .gb{border-color:#262a33}.dk .sbx .gb button.on{color:#fff}
`;

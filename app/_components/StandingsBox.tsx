'use client';
// Puan durumu / sıralama kutusu: üstte lig seçimi, altında (varsa) grup seçimi (ör. AFC / NFC, Pilotlar / Takımlar).
/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import type { Table } from '@/app/_lib/sports';

export default function StandingsBox({ tables, title = 'Standings' }: { tables: Table[]; title?: string }) {
  const [ti, setTi] = useState(0);
  const [gi, setGi] = useState(0);
  if (!tables.length) return null;
  const t = tables[Math.min(ti, tables.length - 1)];
  const g = t.groups[Math.min(gi, t.groups.length - 1)];
  return (
    <div className="sbx">
      <style>{CSS}</style>
      <h3>{title}</h3>
      {tables.length > 1 && (
        <div className="tb">{tables.map((x, i) => <button key={x.key} className={i === ti ? 'on' : ''} onClick={() => { setTi(i); setGi(0); }}>{x.title}</button>)}</div>
      )}
      {t.groups.length > 1 && (
        <div className="gb">{t.groups.map((x, i) => <button key={x.name + i} className={i === gi ? 'on' : ''} onClick={() => setGi(i)}>{x.name}</button>)}</div>
      )}
      {t.groups.length === 1 && <div className="gn">{g.name}</div>}
      <div className="tw">
        <table>
          <thead><tr><th>#</th><th className="n">{t.title}</th>{g.cols.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
          <tbody>
            {g.rows.map((r, i) => (
              <tr key={i}>
                <td className="p">{r.pos}</td>
                <td className="n">
                  {r.logo ? <img src={r.logo} alt="" loading="lazy" /> : <span className="nl" />}
                  {r.href ? <a href={r.href}>{r.name}</a> : <span>{r.name}</span>}
                </td>
                {r.vals.map((v, j) => <td key={j} className={j === r.vals.length - 1 ? 'b' : ''}>{v}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const CSS = `
.sbx{border:1px solid #e8eaee;border-radius:16px;padding:16px 16px 10px;background:#fff}
.sbx h3{display:flex;align-items:center;gap:10px;font-size:19px;font-weight:800;margin:0 0 12px}
.sbx h3::before{content:"";width:8px;height:14px;background:#e5182a;transform:skewX(-20deg)}
.sbx button{border:0;cursor:pointer;font:inherit}
.sbx .tb{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin-bottom:10px;padding-bottom:2px}
.sbx .tb::-webkit-scrollbar{display:none}
.sbx .tb button{flex:none;padding:7px 12px;border-radius:999px;background:#f3f4f6;font-size:12.5px;font-weight:700;color:#374151}
.sbx .tb button.on{background:#0b0d12;color:#fff}
.sbx .gb{display:flex;gap:4px;border-bottom:1px solid #e8eaee;margin-bottom:6px;overflow-x:auto;scrollbar-width:none}
.sbx .gb button{flex:none;background:none;padding:8px 10px;font-size:12px;font-weight:700;color:#6b7280;border-bottom:2px solid transparent;margin-bottom:-1px}
.sbx .gb button.on{color:#0b0d12;border-color:#e5182a}
.sbx .gn{font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:.05em;margin:2px 0 6px}
.sbx .tw{max-height:640px;overflow:auto}
.sbx table{width:100%;border-collapse:collapse;font-size:13px}
.sbx th{position:sticky;top:0;background:#fff;font-size:10.5px;color:#6b7280;font-weight:700;text-transform:uppercase;padding:7px 5px;text-align:center;border-bottom:1px solid #e8eaee}
.sbx td{padding:8px 5px;text-align:center;border-bottom:1px solid #f1f2f4;white-space:nowrap}
.sbx .p{color:#6b7280;font-weight:700;width:26px}
.sbx th.n,.sbx td.n{text-align:left;width:100%}
.sbx td.n{display:flex;align-items:center;gap:8px;font-weight:700;max-width:230px}
.sbx td.n img,.sbx td.n .nl{width:20px;height:20px;object-fit:contain;flex:none}
.sbx td.n a,.sbx td.n span{overflow:hidden;text-overflow:ellipsis}
.sbx td.n a:hover{color:#e5182a}
.sbx td.b{font-weight:800}
.sbx tr:nth-child(-n+4) td.p{color:#0a8f3c}
`;

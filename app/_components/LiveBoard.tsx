'use client';
// Canlı skorlar / sonuçlar listesi: iki sekme (Canlı, Sonuçlar), lig lig gruplar. Sayfa her dakika yenilenir.
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLang } from '@/app/_components/Lang';
import type { ScoreItem } from '@/app/_lib/sports';

export type LiveGroup = { label: string; branch: string; items: ScoreItem[] };

export default function LiveBoard({ groups, now }: { groups: LiveGroup[]; now: number }) {
  const { lang } = useLang();
  const T = lang === 'tr';
  const router = useRouter();
  const [tab, setTab] = useState<'live' | 'results'>('live');
  useEffect(() => {
    const id = setInterval(() => router.refresh(), 60000);
    return () => clearInterval(id);
  }, [router]);
  // sonuçlar: son 36 saatte biten maçlar
  const pick = (g: LiveGroup) => g.items.filter((m) => (tab === 'live' ? m.state === 'in' : m.state === 'post' && now - Date.parse(m.date) < 36 * 3600e3));
  const shown = groups.map((g) => ({ ...g, items: pick(g).sort((a, b) => (tab === 'live' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date))) })).filter((g) => g.items.length);
  const nLive = groups.reduce((n, g) => n + g.items.filter((m) => m.state === 'in').length, 0);
  const time = (d: string) => new Date(d).toLocaleString(T ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  return (
    <div className="vlb">
      <style>{CSS}</style>
      <h1>{T ? 'Canlı Skorlar' : 'Live Scores'}</h1>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'live'} className={tab === 'live' ? 'on' : ''} onClick={() => setTab('live')}>
          <i className="dot" />{T ? 'Canlı' : 'Live'}{nLive ? <em>{nLive}</em> : null}
        </button>
        <button role="tab" aria-selected={tab === 'results'} className={tab === 'results' ? 'on' : ''} onClick={() => setTab('results')}>
          {T ? 'Sonuçlar' : 'Results'}
        </button>
      </div>
      {shown.length === 0 && (
        <div className="empty">{tab === 'live' ? (T ? 'Şu anda oynanan maç yok. Biten maçlar için Sonuçlar sekmesine bakın.' : 'No matches are live right now. See the Results tab for finished games.') : (T ? 'Henüz sonuç yok.' : 'No results yet.')}</div>
      )}
      {shown.map((g) => (
        <section key={g.label} className="grp">
          <h2><span>{g.branch}</span>{g.label}</h2>
          <div className="rows">
            {g.items.map((m) => (
              <div key={m.id} className="row">
                <div className="st">{m.state === 'in' ? <b className="lv"><i className="dot" />{m.detail}</b> : <small>{T ? 'MS' : 'FT'} · {time(m.date)}</small>}</div>
                {m.teams ? (
                  <div className="mt">
                    <div className={'tm' + (m.state === 'post' && m.teams[0].win ? ' w' : '')}>{m.teams[0].logo && <img src={m.teams[0].logo} alt="" />}<span>{m.teams[0].name}</span><b>{m.teams[0].score}</b></div>
                    <div className={'tm' + (m.state === 'post' && m.teams[1].win ? ' w' : '')}>{m.teams[1].logo && <img src={m.teams[1].logo} alt="" />}<span>{m.teams[1].name}</span><b>{m.teams[1].score}</b></div>
                  </div>
                ) : (
                  <div className="mt one"><span>{m.name}</span><small>{m.detail}</small></div>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

const CSS = `
.vlb h1{font-family:var(--font-sport),Inter,sans-serif;font-size:34px;font-weight:700;margin:0 0 16px}
.vlb .tabs{display:flex;gap:8px;margin-bottom:22px}
.vlb .tabs button{display:inline-flex;align-items:center;gap:8px;padding:10px 18px;border-radius:999px;border:1px solid #e3e6eb;background:#fff;color:#111;font:700 14px Inter,system-ui,sans-serif;cursor:pointer}
.vlb .tabs button.on{background:#0b0c10;color:#fff;border-color:#0b0c10}
.vlb .tabs em{font-style:normal;font-size:12px;background:#e5182a;color:#fff;border-radius:999px;padding:1px 7px}
.vlb .dot{width:8px;height:8px;border-radius:50%;background:#e5182a;display:inline-block;animation:vlbp 1.2s infinite}
@keyframes vlbp{50%{opacity:.25}}
.vlb .empty{padding:40px 20px;text-align:center;color:#6b7280;background:#fff;border:1px solid #e8eaee;border-radius:16px}
.vlb .grp{margin-bottom:18px;background:#fff;border:1px solid #e8eaee;border-radius:16px;overflow:hidden}
.vlb h2{display:flex;align-items:center;gap:10px;margin:0;padding:12px 16px;font-size:15px;font-weight:800;border-bottom:1px solid #eef0f3}
.vlb h2 span{font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#e5182a}
.vlb .rows{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
.vlb .row{display:flex;align-items:center;gap:14px;padding:12px 16px;border-bottom:1px solid #f1f2f4}
.vlb .row:nth-child(odd){border-right:1px solid #f1f2f4}
.vlb .st{width:96px;flex:none;font-size:12px;color:#6b7280}
.vlb .st .lv{display:inline-flex;align-items:center;gap:6px;color:#e5182a;font-weight:800}
.vlb .mt{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.vlb .tm{display:flex;align-items:center;gap:9px;font-size:14px;font-weight:600}
.vlb .tm img{width:22px;height:22px;object-fit:contain;flex:none}
.vlb .tm span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vlb .tm b{font-size:15px;font-weight:800;min-width:24px;text-align:right}
.vlb .tm.w span,.vlb .tm.w b{font-weight:900}
.vlb .mt.one span{font-weight:700;font-size:14px}.vlb .mt.one small{color:#6b7280}
.dk .vlb .tabs button{background:#14161b;border-color:#262a33;color:#e5e7eb}
.dk .vlb .tabs button.on{background:#fff;color:#0b0c10;border-color:#fff}
.dk .vlb .grp,.dk .vlb .empty{background:#14161b;border-color:#262a33}
.dk .vlb h2,.dk .vlb .row{border-color:#22262e}
.dk .vlb .row:nth-child(odd){border-right-color:#22262e}
@media(max-width:760px){.vlb .rows{grid-template-columns:1fr}.vlb .row:nth-child(odd){border-right:0}.vlb .st{width:78px}.vlb h1{font-size:28px}}
`;

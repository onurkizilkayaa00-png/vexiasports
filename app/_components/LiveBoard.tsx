'use client';
// Canlı skorlar listesi: üstte gün seçimi ve "sadece canlı" düğmesi; altında branş başlıkları, her branşın altında
// lig kartları (saat · durum · ev sahibi · skor · deplasman). Sayfa her dakika yenilenir.
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLang } from '@/app/_components/Lang';
import type { ScoreItem } from '@/app/_lib/sports';

export type LiveGroup = { label: string; branch: string; logo?: string; logoDark?: string; items: ScoreItem[] };

// tarih ve saatler önce UTC ile çizilir (sunucu ile aynı), sayfa açılınca ziyaretçinin saat dilimine geçer
const ymdIn = (d: Date, tz?: string) => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); return p.replace(/-/g, ''); };

export default function LiveBoard({ groups, date, now }: { groups: LiveGroup[]; date?: string; now: number }) {
  const { lang, lp } = useLang();
  const T = lang === 'tr';
  const router = useRouter();
  const [onlyLive, setOnlyLive] = useState(false);
  const [tz, setTz] = useState<string | undefined>('UTC');
  useEffect(() => setTz(undefined), []);
  const ymd = (d: Date) => ymdIn(d, tz);
  useEffect(() => {
    const id = setInterval(() => router.refresh(), 30000); // 30 sn'de bir tazele
    return () => clearInterval(id);
  }, [router]);

  const today = new Date(now);
  const sel = date || ymd(today);
  const days = Array.from({ length: 7 }, (_, i) => new Date(now + (i - 3) * 86400e3));
  const loc = T ? 'tr-TR' : 'en-GB';
  const hm = (d: string) => new Date(d).toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', timeZone: tz });

  const shown = groups.map((g) => ({ ...g, items: g.items.filter((m) => (ymd(new Date(m.date)) === sel || (!date && m.state === 'in')) && (!onlyLive || m.state === 'in')).sort((a, b) => a.date.localeCompare(b.date)) })).filter((g) => g.items.length);
  const branches = [...new Set(shown.map((g) => g.branch))];
  const nLive = groups.reduce((n, g) => n + g.items.filter((m) => m.state === 'in' && (!date || ymd(new Date(m.date)) === sel)).length, 0);

  return (
    <div className="vlb">
      <style>{CSS}</style>
      <div className="top">
        <h1>{T ? 'Canlı Sonuçlar' : 'Live Scores'}</h1>
        <div className="bar">
          <div className="days">
            {days.map((x) => {
              const k = ymd(x);
              return (
                <a key={k} href={lp(k === ymd(today) ? '/live' : `/live?d=${k}`)} className={k === sel ? 'on' : ''}>
                  <small>{x.toLocaleDateString(loc, { weekday: 'short', timeZone: tz }).replace('.', '')}</small>
                  <b>{x.toLocaleDateString(loc, { day: '2-digit', month: '2-digit', timeZone: tz })}</b>
                </a>
              );
            })}
          </div>
          <button className={'lvb' + (onlyLive ? ' on' : '')} onClick={() => setOnlyLive((v) => !v)}>
            <i className="dot" />{T ? 'Canlı' : 'Live'}{nLive ? <em>{nLive}</em> : null}
          </button>
        </div>
      </div>

      {shown.length === 0 && (
        <div className="empty">{onlyLive ? (T ? 'Şu anda oynanan maç yok.' : 'No matches are live right now.') : (T ? 'Bu gün için maç yok.' : 'No matches on this day.')}</div>
      )}

      {branches.map((br) => (
        <section key={br} className="br">
          <h2>{br}</h2>
          {shown.filter((g) => g.branch === br).map((g) => (
            <div key={g.label} className="card">
              <div className="ch">
                {g.logo && <img className="ll" src={g.logo} alt="" />}
                {g.logoDark && <img className="ld" src={g.logoDark} alt="" />}
                <span>{g.label}</span>
              </div>
              {g.items.map((m) => (
                <div key={m.id} className={'row' + (m.state === 'in' ? ' live' : '')}>
                  <span className="tm">{hm(m.date)}{m.state !== 'pre' && <em className={m.state === 'in' ? 'lv' : ''}>{m.state === 'in' ? m.detail : T ? 'MS' : 'FT'}</em>}</span>
                  <span className="st">{m.state === 'in' ? <b>{m.detail}</b> : m.state === 'post' ? (T ? 'MS' : 'FT') : ''}</span>
                  {m.teams ? (
                    <>
                      <span className={'h' + (m.state === 'post' && m.teams[0].win ? ' win' : '')}><span>{m.teams[0].name}</span>{m.teams[0].logo && <img src={m.teams[0].logo} alt="" />}</span>
                      <span className="sc">{m.state === 'pre' ? '-' : `${m.teams[0].score ?? ''} - ${m.teams[1].score ?? ''}`}</span>
                      <span className={'a' + (m.state === 'post' && m.teams[1].win ? ' win' : '')}>{m.teams[1].logo && <img src={m.teams[1].logo} alt="" />}<span>{m.teams[1].name}</span></span>
                    </>
                  ) : (
                    <span className="ev">{m.name}<small>{m.state === 'pre' ? '' : m.detail}</small></span>
                  )}
                  <span className="tv">{m.tv ? `📺 ${m.tv}` : ''}</span>
                </div>
              ))}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

const CSS = `
.vlb .top{background:#0b0c10;color:#fff;border-radius:14px;padding:14px 16px 12px;margin-bottom:18px}
.vlb h1{font-family:var(--font-sport),Inter,sans-serif;font-size:22px;font-weight:700;margin:0 0 10px}
.vlb .bar{display:flex;align-items:center;justify-content:space-between;gap:12px}
.vlb .days{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none}
.vlb .days a{display:flex;flex-direction:column;align-items:center;min-width:52px;padding:5px 6px;border-radius:9px;color:#c4c9d4;text-decoration:none;line-height:1.15}
.vlb .days a small{font-size:10.5px;text-transform:uppercase;font-weight:700;letter-spacing:.03em}
.vlb .days a b{font-size:12px;font-weight:600}
.vlb .days a.on{background:#fff;color:#0b0c10}
.vlb .lvb{display:inline-flex;align-items:center;gap:7px;flex:none;padding:8px 14px;border-radius:999px;border:1px solid #ffffff33;background:none;color:#fff;font:700 13px Inter,system-ui,sans-serif;cursor:pointer}
.vlb .lvb.on{background:#e5182a;border-color:#e5182a}
.vlb .lvb em{font-style:normal;font-size:11px;background:#e5182a;border-radius:999px;padding:1px 6px}
.vlb .lvb.on em{background:#fff;color:#e5182a}
.vlb .dot{width:8px;height:8px;border-radius:50%;background:#e5182a;display:inline-block;animation:vlbp 1.2s infinite}
.vlb .lvb.on .dot{background:#fff}
@keyframes vlbp{50%{opacity:.25}}
.vlb .empty{padding:40px 20px;text-align:center;color:#6b7280;background:#fff;border:1px solid #e3e6eb;border-radius:14px}
.vlb .br{margin-bottom:26px}
.vlb .br h2{display:flex;align-items:center;gap:9px;font-family:var(--font-sport),Inter,sans-serif;font-size:21px;font-weight:700;margin:0 0 10px}
.vlb .br h2::before{content:"";width:8px;height:16px;background:#e5182a;transform:skewX(-20deg)}
.vlb .card{background:#fff;border:1px solid #e3e6eb;border-radius:12px;margin-bottom:12px;overflow:hidden}
.vlb .ch{display:flex;align-items:center;gap:9px;padding:9px 14px;font-size:13px;font-weight:800;background:#f7f8fa;border-bottom:1px solid #eceef2}
.vlb .ch img{width:20px;height:20px;object-fit:contain}
.vlb .ch .ld{display:none}
.vlb .row{display:grid;grid-template-columns:48px 40px minmax(0,1fr) 60px minmax(0,1fr) 96px;align-items:center;gap:8px;padding:8px 14px;font-size:13px;border-top:1px solid #f0f1f4}
.vlb .row:first-of-type{border-top:0}
.vlb .row:nth-child(odd){background:#fafbfc}
.vlb .tm{color:#6b7280;font-style:italic;font-size:12.5px}
.vlb .st{font-size:11.5px;font-weight:800;color:#6b7280}
.vlb .row.live .st b{color:#e5182a}
.vlb .h,.vlb .a{display:flex;align-items:center;gap:8px;min-width:0}
.vlb .h{justify-content:flex-end;text-align:right}
.vlb .h span,.vlb .a span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vlb .h img,.vlb .a img{width:20px;height:20px;object-fit:contain;flex:none}
.vlb .win span{font-weight:800}
.vlb .sc{text-align:center;font-weight:800;font-size:14px}
.vlb .row.live .sc{color:#e5182a}
.vlb .tv{text-align:right;font-size:11.5px;color:#6b7280;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vlb .ev{grid-column:3/6;display:flex;flex-direction:column;font-weight:600}.vlb .ev small{color:#6b7280;font-weight:500}
.dk .vlb .top{background:#14161b;border:1px solid #262a33}
.dk .vlb .card,.dk .vlb .empty{background:#14161b;border-color:#262a33}
.dk .vlb .ch{background:#181b21;border-color:#262a33}
.dk .vlb .ch .ll{display:none}.dk .vlb .ch .ld{display:block}
.dk .vlb .row{border-color:#1f232a}
.dk .vlb .row:nth-child(odd){background:#16191e}
.vlb .tm em{display:none}
@media(max-width:640px){
  /* telefon: durum saatin altında; takımlar daha geniş alanda, ortaya yakın */
  .vlb .row{grid-template-columns:40px minmax(0,1fr) 44px minmax(0,1fr);gap:6px;padding:8px 8px;font-size:12px}
  .vlb .st{display:none}
  .vlb .tm{display:flex;flex-direction:column;line-height:1.2}
  .vlb .tm em{display:block;font-style:normal;font-size:10.5px;font-weight:800;color:#6b7280}
  .vlb .tm em.lv{color:#e5182a}
  .vlb .ev{grid-column:2/-1}
  .vlb .tv{grid-column:2/-1;text-align:center;font-size:10.5px}
  .vlb .tv:empty{display:none}
  .vlb .h img,.vlb .a img{width:16px;height:16px}
  .vlb .tm{font-size:11.5px}
  .vlb .sc{font-size:13px}
  .vlb .days a{min-width:44px}
}
`;

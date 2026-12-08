'use client';
// Telefonda kategori sayfalarının en üstündeki manşet: ana sayfadaki telefon manşetiyle aynı slider
// (tam genişlik, fotoğraf + koyu geçiş, etiket, en fazla 2 satır başlık, altta çizgiler, sağa/sola kaydırma).
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';

export type SlideItem = { title: string; url: string; img?: string; tag: string };

export default function HeroSlider({ items }: { items: SlideItem[] }) {
  const [i, setI] = useState(0);
  const n = items.length;
  const x0 = useRef<number | null>(null);
  useEffect(() => {
    if (n < 2) return;
    const t = setTimeout(() => setI((v) => (v + 1) % n), 6000);
    return () => clearTimeout(t);
  }, [i, n]);
  if (!n) return null;
  const go = (d: number) => setI((v) => (v + d + n) % n);
  return (
    <div className="vhs"
      onTouchStart={(e) => (x0.current = e.touches[0].clientX)}
      onTouchEnd={(e) => { if (x0.current === null) return; const d = x0.current - e.changedTouches[0].clientX; if (Math.abs(d) > 40) go(d > 0 ? 1 : -1); x0.current = null; }}>
      <style>{CSS}</style>
      {items.map((s, k) => (
        <a key={s.url + k} href={s.url} target="_blank" rel="noopener" className={'sl' + (k === i ? ' on' : '')} aria-hidden={k !== i}>
          {s.img && <img src={s.img} alt="" loading={k < 2 ? 'eager' : 'lazy'} />}
          <span className="sh" />
          <span className="cp">
            <span className="tg">{s.tag}</span>
            <b>{s.title}</b>
          </span>
        </a>
      ))}
      {n > 1 && (
        <>
          <button className="ar l" onClick={() => go(-1)} aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg></button>
          <button className="ar r" onClick={() => go(1)} aria-label="Next"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg></button>
          <div className="dt">{items.map((_, k) => <button key={k} className={k === i ? 'on' : ''} onClick={() => setI(k)} aria-label={`${k + 1}`} />)}</div>
        </>
      )}
    </div>
  );
}

const CSS = `
.vhs{position:relative;height:260px;margin:0 -14px;overflow:hidden;background:#0b0c10;color:#fff;touch-action:pan-y}
.vhs .sl{position:absolute;inset:0;opacity:0;visibility:hidden;transition:opacity .6s,visibility .6s;color:#fff;text-decoration:none}
.vhs .sl.on{opacity:1;visibility:visible}
.vhs img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center top}
.vhs .sh{position:absolute;inset:0;background:linear-gradient(180deg,#0000 30%,#000c 100%)}
.vhs .cp{position:absolute;left:16px;right:16px;bottom:30px;display:flex;flex-direction:column;gap:8px}
.vhs .tg{display:inline-flex;align-items:center;gap:8px;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase}
.vhs .tg::before{content:"";width:10px;height:13px;background:#e5182a;transform:skewX(-20deg)}
.vhs b{font-family:var(--font-sport),Inter,sans-serif;font-size:19px;line-height:1.2;font-weight:700;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;padding-bottom:.06em}
.vhs .ar{position:absolute;top:50%;z-index:3;transform:translateY(-50%);width:36px;height:36px;border:0;background:none;color:#fff;display:grid;place-items:center;cursor:pointer}
.vhs .ar.l{left:4px}.vhs .ar.r{right:4px}
.vhs .ar svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.vhs .dt{position:absolute;left:16px;bottom:16px;z-index:3;display:flex;gap:6px}
.vhs .dt button{width:16px;height:3px;border:0;padding:0;border-radius:3px;background:#ffffff55}
.vhs .dt button.on{background:#fff}
`;

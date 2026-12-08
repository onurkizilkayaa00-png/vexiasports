'use client';
// Shorts şeridi; tıklanınca ShortsModal (thevexia.com'daki oynatıcı) açılır.
/* eslint-disable @next/next/no-img-element */
import { useLang } from '@/app/_components/Lang';
import { useRef, useState } from 'react';
import ShortsModal from '@/app/_components/ShortsModal';
import type { Short } from '@/app/_lib/sports';

export default function ShortsRail({ items, title = 'Shorts' }: { items: Short[]; title?: string }) {
  const { t } = useLang();
  const [open, setOpen] = useState<number | null>(null);
  const [started, setStarted] = useState<number | null>(null);
  const railRef = useRef<HTMLDivElement>(null);

  if (!items.length) return null;
  const slide = (d: number) => railRef.current?.scrollBy({ left: d * railRef.current.clientWidth * 0.9, behavior: 'smooth' });

  return (
    <section className="vs-sh">
      <style>{CSS}</style>
      <div className="hd"><h2>{t(title)}</h2></div>
      <div className="rw">
        <button className="sa l" onClick={() => slide(-1)} aria-label="Previous shorts"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg></button>
        <div className="rl" ref={railRef}>
          {items.map((s, i) => (
            <button key={s.id + i} className="cd" onClick={() => { setOpen(i); setStarted((v) => (v === null ? i : v)); }} aria-label={s.title}>
              <img src={`https://i.ytimg.com/vi/${s.id}/oar2.jpg`} alt="" loading="lazy"
                onError={(e) => { const t = e.currentTarget; if (!t.dataset.f) { t.dataset.f = '1'; t.src = `https://i.ytimg.com/vi/${s.id}/hqdefault.jpg`; t.classList.add('hq'); } }} />
              <span className="pl"><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" /></svg></span>
              <span className="tx"><b>{s.title}</b><small>{s.channel}</small></span>
            </button>
          ))}
        </div>
        <button className="sa r" onClick={() => slide(1)} aria-label="Next shorts"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg></button>
      </div>

      {/* oynatıcı ilk açılıştan sonra sayfada kalır (kapatınca gizlenir): aynı oturumda ses açık kalır */}
      {started !== null && <ShortsModal videos={items} startIndex={open ?? started} open={open !== null} onClose={() => setOpen(null)} />}
    </section>
  );
}

const CSS = `
.vs-sh{margin-top:44px}
.vs-sh .hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}
.vs-sh h2{display:flex;align-items:center;gap:10px;font-family:var(--font-sport),Inter,sans-serif;font-size:24px;font-weight:700;margin:0}
.vs-sh h2::before{content:"";width:9px;height:16px;background:#e5182a;transform:skewX(-20deg)}
.vs-sh .rw{position:relative}
.vs-sh .sa{position:absolute;top:50%;z-index:3;transform:translateY(-50%);width:44px;height:44px;border-radius:50%;border:0;background:#fff;box-shadow:0 4px 16px #0003;display:grid;place-items:center;cursor:pointer;color:#111}
.vs-sh .sa.l{left:-20px}.vs-sh .sa.r{right:-20px}
.vs-sh .sa:hover{background:#111;color:#fff}
.dk .vs-sh .sa{background:#1f232b;color:#fff}
.vs-sh svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.vs-sh .rl{display:grid;grid-auto-flow:column;grid-auto-columns:calc((100% - 48px)/5);gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}
.vs-sh .rl::-webkit-scrollbar{display:none}
.vs-sh .cd{position:relative;aspect-ratio:9/16;border-radius:14px;overflow:hidden;background:#111;scroll-snap-align:start;border:0;padding:0;cursor:pointer;text-align:left;color:#fff}
.vs-sh .cd img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .3s}
.vs-sh .cd img.hq{transform:scale(1.35)}
.vs-sh .cd:hover img{transform:scale(1.04)}
.vs-sh .cd:hover img.hq{transform:scale(1.4)}
.vs-sh .cd::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#0000 45%,#000d)}
.vs-sh .pl{position:absolute;top:10px;right:10px;z-index:1;width:30px;height:30px;border-radius:50%;background:#0008;display:grid;place-items:center}
.vs-sh .pl svg{width:13px;height:13px;fill:#fff;stroke:none}
.vs-sh .tx{position:absolute;left:12px;right:12px;bottom:12px;z-index:1;display:flex;flex-direction:column;gap:4px}
.vs-sh .tx b{font-size:13.5px;line-height:1.3;font-weight:700;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.vs-sh .tx small{font-size:11px;opacity:.8}
html.vs-open body>*:not(.vs-ov){filter:blur(14px);transition:filter .2s}
@media(max-width:1000px){.vs-sh .rl{grid-auto-columns:calc((100% - 24px)/3)}}
@media(max-width:640px){
  .vs-sh .rl{grid-auto-columns:calc((100% - 12px)/2.2)}
  .vs-sh .sa{display:none}
}
`;

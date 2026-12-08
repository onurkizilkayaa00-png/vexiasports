'use client';
// Shorts şeridi + tam ekran oynatıcı (yukarı/aşağı kaydırma, ok tuşları, fare tekerleği).
/* eslint-disable @next/next/no-img-element */
import { useLang } from '@/app/_components/Lang';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Short } from '@/app/_lib/sports';

export default function ShortsRail({ items, title = 'Shorts' }: { items: Short[]; title?: string }) {
  const { t } = useLang();
  const [open, setOpen] = useState<number | null>(null);
  /* telefonda video sesli ve kendiliğinden başlar (karta dokunmak izin sayılır). Tarayıcı sesli başlatmaya yine de izin
     vermezse video sessiz başlar ve "Ses için dokun" düğmesi çıkar. Videoya dokununca durur/devam eder, yukarı
     kaydırınca sonraki, aşağı kaydırınca önceki video açılır (YouTube Shorts gibi). */
  const [touch, setTouch] = useState(false);
  const [muted, setMuted] = useState(false);
  const mutedRef = useRef(false);
  const playing = useRef(false);
  const paused = useRef(false);
  const frameRef = useRef<HTMLIFrameElement>(null);
  useEffect(() => { setTouch(typeof window !== 'undefined' && (window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window)); }, []);
  const cmd = (func: string) => frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*');
  const unmute = () => { cmd('unMute'); cmd('playVideo'); setMuted(false); mutedRef.current = false; };
  // oynatıcının durumunu dinle (1 = oynuyor)
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (typeof e.data !== 'string' || !/youtube(-nocookie)?\.com$/.test(String(e.origin))) return;
      try {
        const m = JSON.parse(e.data);
        const st = m?.info?.playerState ?? (m?.event === 'onStateChange' ? m.info : undefined);
        if (st === 1) playing.current = true;
      } catch {}
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, []);
  const onFrameLoad = () => {
    if (!touch) return;
    playing.current = false;
    paused.current = false;
    frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 'vs' }), '*');
    if (!mutedRef.current) cmd('unMute');
    cmd('playVideo');
    // sesli başlamadıysa: sessiz başlat, ses düğmesini göster
    setTimeout(() => {
      if (!playing.current) { cmd('mute'); cmd('playVideo'); setMuted(true); mutedRef.current = true; }
    }, 1600);
  };
  const tapRef = useRef<{ y: number; t: number } | null>(null);
  const togglePlay = () => { paused.current = !paused.current; cmd(paused.current ? 'pauseVideo' : 'playVideo'); };
  const railRef = useRef<HTMLDivElement>(null);
  const lock = useRef(0);
  const touchY = useRef<number | null>(null);
  const go = useCallback((d: number) => {
    const now = Date.now();
    if (now - lock.current < 450) return;
    lock.current = now;
    setOpen((i) => (i === null ? i : Math.min(items.length - 1, Math.max(0, i + d))));
  }, [items.length]);

  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', key);
    const ov = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.documentElement.classList.add('vs-open');
    return () => {
      document.removeEventListener('keydown', key);
      document.documentElement.style.overflow = ov;
      document.documentElement.classList.remove('vs-open');
    };
  }, [open, go]);

  if (!items.length) return null;
  const slide = (d: number) => railRef.current?.scrollBy({ left: d * railRef.current.clientWidth * 0.9, behavior: 'smooth' });
  const v = open !== null ? items[open] : null;

  return (
    <section className="vs-sh">
      <style>{CSS}</style>
      <div className="hd"><h2>{t(title)}</h2></div>
      <div className="rw">
        <button className="sa l" onClick={() => slide(-1)} aria-label="Previous shorts"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg></button>
        <div className="rl" ref={railRef}>
          {items.map((s, i) => (
            <button key={s.id + i} className="cd" onClick={() => setOpen(i)} aria-label={s.title}>
              <img src={`https://i.ytimg.com/vi/${s.id}/oar2.jpg`} alt="" loading="lazy"
                onError={(e) => { const t = e.currentTarget; if (!t.dataset.f) { t.dataset.f = '1'; t.src = `https://i.ytimg.com/vi/${s.id}/hqdefault.jpg`; t.classList.add('hq'); } }} />
              <span className="pl"><svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" /></svg></span>
              <span className="tx"><b>{s.title}</b><small>{s.channel}</small></span>
            </button>
          ))}
        </div>
        <button className="sa r" onClick={() => slide(1)} aria-label="Next shorts"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg></button>
      </div>

      {v && typeof document !== 'undefined' && createPortal(
        <div className="vs-ov" onClick={() => setOpen(null)}
          onWheel={(e) => { if (Math.abs(e.deltaY) > 30) go(e.deltaY > 0 ? 1 : -1); }}
          onTouchStart={(e) => (touchY.current = e.touches[0].clientY)}
          onTouchEnd={(e) => { if (touchY.current === null) return; const d = touchY.current - e.changedTouches[0].clientY; if (Math.abs(d) > 50) go(d > 0 ? 1 : -1); touchY.current = null; }}>
          <style>{CSS}</style>
          <button className="x" onClick={() => setOpen(null)} aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
          <div className="stage" onClick={(e) => e.stopPropagation()}>
            <div className="pv">
              <iframe ref={frameRef} key={v.id} src={`https://www.youtube.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1${touch ? `&controls=0&loop=1&playlist=${v.id}&mute=${mutedRef.current ? 1 : 0}` : ''}`} title={v.title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
                onLoad={onFrameLoad} />
              {touch && (
                <div className="tp"
                  onClick={(e) => e.stopPropagation()}
                  onTouchStart={(e) => { e.stopPropagation(); tapRef.current = { y: e.touches[0].clientY, t: Date.now() }; }}
                  onTouchEnd={(e) => {
                    e.stopPropagation();
                    const s0 = tapRef.current; tapRef.current = null;
                    if (!s0) return;
                    const d = s0.y - e.changedTouches[0].clientY;
                    if (Math.abs(d) > 50) go(d > 0 ? 1 : -1);
                    else if (Date.now() - s0.t < 400) togglePlay();
                  }} />
              )}
              {touch && muted && (
                <button className="snd" onClick={(e) => { e.stopPropagation(); unmute(); }} aria-label="Turn sound on">
                  <svg viewBox="0 0 24 24"><path d="M11 5L6 9H3v6h3l5 4zM16 9l5 6M21 9l-5 6" /></svg>{t('Tap for sound')}
                </button>
              )}
            </div>
            <div className="nv">
              <button onClick={() => go(-1)} disabled={open === 0} aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6" /></svg></button>
              <button onClick={() => go(1)} disabled={open === items.length - 1} aria-label="Next"><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg></button>
            </div>
          </div>
        </div>,
        document.body
      )}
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
.vs-ov{position:fixed;inset:0;z-index:300;background:#0008;display:flex;align-items:center;justify-content:center;animation:vsf .2s;font-family:Inter,sans-serif}
html.vs-open body>*:not(.vs-ov){filter:blur(14px);transition:filter .2s}
.vs-ov svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.vs-ov .stage{display:flex;align-items:center;gap:18px}
.vs-ov .pv{position:relative;height:min(88vh,820px);aspect-ratio:9/16;border-radius:16px;overflow:hidden;background:#000;box-shadow:0 30px 80px #000a}
.vs-ov .pv iframe{width:100%;height:100%;border:0;display:block}
.vs-ov .snd{position:absolute;left:50%;bottom:90px;transform:translateX(-50%);z-index:3;display:flex;align-items:center;gap:8px;border:0;border-radius:999px;background:#fff;color:#111;font:inherit;font-size:14px;font-weight:700;padding:11px 18px;box-shadow:0 8px 24px #0006;cursor:pointer}
.vs-ov .snd svg{width:18px;height:18px}
.vs-ov .x{position:absolute;top:18px;right:18px;width:44px;height:44px;border-radius:50%;border:0;background:#ffffff26;color:#fff;display:grid;place-items:center;cursor:pointer;z-index:2}
.vs-ov .nv{display:flex;flex-direction:column;gap:12px}
.vs-ov .nv button{width:50px;height:50px;border-radius:50%;border:0;background:#ffffff26;color:#fff;display:grid;place-items:center;cursor:pointer}
.vs-ov .nv button:disabled{opacity:.3;cursor:default}
.vs-ov .nv button:not(:disabled):hover,.vs-ov .x:hover{background:#ffffff45}
@keyframes vsf{from{opacity:0}}
@media(max-width:1000px){.vs-sh .rl{grid-auto-columns:calc((100% - 24px)/3)}}
@media(max-width:640px){
  .vs-sh .rl{grid-auto-columns:calc((100% - 12px)/2.2)}
  .vs-sh .sa{display:none}
  .vs-ov{background:#000}
  .vs-ov .stage{width:100%;height:100%;position:relative}
  .vs-ov .pv{height:100%;width:100%;aspect-ratio:auto;border-radius:0}
  .vs-ov .nv{position:absolute;right:8px;top:50%;transform:translateY(-50%)}.vs-ov .nv button{width:36px;height:56px;border-radius:18px;background:#ffffff14}
  .vs-ov .x{top:12px;right:12px;z-index:5;width:40px;height:40px;background:#0007}
  .vs-ov .tp{position:absolute;inset:0;z-index:2;touch-action:none}
  .vs-ov .snd{z-index:4}
  .vs-ov .nv{z-index:4}
}
`;

'use client';
// Shorts oynatıcısı (thevexia.com'daki ile aynı yapı): tek bir YouTube oynatıcısı açık kalır ve videolar onun içinde
// değişir; böylece ses bir kez açıldıysa sonraki videolarda da açık kalır, her geçişte yeniden izin gerekmez.
// Masaüstü: ortada dikey video kartı (thevexia boyutu), sağ üstte kapat, sağda yukarı/aşağı; video bitince sonraki başlar.
// Telefon: tam ekran; yukarı kaydırınca sonraki, aşağı kaydırınca önceki video; dokununca durur/devam eder.
/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLang } from '@/app/_components/Lang';
import type { Short } from '@/app/_lib/sports';

let ytApiPromise: Promise<any> | null = null;
function loadYouTubeApi(): Promise<any> {
  if (typeof window === 'undefined') return Promise.reject();
  const w = window as any;
  if (w.YT && w.YT.Player) return Promise.resolve(w.YT);
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve) => {
    const prev = w.onYouTubeIframeAPIReady;
    w.onYouTubeIframeAPIReady = () => {
      if (prev) prev();
      resolve(w.YT);
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  });
  return ytApiPromise;
}
// Oynatıcı betiği sayfa açılınca önceden yüklenir: Shorts'a dokununca video hemen (ve sesli) başlayabilsin
if (typeof window !== 'undefined') {
  const pre = () => { loadYouTubeApi().catch(() => {}); };
  if (document.readyState === 'complete') setTimeout(pre, 1500);
  else window.addEventListener('load', () => setTimeout(pre, 1500), { once: true });
}

function Ico({ children, size = 20 }: { children: React.ReactNode; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}
const I = {
  play: <path d="M8 5v14l11-7z" fill="currentColor" />,
  pause: (<><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /></>),
  volume: (<><path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor" /><path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13" /></>),
  mute: (<><path d="M11 5L6 9H3v6h3l5 4V5z" fill="currentColor" /><path d="M22 9l-6 6M16 9l6 6" /></>),
  share: <path d="M4 12v7a1 1 0 001 1h14a1 1 0 001-1v-7M16 6l-4-4-4 4M12 2v14" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  up: <path d="M6 15l6-6 6 6" />,
  down: <path d="M6 9l6 6 6-6" />,
};

export default function ShortsModal({ videos, startIndex, onClose }: { videos: Short[]; startIndex: number; onClose: () => void }) {
  const { lang } = useLang();
  const tr = lang === 'tr';
  const [index, setIndex] = useState(startIndex);
  const indexRef = useRef(startIndex);
  const playerRef = useRef<any>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const seekRef = useRef<HTMLDivElement>(null);
  const lastNavRef = useRef(0);
  const touchY = useRef<number | null>(null);
  const swipedRef = useRef(false);
  const autoMutedRef = useRef(false); // tarayıcı sesli başlatmaya izin vermediyse
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});

  const [ready, setReady] = useState(false);
  const [playerState, setPlayerState] = useState<number>(-1);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [scrub, setScrub] = useState<number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const cur = videos[index];

  // arka plan bulanık, sayfa kaymaz
  useEffect(() => {
    const h = document.documentElement;
    const ov = h.style.overflow;
    h.classList.add('vs-open');
    h.style.overflow = 'hidden';
    return () => { h.classList.remove('vs-open'); h.style.overflow = ov; };
  }, []);

  const go = (dir: 1 | -1) => {
    const now = Date.now();
    if (now - lastNavRef.current < 600) return;
    const next = indexRef.current + dir;
    if (next < 0 || next >= videos.length) return;
    lastNavRef.current = now;
    indexRef.current = next;
    setIndex(next);
  };
  const togglePlay = () => {
    const p = playerRef.current;
    if (!p || typeof p.getPlayerState !== 'function') return;
    const st = p.getPlayerState();
    if (st === 1 || st === 3) p.pauseVideo();
    else p.playVideo();
  };
  const toggleMute = () => {
    autoMutedRef.current = false;
    const p = playerRef.current;
    if (!p) return;
    if (p.isMuted()) p.unMute();
    else p.mute();
    setMuted(p.isMuted());
  };
  const share = async () => {
    const url = `https://www.youtube.com/shorts/${cur.id}`;
    try { if (navigator.share) { await navigator.share({ title: cur.title, url }); return; } } catch (e: any) { if (e?.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); setToast(tr ? 'Bağlantı kopyalandı' : 'Link copied'); setTimeout(() => setToast(null), 2000); } catch { window.open(url, '_blank', 'noopener'); }
  };
  const fracFromX = (x: number) => {
    const r = seekRef.current?.getBoundingClientRect();
    return r ? Math.min(1, Math.max(0, (x - r.left) / r.width)) : 0;
  };

  // klavye ve fare tekerleği
  keyRef.current = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); go(-1); }
    else if (e.key === ' ' || e.key === 'k') { e.preventDefault(); togglePlay(); }
    else if (e.key === 'm') toggleMute();
    else if (e.key === 'Escape') onClose();
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => keyRef.current(e);
    window.addEventListener('keydown', h);
    const el = rootRef.current;
    const wheel = (e: WheelEvent) => { e.preventDefault(); if (Math.abs(e.deltaY) >= 15) go(e.deltaY > 0 ? 1 : -1); };
    el?.addEventListener('wheel', wheel, { passive: false });
    return () => { window.removeEventListener('keydown', h); el?.removeEventListener('wheel', wheel); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // tek oynatıcı
  useEffect(() => {
    let cancelled = false;
    loadYouTubeApi().then((YT) => {
      if (cancelled || !hostRef.current) return;
      const holder = document.createElement('div');
      hostRef.current.appendChild(holder);
      playerRef.current = new YT.Player(holder, {
        width: '100%',
        height: '100%',
        videoId: videos[indexRef.current].id,
        playerVars: { autoplay: 1, controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0, modestbranding: 1, iv_load_policy: 3, origin: window.location.origin },
        events: {
          onReady: (e: any) => {
            setReady(true);
            e.target.unMute?.();
            e.target.playVideo();
            setTimeout(() => {
              const p = playerRef.current;
              if (!p || typeof p.getPlayerState !== 'function') return;
              const st = p.getPlayerState();
              if (st !== 1 && st !== 3) {
                // tarayıcı sesli başlatmaya izin vermedi: sessiz başlar, videoya ilk dokunuşta ses açılır
                p.mute();
                setMuted(true);
                autoMutedRef.current = true;
                p.playVideo();
              }
            }, 1200);
          },
          onStateChange: (e: any) => {
            const s = e.data;
            setPlayerState(s);
            if (s === 0) {
              // video bitti: masaüstünde sonrakine geç, telefonda (YouTube Shorts gibi) baştan oynat
              const desktop = window.matchMedia('(min-width: 640px)').matches;
              if (desktop && indexRef.current < videos.length - 1) { lastNavRef.current = 0; go(1); }
              else { e.target.seekTo(0, true); e.target.playVideo(); }
            }
          },
          onError: () => { if (indexRef.current < videos.length - 1) setTimeout(() => { lastNavRef.current = 0; go(1); }, 1500); },
        },
      });
    }).catch(() => {});
    return () => {
      cancelled = true;
      try { playerRef.current?.destroy(); } catch {}
      playerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!ready) return;
    const t = setInterval(() => {
      const p = playerRef.current;
      if (!p || typeof p.getCurrentTime !== 'function') return;
      setTime(p.getCurrentTime() || 0);
      setDuration(p.getDuration() || 0);
      setMuted(!!p.isMuted?.());
    }, 250);
    return () => clearInterval(t);
  }, [ready]);

  // video değişince aynı oynatıcıda yükle (ses durumu korunur)
  useEffect(() => {
    setTime(0);
    setDuration(0);
    const p = playerRef.current;
    if (p && typeof p.loadVideoById === 'function') p.loadVideoById(cur.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur.id]);

  const playing = playerState === 1 || playerState === 3;
  const frac = scrub ?? (duration ? Math.min(1, time / duration) : 0);
  const shown = scrub !== null ? scrub * duration : time;
  const mmss = (v: number) => { const t = Math.max(0, Math.floor(v || 0)); return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
  const ctrl = 'w-9 h-9 rounded-full text-white hover:bg-white/15 flex items-center justify-center transition-colors cursor-pointer';
  const nav = 'w-12 h-12 rounded-full bg-white/20 text-white shadow-lg flex items-center justify-center hover:bg-white/35 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer';

  return createPortal(
    <div ref={rootRef} className="vs-ov fixed inset-0 z-[300] flex items-center justify-center overscroll-contain bg-black sm:bg-black/60"
      style={{ touchAction: 'none', fontFamily: 'Inter,system-ui,sans-serif' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <button type="button" onClick={onClose} aria-label={tr ? 'Kapat' : 'Close'}
        className="fixed top-3 right-3 sm:top-4 sm:right-4 z-[310] w-10 h-10 rounded-full bg-black/45 sm:bg-white text-white sm:text-gray-900 flex items-center justify-center shadow-lg cursor-pointer">
        <Ico size={22}>{I.close}</Ico>
      </button>

      <div className="relative flex items-center gap-5 w-full h-full sm:w-auto sm:h-auto">
        {/* VİDEO KARTI */}
        <div className="relative overflow-hidden bg-black w-full h-full sm:w-auto sm:h-[min(92vh,960px)] sm:aspect-[9/16] sm:rounded-2xl sm:shadow-2xl"
          onTouchStart={(e) => { touchY.current = e.touches[0].clientY; }}
          onTouchEnd={(e) => {
            if (touchY.current === null) return;
            const dy = touchY.current - e.changedTouches[0].clientY;
            touchY.current = null;
            if (Math.abs(dy) > 50) { swipedRef.current = true; setTimeout(() => { swipedRef.current = false; }, 400); go(dy > 0 ? 1 : -1); }
          }}>
          {/* telefon: sağ ortada küçük yukarı / aşağı */}
          <div className="sm:hidden absolute right-2 top-1/2 -translate-y-1/2 z-30 flex flex-col gap-2">
            <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous" className="w-8 h-8 rounded-full bg-black/35 text-white flex items-center justify-center disabled:opacity-30"><Ico size={16}>{I.up}</Ico></button>
            <button type="button" onClick={() => go(1)} disabled={index === videos.length - 1} aria-label="Next" className="w-8 h-8 rounded-full bg-black/35 text-white flex items-center justify-center disabled:opacity-30"><Ico size={16}>{I.down}</Ico></button>
          </div>
          <div ref={hostRef} className="absolute top-0 left-1/2 h-full -translate-x-1/2 pointer-events-none [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0"
            style={{ aspectRatio: '9 / 16', minWidth: '100%' }} />
          {/* dokununca oynat/duraklat (ses kapalı başladıysa ilk dokunuş sesi açar) */}
          <div className="absolute inset-0 z-10 cursor-pointer" onClick={() => {
            if (swipedRef.current) { swipedRef.current = false; return; }
            const p = playerRef.current;
            if (autoMutedRef.current && p?.unMute) { autoMutedRef.current = false; p.unMute(); setMuted(false); return; }
            togglePlay();
          }} />
          {playerState === 2 && (
            <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
              <div className="w-16 h-16 rounded-full bg-black/55 text-white flex items-center justify-center"><Ico size={30}>{I.play}</Ico></div>
            </div>
          )}
          {playerState === 3 && (
            <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
              <div className="w-10 h-10 rounded-full border-4 border-white/25 border-t-white animate-spin" />
            </div>
          )}
          {toast && <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 bg-white/90 text-black text-xs font-medium px-3 py-1.5 rounded-full shadow">{toast}</div>}

          {/* ALT KATMAN: başlık, paylaş / ses, oynat + ilerleme + süre */}
          <div className="absolute inset-x-0 bottom-0 z-20 pt-24 pb-[max(12px,env(safe-area-inset-bottom))] px-4 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-white select-none">
            <div className="flex items-end gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-[16px] sm:text-[17px] font-semibold leading-snug line-clamp-2">{cur.title}</p>
                <p className="text-[13px] text-white/80 mt-1.5 truncate">{cur.channel} · {index + 1}/{videos.length}</p>
              </div>
              <div className="flex flex-col items-center gap-2 flex-none">
                <button type="button" onClick={share} aria-label="Share" className={ctrl}><Ico size={22}>{I.share}</Ico></button>
                <button type="button" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'} className={ctrl}><Ico size={22}>{muted ? I.mute : I.volume}</Ico></button>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <button type="button" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'} className="w-7 h-7 flex items-center justify-center cursor-pointer"><Ico size={18}>{playing ? I.pause : I.play}</Ico></button>
              <div ref={seekRef} role="slider" aria-label="Progress" aria-valuemin={0} aria-valuemax={Math.round(duration)} aria-valuenow={Math.round(shown)}
                className="relative flex-1 h-6 flex items-center cursor-pointer group/seek" style={{ touchAction: 'none' }}
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); setScrub(fracFromX(e.clientX)); }}
                onPointerMove={(e) => { if (scrub !== null) setScrub(fracFromX(e.clientX)); }}
                onPointerUp={(e) => {
                  if (scrub === null) return;
                  const f = fracFromX(e.clientX);
                  const p = playerRef.current;
                  const d = p?.getDuration?.() || duration;
                  if (p && d) { p.seekTo(f * d, true); setTime(f * d); }
                  setScrub(null);
                }}
                onPointerCancel={() => setScrub(null)}
                onTouchStart={(e) => e.stopPropagation()}
                onTouchEnd={(e) => e.stopPropagation()}>
                <div className="relative w-full h-[2px] group-hover/seek:h-1 bg-white/40 transition-all">
                  <div className="absolute inset-y-0 left-0 bg-white" style={{ width: `${frac * 100}%` }} />
                  <div className="absolute top-1/2 w-3 h-3 -translate-y-1/2 -translate-x-1/2 rounded-full bg-white shadow" style={{ left: `${frac * 100}%` }} />
                </div>
              </div>
              <span className="text-[13px] tabular-nums flex-none">{mmss(shown)} / {mmss(duration)}</span>
            </div>
          </div>
        </div>

        {/* masaüstü: kartın sağında yukarı / aşağı */}
        <div className="hidden sm:flex flex-col gap-3">
          <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous" className={nav}><Ico size={18}>{I.up}</Ico></button>
          <button type="button" onClick={() => go(1)} disabled={index === videos.length - 1} aria-label="Next" className={nav}><Ico size={18}>{I.down}</Ico></button>
        </div>
      </div>
    </div>,
    document.body
  );
}

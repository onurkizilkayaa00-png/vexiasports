'use client';
// Shorts oynatıcısı. YouTube'un kendi düğmeleri (ses, altyazı, ayarlar, ilerleme) görünür.
// Tek bir YouTube oynatıcısı açık kalır ve videolar onun içinde değişir: ses bir kez açılınca sonraki videolarda da açık
// kalır, her geçişte yeniden izin gerekmez.
// Masaüstü: kart boyutu thevexia.com'daki oynatıcıyla aynı (ekranın %92'si, en fazla 960 px yükseklik, 9:16);
// sağ üstte kapat, sağda yukarı/aşağı; video bitince sonraki başlar.
// Telefon: tam ekran; kapat düğmesi videonun üstündeki şeritte (YouTube'un sağ üst düğmeleriyle çakışmaz); videonun orta
// kısmında yukarı kaydırınca sonraki, aşağı kaydırınca önceki video; dokununca durur/devam eder.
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

export default function ShortsModal({ videos, startIndex, open, onClose }: { videos: Short[]; startIndex: number; open: boolean; onClose: () => void }) {
  const { lang } = useLang();
  const tr = lang === 'tr';
  const [index, setIndex] = useState(startIndex);
  const indexRef = useRef(startIndex);
  const playerRef = useRef<any>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const lastNavRef = useRef(0);
  const touchY = useRef<number | null>(null);
  const swipedRef = useRef(false);
  const autoMutedRef = useRef(false); // tarayıcı sesli başlatmaya izin vermediyse
  const firstPlayRef = useRef(true); // her videonun ilk oynatılışında ses açılır
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});

  const [ready, setReady] = useState(false);
  const [playerState, setPlayerState] = useState<number>(-1);
  const [muted, setMuted] = useState(false);

  const cur = videos[index];

  // Oynatıcı kapatılınca silinmez, gizlenir ve durur: tekrar açıldığında aynı oynatıcı kullanılır, böylece aynı
  // oturumda açılan ses açık kalır.
  const openRef = useRef(open);
  openRef.current = open;
  useEffect(() => {
    const h = document.documentElement;
    if (!open) {
      try { playerRef.current?.pauseVideo?.(); } catch {}
      return;
    }
    const ov = h.style.overflow;
    h.classList.add('vs-open');
    h.style.overflow = 'hidden';
    if (playerRef.current?.loadVideoById) {
      // yeniden açıldı: tıklanan videoya geç ve oynat
      indexRef.current = startIndex;
      if (startIndex === index) { firstPlayRef.current = true; playerRef.current.loadVideoById(videos[startIndex].id); }
      else setIndex(startIndex);
    }
    return () => { h.classList.remove('vs-open'); h.style.overflow = ov; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, startIndex]);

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
  // klavye ve fare tekerleği
  keyRef.current = (e: KeyboardEvent) => {
    if (!openRef.current) return;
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
    const wheel = (e: WheelEvent) => { if (!openRef.current) return; e.preventDefault(); if (Math.abs(e.deltaY) >= 15) go(e.deltaY > 0 ? 1 : -1); };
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
        playerVars: { autoplay: 1, controls: 1, playsinline: 1, rel: 0, modestbranding: 1, iv_load_policy: 3, origin: window.location.origin },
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
            }, 2600);
          },
          onStateChange: (e: any) => {
            const s = e.data;
            setPlayerState(s);
            // oynamaya başladığında ses açık olsun (kullanıcı kendisi kapatmadıysa)
            if (s === 1 && firstPlayRef.current) { firstPlayRef.current = false; if (!autoMutedRef.current && e.target.isMuted?.()) e.target.unMute(); }
            if (s === 0) {
              // video bitti: masaüstünde sonrakine geç, telefonda (YouTube Shorts gibi) baştan oynat
              const desktop = window.matchMedia('(min-width: 640px)').matches;
              if (!openRef.current) return;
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
    const t = setInterval(() => { const p = playerRef.current; if (p?.isMuted) setMuted(!!p.isMuted()); }, 500);
    return () => clearInterval(t);
  }, [ready]);

  // video değişince aynı oynatıcıda yükle (ses durumu korunur)
  useEffect(() => {
    const p = playerRef.current;
    firstPlayRef.current = true;
    if (p && typeof p.loadVideoById === 'function') p.loadVideoById(cur.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur.id]);

  const nav = 'w-12 h-12 rounded-full bg-white/20 text-white shadow-lg flex items-center justify-center hover:bg-white/35 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer';
  return createPortal(
    <div ref={rootRef} className="vs-ov fixed inset-0 z-[300] flex items-center justify-center overscroll-contain bg-black sm:bg-black/60"
      style={{ fontFamily: 'Inter,system-ui,sans-serif', display: open ? undefined : 'none' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      {/* telefon: üst şerit (kapat burada; videonun sağ üstündeki YouTube düğmeleriyle çakışmaz) */}
      <div className="sm:hidden absolute top-0 inset-x-0 h-[52px] z-[305] flex items-center justify-between px-3 bg-black text-white"
        onTouchStart={(e) => { touchY.current = e.touches[0].clientY; }}
        onTouchEnd={(e) => { if (touchY.current === null) return; const dy = touchY.current - e.changedTouches[0].clientY; touchY.current = null; if (Math.abs(dy) > 40) go(dy > 0 ? 1 : -1); }}>
        <span className="text-[13px] text-white/75 truncate pr-3">{cur.channel} · {index + 1}/{videos.length}</span>
        <button type="button" onClick={onClose} aria-label={tr ? 'Kapat' : 'Close'} className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center flex-none"><Ico size={22}>{I.close}</Ico></button>
      </div>

      <div className="relative flex items-center gap-5 w-full h-full pt-[52px] sm:pt-0 sm:w-auto sm:h-auto">
        {/* VİDEO KARTI */}
        <div className="relative overflow-hidden bg-black w-full h-full sm:w-auto sm:h-[min(92vh,960px)] sm:aspect-[9/16] sm:rounded-2xl sm:shadow-2xl">
          <div ref={hostRef} className="absolute inset-0 [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0" />
          {/* telefon: orta bölgede kaydırma / dokunma (üstteki ve alttaki YouTube düğmeleri serbest kalır) */}
          <div className="sm:hidden absolute inset-x-0 top-[64px] bottom-[96px] z-10"
            onTouchStart={(e) => { touchY.current = e.touches[0].clientY; }}
            onTouchEnd={(e) => {
              if (touchY.current === null) return;
              const dy = touchY.current - e.changedTouches[0].clientY;
              touchY.current = null;
              if (Math.abs(dy) > 50) { swipedRef.current = true; setTimeout(() => { swipedRef.current = false; }, 400); go(dy > 0 ? 1 : -1); }
            }}
            onClick={() => {
              if (swipedRef.current) { swipedRef.current = false; return; }
              const p = playerRef.current;
              if (autoMutedRef.current && p?.unMute) { autoMutedRef.current = false; p.unMute(); setMuted(false); return; }
              togglePlay();
            }} />
          {/* telefon: sağ ortada küçük yukarı / aşağı */}
          <div className="sm:hidden absolute right-2 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2">
            <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous" className="w-8 h-8 rounded-full bg-black/35 text-white flex items-center justify-center disabled:opacity-30"><Ico size={16}>{I.up}</Ico></button>
            <button type="button" onClick={() => go(1)} disabled={index === videos.length - 1} aria-label="Next" className="w-8 h-8 rounded-full bg-black/35 text-white flex items-center justify-center disabled:opacity-30"><Ico size={16}>{I.down}</Ico></button>
          </div>
        </div>

        {/* masaüstü: kartın sağında; üstte kapat, ortada yukarı / aşağı */}
        <div className="hidden sm:flex relative self-stretch flex-col justify-center gap-3">
          <button type="button" onClick={onClose} aria-label={tr ? 'Kapat' : 'Close'}
            className="absolute top-0 left-0 w-12 h-12 rounded-full bg-white text-gray-900 shadow-lg flex items-center justify-center hover:bg-gray-100 cursor-pointer">
            <Ico size={22}>{I.close}</Ico>
          </button>
          <button type="button" onClick={() => go(-1)} disabled={index === 0} aria-label="Previous" className={nav}><Ico size={18}>{I.up}</Ico></button>
          <button type="button" onClick={() => go(1)} disabled={index === videos.length - 1} aria-label="Next" className={nav}><Ico size={18}>{I.down}</Ico></button>
        </div>
      </div>
    </div>,
    document.body
  );
}

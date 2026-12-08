'use client';
// Ortak üst bilgi (branş / alt kategori / oyuncu / sporcu / arama sayfaları): lig sayfalarındaki gibi siyah bant.
// Solda branşın/ligin logosu (yoksa adı), çizgi, VEXIA SPORTS; ortada alt kategoriler; sağda arama, tema, menü.
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import { LangFlag, MenuPanel, SearchOverlay, defaultMenu, useTheme, type MenuGroup } from '@/app/_components/SiteOverlays';
import { useLang } from '@/app/_components/Lang';

export type NavItem = { name: string; href: string; logo?: string; logoLight?: string; on?: boolean };
export type { MenuGroup };

export default function SportsHeader({ badge, badgeLogo, badgeLogoLight, badgeHref = '/', nav, menu, hideNavMobile = false, alwaysDark = false }: { badge: string; badgeLogo?: string; badgeLogoLight?: string; badgeHref?: string; nav: NavItem[]; menu?: MenuGroup[]; hideNavMobile?: boolean; alwaysDark?: boolean }) {
  const [open, setOpen] = useState(false);
  const [sOpen, setSOpen] = useState(false);
  const [dark, toggle] = useTheme();
  const { t, lp } = useLang();
  const navRef = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: false, r: false });
  const sync = () => {
    const n = navRef.current;
    if (!n) return;
    setEdge({ l: n.scrollLeft > 4, r: n.scrollLeft + n.clientWidth < n.scrollWidth - 4 });
  };
  useEffect(() => {
    const n = navRef.current;
    const on = n?.querySelector('a.on') as HTMLElement | null;
    if (on && n) n.scrollLeft = on.offsetLeft - n.clientWidth / 2 + on.clientWidth / 2;
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);
  const slide = (d: number) => navRef.current?.scrollBy({ left: d * 260, behavior: 'smooth' });

  return (
    <header className={'vxh' + (dark || alwaysDark ? ' vxh-dk' : '') + (hideNavMobile ? ' vxh-nonav' : '')}>
      <style>{CSS}</style>
      <div className="vxh-bar">
        <div className="vxh-ml">
          <button className="vxh-mi" onClick={() => setOpen(true)} aria-label="Open menu"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10" /></svg></button>
          <button className="vxh-ms" onClick={() => setSOpen(true)} aria-label="Search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg></button>
        </div>
        <div className="vxh-brand">
          <a href={lp('/')} aria-label="Vexia Sports"><img className="vxh-word" src="/logo-wordmark-white.png" alt="Vexia Sports" /><img className="vxh-word vxh-wl" src="/logo-wordmark.png" alt="" /></a>
          <span className="vxh-line" />
          <a href={lp(badgeHref)} aria-label={t(badge)}>{badgeLogo ? <><img className="vxh-blogo" src={badgeLogo} alt={t(badge)} /><img className="vxh-blogo vxh-bl" src={badgeLogoLight || badgeLogo} alt="" /></> : <span className="vxh-btxt">{t(badge)}</span>}</a>
        </div>
        <nav className="vxh-navw">
          <button className="vxh-arr" style={{ visibility: edge.l ? 'visible' : 'hidden' }} onClick={() => slide(-1)} aria-label="Scroll left"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg></button>
          <div className="vxh-nav" ref={navRef} onScroll={sync}>
            {nav.map((n) => (
              <a key={n.href + n.name} href={lp(n.href)} className={n.on ? 'on' : ''}>
                {n.logo && <img className="vxh-nd" src={n.logo} alt="" />}
                {n.logo && <img className="vxh-nl" src={n.logoLight || n.logo} alt="" />}
                {t(n.name)}
              </a>
            ))}
          </div>
          <button className="vxh-arr" style={{ visibility: edge.r ? 'visible' : 'hidden' }} onClick={() => slide(1)} aria-label="Scroll right"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg></button>
        </nav>
        <div className="vxh-tools">
          <span className="vxh-lf"><LangFlag dark={dark} /></span>
          <button className="vxh-ts" onClick={() => setSOpen(true)} aria-label="Search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg></button>
          <button onClick={toggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
            {dark ? <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg> : <svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>}
          </button>
          <button className="vxh-mi2" onClick={() => setOpen(true)} aria-label="Open menu"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10" /></svg></button>
        </div>
      </div>
      <MenuPanel open={open} onClose={() => setOpen(false)} groups={defaultMenu(menu || [])} />
      <SearchOverlay open={sOpen} onClose={() => setSOpen(false)} />
    </header>
  );
}

const CSS = `
.vxh{position:sticky;top:0;z-index:60;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#fff;line-height:1}
.vxh *{box-sizing:border-box}
.vxh img{max-width:none}
.vxh a{color:inherit;text-decoration:none}
.vxh svg{width:21px;height:21px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;display:block}
.vxh button{background:none;border:0;padding:0;margin:0;color:#fff;cursor:pointer;display:grid;place-items:center}
.vxh-bar{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;column-gap:24px;height:88px;padding:0 max(28px,calc((100% - 1360px)/2 + 28px));
  background:radial-gradient(60% 160% at 72% -30%,rgba(255,255,255,.08) 0%,rgba(255,255,255,0) 62%),conic-gradient(rgba(255,255,255,.03) 25%,transparent 0 50%,rgba(255,255,255,.03) 0 75%,transparent 0) 0 0/8px 8px,#0b0c10;box-shadow:0 4px 18px #0005}
.vxh-bar>*{align-self:center;min-width:0;margin:0}
.vxh-ml,.vxh-wl,.vxh-bl,.vxh-nl{display:none!important}
.vxh-lf{display:inline-flex;align-items:center}
.vxh-brand{display:flex;align-items:center;gap:0;height:64px;flex:none}
.vxh-blogo{height:56px;width:auto;max-width:130px;object-fit:contain;display:block;filter:drop-shadow(0 0 1px #ffffffaa)}
.vxh-btxt{font-family:var(--font-sport),Inter,sans-serif;font-size:28px;font-weight:700;font-style:italic;letter-spacing:.005em;text-transform:uppercase;line-height:1;display:block;white-space:nowrap;padding-right:2px}
.vxh-blogo+.vxh-btxt{margin-left:12px}
.vxh-btxt.sm{font-size:20px;max-width:200px;overflow:hidden;text-overflow:ellipsis}
.vxh-blogo{max-height:52px}
.vxh-blogo{max-height:36px}
.vxh-line{width:1px;height:50px;background:#ffffff59;margin:0 22px;flex:none;display:block}
.vxh-word{height:38px;width:auto;display:block}
.vxh-navw{display:flex;align-items:center;gap:8px;max-width:720px;justify-self:center;width:100%}
.vxh-nav{flex:1;min-width:0;display:flex;align-items:center;gap:4px;overflow-x:auto;scrollbar-width:none;scroll-behavior:smooth}
.vxh-nav::-webkit-scrollbar{display:none}
.vxh-nav a{flex:none;display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 13px 0 10px;border-radius:999px;font-size:12.5px;font-weight:600;white-space:nowrap;transition:.2s}
.vxh-nav a:hover{background:#ffffff24}
.vxh-nav a.on{background:#fff;color:#0b0c10}
.vxh-nav img{width:20px;height:20px;object-fit:contain;flex:none;filter:drop-shadow(0 0 1px #ffffffaa)}
.vxh-nav a.on img{filter:none}
.vxh-arr{flex:none;width:30px;height:30px;border-radius:50%;background:#ffffff26!important}
.vxh-arr:hover{background:#ffffff40!important}
.vxh-arr svg{width:16px;height:16px}
.vxh-tools{display:flex;align-items:center;gap:18px}
@media(max-width:900px){
  .vxh-bar{grid-template-columns:auto minmax(0,1fr) auto;height:auto;padding:12px 14px 10px;row-gap:10px}
  .vxh-mi{display:grid!important;grid-column:1;grid-row:1}
  .vxh-brand{grid-column:2;grid-row:1;justify-self:center;height:48px}
  .vxh-tools{grid-column:3;grid-row:1;gap:14px}.vxh-mi2{display:none!important}
  .vxh-navw{grid-column:1/-1;grid-row:2;max-width:none}
  .vxh-arr{display:none!important}
  .vxh-blogo{height:32px}.vxh-btxt{font-size:19px}.vxh-btxt.sm{font-size:14px;max-width:96px}.vxh-blogo+.vxh-btxt{margin-left:8px}
  .vxh-line{height:32px;margin:0 10px}.vxh-word{height:22px}
}
/* TELEFON: ana sayfadaki gibi beyaz başlık (karanlık modda siyah); solda menü + arama, ortada logolar, sağda bayrak + tema */
@media(max-width:900px){
  .vxh-bar{grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);padding:0 16px 10px;row-gap:0;column-gap:10px}
  .vxh-ml{display:flex!important;grid-column:1;grid-row:1;align-items:center;gap:14px;justify-self:start;height:68px}
  .vxh-mi{display:grid!important}
  .vxh-brand{grid-column:2;grid-row:1;justify-self:center;height:68px}
  .vxh-tools{grid-column:3;grid-row:1;justify-self:end;gap:14px}
  .vxh-ts,.vxh-mi2{display:none!important}
  .vxh-lf{display:none!important} /* telefonda bayrak sadece lig ve takım sayfalarında */
  .vxh svg{width:15px;height:15px}
  .vxh-navw{grid-column:1/-1;grid-row:2}
  .vxh-nav a{height:30px;font-size:11.5px;padding:0 11px 0 8px;gap:6px}
  .vxh-nav img{width:16px;height:16px}
  .vxh-bar{column-gap:6px}
  .vxh-ml{gap:12px}.vxh-tools{gap:12px!important}
  .vxh-word{height:26px}
  .vxh-blogo{height:24px;max-width:64px}
  .vxh-btxt{font-size:12.5px;max-width:78px;overflow:hidden;text-overflow:ellipsis}
  .vxh-line{height:24px;margin:0 7px}
  :not(.dk)>.vxh:not(.vxh-dk) .vxh-bar{background:#fff;box-shadow:none;border-bottom:1px solid #e8eaee;color:#111}
  :not(.dk)>.vxh:not(.vxh-dk){color:#111}
  :not(.dk)>.vxh:not(.vxh-dk) .vxh-bar svg{stroke:#111}
  :not(.dk)>.vxh:not(.vxh-dk) .vxh-bar button{color:#111}
  :not(.dk)>.vxh:not(.vxh-dk) .vxh-line{background:#d9dce3}
  :not(.dk)>.vxh:not(.vxh-dk) .vxh-word:not(.vxh-wl),:not(.dk)>.vxh:not(.vxh-dk) .vxh-blogo:not(.vxh-bl),:not(.dk)>.vxh:not(.vxh-dk) .vxh-nd{display:none!important}
  :not(.dk)>.vxh:not(.vxh-dk) .vxh-wl,:not(.dk)>.vxh:not(.vxh-dk) .vxh-bl,:not(.dk)>.vxh:not(.vxh-dk) .vxh-nl{display:block!important;filter:none}
  :not(.dk)>.vxh:not(.vxh-dk) .vxh-nav a{color:#111;background:#f1f3f6}
  :not(.dk)>.vxh:not(.vxh-dk) .vxh-nav a.on{background:#0b0c10;color:#fff}
  :not(.dk)>.vxh:not(.vxh-dk) .vxh-nav a.on .vxh-nl{filter:drop-shadow(0 0 1px #fff)}
}

@media(max-width:900px){
  /* oyuncu sayfası: başlığın altında lig şeridi yok */
  .vxh-nonav .vxh-navw{display:none!important}
  .vxh-nonav .vxh-bar{padding-bottom:0}
  /* logolar biraz sağa (görsel olarak ortalı dursun) */
  .vxh-brand{transform:translateX(10px)}
  /* karanlık mod: Premier League sayfasındaki gibi düz siyah başlık */
  .dk>.vxh .vxh-bar,.vxh.vxh-dk .vxh-bar{background:#0b0c10!important;box-shadow:none!important;border-bottom:1px solid #272c37}
  .dk>.vxh .vxh-nav a,.vxh.vxh-dk .vxh-nav a{background:transparent;color:#c4c9d4}
  .dk>.vxh .vxh-nav a.on,.vxh.vxh-dk .vxh-nav a.on{background:#fff;color:#0b0c10}
  .dk>.vxh .vxh-line,.vxh.vxh-dk .vxh-line{background:#ffffff40}
}

/* MASAÜSTÜ: düz siyah başlık (lig sayfalarındaki gibi); ortadaki şerit dar (≈470px), ortalı, küçük yazılı, kaydırmalı */
@media(min-width:901px){
  .vxh-bar{background:#0b0c10!important;box-shadow:none!important}
  .vxh-navw{max-width:470px;width:auto;justify-self:center;justify-content:center;min-width:0}
  .vxh-nav{flex:0 1 auto;justify-content:safe center}
  .vxh-nav a{height:30px;font-size:11.5px;padding:0 10px 0 8px;gap:6px}
  .vxh-nav img{width:16px;height:16px}
}

`;

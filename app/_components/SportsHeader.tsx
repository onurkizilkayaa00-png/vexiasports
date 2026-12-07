'use client';
// Ortak üst bilgi (branş ve alt kategori sayfaları, oyuncu sayfası): lig sayfalarındaki gibi siyah bant.
// Solda branşın/ligin logosu (yoksa adı), çizgi, VEXIA SPORTS; ortada alt kategoriler; sağda arama ve menü.
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';

export type NavItem = { name: string; href: string; logo?: string; on?: boolean };
export type MenuGroup = { title: string; items: NavItem[] };

export default function SportsHeader({ badge, badgeLogo, badgeHref = '/', nav, menu }: { badge: string; badgeLogo?: string; badgeHref?: string; nav: NavItem[]; menu: MenuGroup[] }) {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ l: false, r: false });
  const sync = () => {
    const n = navRef.current;
    if (!n) return;
    setEdge({ l: n.scrollLeft > 4, r: n.scrollLeft + n.clientWidth < n.scrollWidth - 4 });
  };
  useEffect(() => {
    sync();
    const on = navRef.current?.querySelector('a.on') as HTMLElement | null;
    if (on && navRef.current) navRef.current.scrollLeft = on.offsetLeft - navRef.current.clientWidth / 2 + on.clientWidth / 2;
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [open]);
  const slide = (d: number) => navRef.current?.scrollBy({ left: d * 260, behavior: 'smooth' });

  return (
    <header className="vh">
      <style>{CSS}</style>
      <div className="bar">
        <button className="mi" onClick={() => setOpen(true)} aria-label="Open menu"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10" /></svg></button>
        <a className="br" href={badgeHref}>
          {badgeLogo ? <img className="bl" src={badgeLogo} alt={badge} /> : <span className="bt">{badge}</span>}
          <span className="vl" />
          <img className="vx" src="/logo-wordmark-white.png" alt="Vexia Sports" />
        </a>
        <nav className="nw">
          <button className="na" style={{ visibility: edge.l ? 'visible' : 'hidden' }} onClick={() => slide(-1)} aria-label="Scroll left"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6" /></svg></button>
          <div className="nv" ref={navRef} onScroll={sync}>
            {nav.map((n) => (
              <a key={n.href + n.name} href={n.href} className={n.on ? 'on' : ''}>
                {n.logo && <img src={n.logo} alt="" />}
                {n.name}
              </a>
            ))}
          </div>
          <button className="na" style={{ visibility: edge.r ? 'visible' : 'hidden' }} onClick={() => slide(1)} aria-label="Scroll right"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6" /></svg></button>
        </nav>
        <div className="tl">
          <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <button className="mi2" onClick={() => setOpen(true)} aria-label="Open menu"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10" /></svg></button>
        </div>
      </div>
      {open && (
        <div className="mn" onClick={() => setOpen(false)}>
          <div className="pn" onClick={(e) => e.stopPropagation()}>
            <div className="ph">
              <a href="/"><img src="/logo-wordmark-white.png" alt="Vexia Sports" /></a>
              <button onClick={() => setOpen(false)} aria-label="Close menu"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
            </div>
            {menu.map((g) => (
              <div key={g.title} className="gr">
                <h6>{g.title}</h6>
                <div>{g.items.map((i) => <a key={i.href} href={i.href} className={i.on ? 'on' : ''}>{i.name}</a>)}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

const CSS = `
.vh{position:sticky;top:0;z-index:60;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#fff;line-height:1}
.vh *{box-sizing:border-box}
.vh img{max-width:none}
.vh .bar>*{align-self:center;min-width:0}
.vh .bar{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;column-gap:22px;height:88px;padding:0 max(28px,calc((100% - 1360px)/2 + 28px));
  background:radial-gradient(60% 160% at 72% -30%,rgba(255,255,255,.08) 0%,rgba(255,255,255,0) 62%),conic-gradient(rgba(255,255,255,.03) 25%,transparent 0 50%,rgba(255,255,255,.03) 0 75%,transparent 0) 0 0/8px 8px,#0b0c10;box-shadow:0 4px 18px #0005}
.vh a{color:inherit;text-decoration:none}
.vh svg{width:21px;height:21px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.vh button{background:none;border:0;padding:0;color:#fff;cursor:pointer;display:grid;place-items:center}
.vh .mi{display:none}
.vh .br{display:flex;align-items:center;flex:none;height:64px}
.vh .bl{height:58px;width:auto;max-width:140px;object-fit:contain;display:block;filter:drop-shadow(0 0 1px #ffffff80)}
.vh .bt{font-family:var(--font-sport),Inter,sans-serif;font-size:27px;font-weight:800;font-style:italic;letter-spacing:.01em;text-transform:uppercase;line-height:1;max-width:260px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding-right:2px}
.vh .vl{width:1px;height:54px;background:#ffffff59;margin:0 24px;flex:none}
.vh .vx{height:40px;width:auto;display:block}
.vh .nw{display:flex;align-items:center;gap:8px;min-width:0;max-width:700px;justify-self:center;width:100%}
.vh .nv{flex:1;min-width:0;display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;scroll-behavior:smooth}
.vh .nv::-webkit-scrollbar{display:none}
.vh .nv a{flex:none;display:inline-flex;align-items:center;gap:7px;padding:7px 12px 7px 9px;border-radius:999px;font-size:12.5px;font-weight:600;white-space:nowrap;transition:.2s}
.vh .nv a:hover{background:#ffffff24}
.vh .nv a.on{background:#fff;color:#0b0c10}
.vh .nv img{width:20px;height:20px;object-fit:contain;flex:none;filter:drop-shadow(0 0 1px #ffffff90)}
.vh .na{flex:none;width:30px;height:30px;border-radius:50%;background:#ffffff26}
.vh .na:hover{background:#ffffff40}
.vh .na svg{width:16px;height:16px}
.vh .tl{display:flex;align-items:center;gap:18px}
.vh .mn{position:fixed;inset:0;background:#0009;z-index:100;animation:vhf .2s}
@keyframes vhf{from{opacity:0}}
.vh .pn{position:absolute;top:0;right:0;bottom:0;width:min(420px,100%);background:#0b0c10;overflow-y:auto;padding:22px 26px 40px;animation:vhs .25s}
@keyframes vhs{from{transform:translateX(30px);opacity:0}}
.vh .ph{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px}
.vh .ph img{height:26px}
.vh .gr{margin-bottom:22px}
.vh h6{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#9ca3af;margin:0 0 10px;font-weight:700}
.vh .gr div{display:flex;flex-wrap:wrap;gap:6px}
.vh .gr a{padding:7px 12px;border:1px solid #ffffff26;border-radius:999px;font-size:13px;font-weight:600}
.vh .gr a:hover,.vh .gr a.on{background:#fff;color:#0b0c10}
@media(max-width:900px){
  .vh .bar{grid-template-columns:auto minmax(0,1fr) auto;height:auto;padding:12px 14px 10px;row-gap:10px}
  .vh .mi{display:grid;grid-column:1;grid-row:1}
  .vh .br{grid-column:2;grid-row:1;justify-self:center}
  .vh .tl{grid-column:3;grid-row:1}.vh .mi2{display:none}
  .vh .nw{grid-column:1/-1;grid-row:2;max-width:none}
  .vh .na{display:none}
  .vh .br{height:48px}.vh .bl{height:42px}.vh .bt{font-size:19px;max-width:130px}.vh .vl{height:34px;margin:0 12px}.vh .vx{height:24px}
}
`;

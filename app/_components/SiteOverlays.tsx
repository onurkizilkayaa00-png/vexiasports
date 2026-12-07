'use client';
// Site geneli: arama penceresi ve menü paneli (ana sayfa, lig/takım sayfaları, branş sayfaları ortak kullanır).
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import { BRANCHES } from '@/app/_lib/sports';

export type MenuItem = { name: string; href: string; on?: boolean };
export type MenuGroup = { title: string; items: MenuItem[] };

export const LEAGUE_LINKS: MenuItem[] = [
  { name: 'Premier League', href: '/premier-league' }, { name: 'LaLiga', href: '/laliga' }, { name: 'Serie A', href: '/seria' }, { name: 'Bundesliga', href: '/bundesliga' },
  { name: 'Ligue 1', href: '/ligue1' }, { name: 'Süper Lig', href: '/turkish-super-league' }, { name: 'Primeira Liga', href: '/primeira-liga' }, { name: 'Eredivisie', href: '/eredivisie' },
  { name: 'Champions League', href: '/championsleague' }, { name: 'Europa League', href: '/europa-league' }, { name: 'Conference League', href: '/conference-league' }, { name: 'NBA', href: '/nba' },
];
export const defaultMenu = (extra: MenuGroup[] = []): MenuGroup[] => [
  ...extra,
  { title: 'Leagues', items: LEAGUE_LINKS },
  { title: 'Sports', items: BRANCHES.map((b) => ({ name: b.name, href: b.href || `/sport/${b.slug}` })) },
];

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState('');
  useEffect(() => {
    if (!open) return;
    setTimeout(() => ref.current?.focus(), 30);
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="vso" onClick={onClose}>
      <style>{CSS}</style>
      <form className="box" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (q.trim()) window.location.href = `/search?q=${encodeURIComponent(q.trim())}`; }}>
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search teams, players, leagues, sports…" aria-label="Search" />
        <button type="submit">Search</button>
      </form>
      <div className="hint" onClick={(e) => e.stopPropagation()}>
        {['Galatasaray', 'Real Madrid', 'Arsenal', 'Lakers', 'Formula 1', 'Tennis', 'UFC'].map((x) => <a key={x} href={`/search?q=${encodeURIComponent(x)}`}>{x}</a>)}
      </div>
    </div>
  );
}

export function MenuPanel({ open, onClose, groups }: { open: boolean; onClose: () => void; groups: MenuGroup[] }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="vmn" onClick={onClose}>
      <style>{CSS}</style>
      <div className="pnl" onClick={(e) => e.stopPropagation()}>
        <div className="phd">
          <a href="/"><img src="/logo-wordmark-white.png" alt="Vexia Sports" /></a>
          <button onClick={onClose} aria-label="Close menu"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        </div>
        {groups.map((g) => (
          <div key={g.title} className="grp">
            <h6>{g.title}</h6>
            <div>{g.items.map((i) => <a key={i.href + i.name} href={i.href} className={i.on ? 'on' : ''}>{i.name}</a>)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* tema: sayfa kökündeki "dk" sınıfı + ana sayfayla aynı anahtar */
export function useTheme(rootSel = '[data-vx-root]') {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    try { setDark(localStorage.getItem('sp-theme') === 'dark'); } catch {}
  }, []);
  useEffect(() => {
    document.querySelectorAll(rootSel).forEach((el) => el.classList.toggle('dk', dark));
  }, [dark, rootSel]);
  const toggle = () => setDark((d) => { try { localStorage.setItem('sp-theme', d ? 'light' : 'dark'); } catch {} return !d; });
  return [dark, toggle] as const;
}

const CSS = `
.vso,.vmn{position:fixed;inset:0;z-index:200;font-family:Inter,system-ui,sans-serif;animation:vxf .18s}
@keyframes vxf{from{opacity:0}}
.vso{background:#08090ce6;backdrop-filter:blur(6px);display:flex;flex-direction:column;align-items:center;padding:14vh 18px 0}
.vso .box{width:min(720px,100%);display:flex;align-items:center;gap:12px;background:#fff;border-radius:16px;padding:10px 10px 10px 18px;box-shadow:0 20px 60px #0008}
.vso .box svg{width:22px;height:22px;stroke:#6b7280;fill:none;stroke-width:2;flex:none}
.vso input{flex:1;min-width:0;border:0;outline:0;font:inherit;font-size:18px;color:#0b0d12;background:transparent;padding:10px 0}
.vso button{border:0;background:#e5182a;color:#fff;font-weight:700;border-radius:10px;padding:12px 18px;cursor:pointer;font:inherit;font-weight:700}
.vso .hint{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:18px}
.vso .hint a{color:#fff;border:1px solid #ffffff40;border-radius:999px;padding:7px 13px;font-size:13px;text-decoration:none}
.vso .hint a:hover{background:#fff;color:#0b0d12}
.vmn{background:#0009}
.vmn .pnl{position:absolute;top:0;right:0;bottom:0;width:min(420px,100%);background:#0b0c10;color:#fff;overflow-y:auto;padding:22px 26px 40px;animation:vxs .25s}
@keyframes vxs{from{transform:translateX(30px);opacity:0}}
.vmn .phd{display:flex;align-items:center;justify-content:space-between;margin-bottom:22px}
.vmn .phd img{height:26px;width:auto}
.vmn .phd button{background:none;border:0;cursor:pointer;display:grid;place-items:center}
.vmn svg{width:22px;height:22px;stroke:#fff;fill:none;stroke-width:2;stroke-linecap:round}
.vmn .grp{margin-bottom:22px}
.vmn h6{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#9ca3af;margin:0 0 10px;font-weight:700}
.vmn .grp div{display:flex;flex-wrap:wrap;gap:6px}
.vmn .grp a{padding:7px 12px;border:1px solid #ffffff26;border-radius:999px;font-size:13px;font-weight:600;color:#fff;text-decoration:none}
.vmn .grp a:hover,.vmn .grp a.on{background:#fff;color:#0b0c10}
`;

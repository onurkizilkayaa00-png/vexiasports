'use client';
// Site geneli: arama penceresi ve menü paneli (ana sayfa, lig/takım sayfaları, branş sayfaları ortak kullanır).
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';
import { BRANCHES } from '@/app/_lib/sports';
import { swapLang } from '@/app/_lib/i18n';
import { useLang } from '@/app/_components/Lang';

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
  const { t, lp } = useLang();
  if (!open) return null;
  return (
    <div className="vso" onClick={onClose}>
      <style>{CSS}</style>
      <form className="box" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (q.trim()) window.location.href = lp(`/search?q=${encodeURIComponent(q.trim())}`); }}>
        <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Search teams, players, leagues, sports…')} aria-label={t('Search')} />
        <button type="submit">{t('Search')}</button>
      </form>
      <div className="hint" onClick={(e) => e.stopPropagation()}>
        {['Galatasaray', 'Real Madrid', 'Arsenal', 'Lakers', 'Formula 1', 'Tennis', 'UFC'].map((x) => <a key={x} href={lp(`/search?q=${encodeURIComponent(x)}`)}>{t(x)}</a>)}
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
  const { lang, t, lp } = useLang();
  const pickLang = (k: 'en' | 'tr') => {
    try { localStorage.setItem('vx-lang', k); document.cookie = `vx-lang=${k};path=/;max-age=31536000`; } catch {}
    if (k !== lang) window.location.href = swapLang(window.location.pathname, k) + window.location.search;
  };
  if (!open) return null;
  return (
    <div className="vmn" onClick={onClose}>
      <style>{CSS}</style>
      <div className="pnl" onClick={(e) => e.stopPropagation()}>
        <div className="phd">
          <a href={lp('/')}><img src="/logo-wordmark-white.png" alt="Vexia Sports" /></a>
          <button onClick={onClose} aria-label="Close menu"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        </div>
        <div className="grp lng">
          <h6>{t('Language')}</h6>
          <div>
            {LANGS.map((l) => (
              <button key={l.k} className={lang === l.k ? 'on' : ''} onClick={() => pickLang(l.k as 'en' | 'tr')}>{l.flag}<span>{l.name}</span></button>
            ))}
          </div>
        </div>
        {groups.map((g) => (
          <div key={g.title} className="grp">
            <h6>{t(g.title)}</h6>
            <div>{g.items.map((i) => <a key={i.href + i.name} href={lp(i.href)} className={i.on ? 'on' : ''}>{t(i.name)}</a>)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* dil seçimi (bayraklı) */
const LANGS = [
  { k: 'en', name: 'English', flag: <svg className="flg" viewBox="0 0 60 30"><clipPath id="vxuk"><path d="M0 0v30h60V0z" /></clipPath><g clipPath="url(#vxuk)"><path d="M0 0v30h60V0z" fill="#012169" /><path d="M0 0l60 30m0-30L0 30" stroke="#fff" strokeWidth="6" /><path d="M0 0l60 30m0-30L0 30" stroke="#C8102E" strokeWidth="2.4" /><path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" /><path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" /></g></svg> },
  { k: 'tr', name: 'Türkçe', flag: <svg className="flg" viewBox="0 -30000 90000 60000"><path fill="#e30a17" d="M0-30000h90000v60000H0z" /><path fill="#fff" d="M41750 0l13568-4408-8386 11541V-7133l8386 11541zm925 8021a15000 15000 0 1 1 0-16042 12000 12000 0 1 0 0 16042z" /></svg> },
];

/* tema: sayfa kökündeki "dk" sınıfı + ana sayfayla aynı anahtar */
/* telefon başlığında bayrak: dokununca İngilizce / Türkçe seçimi */
export function LangFlag({ dark = false }: { dark?: boolean }) {
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  const cur = LANGS.find((l) => l.k === lang) || LANGS[0];
  const go = (k: string) => {
    setOpen(false);
    try { localStorage.setItem('vx-lang', k); document.cookie = `vx-lang=${k};path=/;max-age=31536000`; } catch {}
    if (k !== lang) window.location.href = swapLang(window.location.pathname, k as 'en' | 'tr') + window.location.search;
  };
  return (
    <span className={'vxlf' + (dark ? ' dk' : '')}>
      <style>{LF_CSS}</style>
      <button type="button" className="vxlf-b" aria-label="Language" onClick={() => setOpen((o) => !o)}>{cur.flag}</button>
      {open && (
        <span className="vxlf-m">
          {LANGS.map((l) => (
            <button key={l.k} type="button" className={l.k === lang ? 'on' : ''} onClick={() => go(l.k)}>{l.flag}<span>{l.name}</span></button>
          ))}
        </span>
      )}
    </span>
  );
}
const LF_CSS = `
.vxlf{position:relative;display:inline-flex;align-items:center}
.vxlf-b{background:none;border:0;padding:0;cursor:pointer;display:grid;place-items:center}
.vxlf .flg{width:22px;height:15px;border-radius:3px;display:block;box-shadow:0 0 0 1px #0002;stroke:none!important}
@media(max-width:900px){.vxlf .flg{width:18px;height:12px;border-radius:2px}}
.vxlf-m{position:absolute;top:calc(100% + 10px);right:-6px;z-index:90;display:flex;flex-direction:column;gap:4px;padding:6px;border-radius:12px;background:#fff;box-shadow:0 10px 30px #0003;min-width:130px}
.vxlf-m button{display:flex;align-items:center;gap:9px;padding:8px 10px;border:0;border-radius:8px;background:none;color:#111;font:600 13px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap}
.vxlf-m button.on{background:#f1f3f6}
.vxlf.dk .vxlf-m{background:#1a1d24}.vxlf.dk .vxlf-m button{color:#fff}.vxlf.dk .vxlf-m button.on{background:#2a2e38}
`;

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
.vmn svg{width:22px!important;height:22px!important;stroke:#fff!important;fill:none;stroke-width:2;stroke-linecap:round}
.vmn .phd button{width:40px;height:40px;margin-right:-8px}
.vmn .grp{margin-bottom:22px}
.vmn h6{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#9ca3af;margin:0 0 10px;font-weight:700}
.vmn .grp div{display:flex;flex-wrap:wrap;gap:6px}
.vmn .lng div{flex-wrap:nowrap}
.vmn .lng button{display:inline-flex;align-items:center;gap:9px;padding:7px 14px 7px 9px;border:1px solid #ffffff26;border-radius:999px;background:none;color:#fff;font-size:13px;font-weight:600;cursor:pointer}
.vmn .lng button.on{background:#fff;color:#0b0c10;border-color:#fff}
.vmn .lng .flg{width:24px!important;height:16px!important;border-radius:3px;stroke:none!important;display:block;flex:none}
.vmn .grp a{padding:7px 12px;border:1px solid #ffffff26;border-radius:999px;font-size:13px;font-weight:600;color:#fff;text-decoration:none}
.vmn .grp a:hover,.vmn .grp a.on{background:#fff;color:#0b0c10}
`;

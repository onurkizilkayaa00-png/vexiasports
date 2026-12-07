// Ortak üst bilgi (yeni sayfalar: branşlar, oyuncular): siyah şerit, logo, branş + lig menüsü.
/* eslint-disable @next/next/no-img-element */
import { BRANCHES } from '@/app/_lib/sports';

const LEAGUES: [string, string][] = [
  ['Premier League', '/premier-league'], ['LaLiga', '/laliga'], ['Serie A', '/seria'], ['Bundesliga', '/bundesliga'], ['Ligue 1', '/ligue1'],
  ['Süper Lig', '/turkish-super-league'], ['Champions League', '/championsleague'], ['NBA', '/nba'],
];

export default function SportsHeader({ active }: { active?: string }) {
  return (
    <header className="vh">
      <style>{CSS}</style>
      <div className="w">
        <a href="/" className="lg" aria-label="Vexia Sports home"><img src="/logo-wordmark-white.png" alt="The Vexia Sports" /></a>
        <nav>
          {LEAGUES.map(([n, h]) => <a key={h} href={h} className={active === h ? 'on' : ''}>{n}</a>)}
          <span className="sep" />
          {BRANCHES.map((b) => {
            const h = b.href || `/sport/${b.slug}`;
            return <a key={b.slug} href={h} className={active === h ? 'on' : ''}>{b.short}</a>;
          })}
        </nav>
      </div>
    </header>
  );
}

const CSS = `
.vh{position:sticky;top:0;z-index:50;background:#08090c;color:#fff;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif;border-bottom:1px solid #ffffff14}
.vh .w{max-width:1360px;margin:0 auto;padding:0 28px;height:68px;display:flex;align-items:center;gap:28px}
.vh .lg{flex:none}.vh .lg img{height:28px;width:auto;display:block}
.vh nav{flex:1;min-width:0;display:flex;align-items:center;gap:6px;overflow-x:auto;scrollbar-width:none;mask-image:linear-gradient(90deg,#000 92%,#0000)}
.vh nav::-webkit-scrollbar{display:none}
.vh nav a{flex:none;padding:8px 12px;border-radius:999px;font-size:13px;font-weight:600;color:#d1d5db;text-decoration:none;white-space:nowrap}
.vh nav a:hover{color:#fff;background:#ffffff14}
.vh nav a.on{background:#e5182a;color:#fff}
.vh .sep{flex:none;width:1px;height:20px;background:#ffffff26;margin:0 6px}
@media(max-width:640px){.vh .w{padding:0 14px;gap:14px;height:58px}.vh .lg img{height:20px}}
`;

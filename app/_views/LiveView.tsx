// Canlı skorlar ve sonuçlar sayfası (İngilizce: /live, Türkçe: /tr/live). Tüm branşlardan o anki canlı maçlar ve
// biten maçlar, lig lig listelenir (ESPN). Sayfa her dakika kendini yeniler.
import SportsHeader from '@/app/_components/SportsHeader';
import SportsFooter from '@/app/_components/SportsFooter';
import LiveBoard, { type LiveGroup } from '@/app/_components/LiveBoard';
import { LangProvider } from '@/app/_components/Lang';
import { THEME_BOOT } from '@/app/_lib/theme';
import { BRANCHES, branchHref, scoresFor } from '@/app/_lib/sports';
import { tr, type Lang } from '@/app/_lib/i18n';

/* [ESPN yolu, görünen ad, branş] */
const PATHS: [string, string, string][] = [
  ['soccer/uefa.champions', 'UEFA Champions League', 'Football'], ['soccer/uefa.europa', 'Europa League', 'Football'],
  ['soccer/uefa.europa.conf', 'Conference League', 'Football'], ['soccer/tur.1', 'Süper Lig', 'Football'], ['soccer/eng.1', 'Premier League', 'Football'],
  ['soccer/esp.1', 'LaLiga', 'Football'], ['soccer/ita.1', 'Serie A', 'Football'], ['soccer/ger.1', 'Bundesliga', 'Football'],
  ['soccer/fra.1', 'Ligue 1', 'Football'], ['soccer/por.1', 'Primeira Liga', 'Football'], ['soccer/ned.1', 'Eredivisie', 'Football'],
  ['soccer/usa.1', 'MLS', 'Football'], ['basketball/nba', 'NBA', 'Basketball'], ['basketball/wnba', 'WNBA', 'Basketball'],
  ['basketball/mens-college-basketball', 'NCAA Basketball', 'Basketball'], ['football/nfl', 'NFL', 'American Football'],
  ['football/college-football', 'College Football', 'American Football'], ['hockey/nhl', 'NHL', 'Hockey'], ['baseball/mlb', 'MLB', 'Baseball'],
  ['tennis/atp', 'ATP', 'Tennis'], ['tennis/wta', 'WTA', 'Tennis'], ['mma/ufc', 'UFC', 'MMA'], ['racing/f1', 'Formula 1', 'Motorsport'],
  ['golf/pga', 'PGA Tour', 'Golf'], ['cricket/8048', 'Cricket', 'Cricket'], ['rugby-league/3', 'Rugby League', 'Rugby'],
];

export default async function LiveView({ lang }: { lang: Lang }) {
  const t = (x: string) => tr(lang, x);
  const lists = await Promise.all(PATHS.map(([p]) => scoresFor([p], 40)));
  const groups: LiveGroup[] = PATHS.map(([, label, branch], i) => ({ label: t(label), branch: t(branch), items: lists[i] })).filter((g) => g.items.length);
  const nav = BRANCHES.filter((b) => !b.group).slice(0, 12).map((b) => ({ name: b.short, href: branchHref(b) }));
  return (
    <LangProvider lang={lang}>
      <div className="vsp" data-vx-root>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
        <style>{CSS}</style>
        <SportsHeader badge="Live Scores" badgeHref="/live" nav={nav} />
        <main className="w">
          <LiveBoard groups={groups} now={Date.now()} />
        </main>
        <SportsFooter lang={lang} />
      </div>
    </LangProvider>
  );
}

const CSS = `
.vsp{min-height:100vh;background:#f5f6f8;color:#0b0c10;font-family:Inter,system-ui,sans-serif}
.vsp.dk{background:#0b0d12;color:#e5e7eb}
.vsp .w{max-width:1100px;margin:0 auto;padding:28px 24px 60px}
@media(max-width:640px){.vsp .w{padding:18px 14px 40px}}
`;

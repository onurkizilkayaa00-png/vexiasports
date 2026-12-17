// Canlı skorlar ve sonuçlar sayfası (İngilizce: /live, Türkçe: /tr/live). Sitedeki liglerin o günkü tüm maçları
// tek sayfada: önce branş adı, altında lig lig liste (saat, durum, ev sahibi, skor, deplasman). Üstte gün seçimi.
import SportsHeader from '@/app/_components/SportsHeader';
import SportsFooter from '@/app/_components/SportsFooter';
import LiveBoard, { type LiveGroup } from '@/app/_components/LiveBoard';
import { LangProvider } from '@/app/_components/Lang';
import { THEME_BOOT } from '@/app/_lib/theme';
import { BRANCHES, branchHref, leagueLogo, leagueLogoLight, scoresFor } from '@/app/_lib/sports';
import { tr, type Lang } from '@/app/_lib/i18n';
import { CAL } from '@/app/_lib/ttl';
import { headers } from 'next/headers';

/* [ESPN yolu, görünen ad, branş] – yalnızca sitede sayfası olan ligler */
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

export default async function LiveView({ lang, date }: { lang: Lang; date?: string }) {
  const t = (x: string) => tr(lang, x);
  const d = date && /^\d{8}$/.test(date) ? date : undefined;
  // ESPN tarih verilmezse "güncel hafta"yı döndürüyor (bugün oynanmayan maçlar da geliyordu). Seçili günün bir önceki ve
  // bir sonraki gününü birlikte çekiyoruz; ziyaretçinin saat dilimine göre o güne düşmeyen maçları LiveBoard ayıklıyor.
  const ymd = (x: Date) => x.toISOString().slice(0, 10).replace(/-/g, '');
  const base = d ? new Date(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8), 12)) : new Date();
  const three = [-1, 0, 1].map((k) => ymd(new Date(base.getTime() + k * 86400e3))); // ESPN aralık (A-B) kabul etmiyor
  const dayList = async (p: string) => {
    const all = (await Promise.all(three.map((x) => scoresFor([p], 200, x, CAL)))).flat();
    return all.filter((m, i) => all.findIndex((o) => o.id === m.id) === i);
  };
  const [lists, logos, logosDark] = await Promise.all([
    Promise.all(PATHS.map(([p]) => dayList(p))),
    Promise.all(PATHS.map(([p]) => leagueLogoLight(p))),
    Promise.all(PATHS.map(([p]) => leagueLogo(p))),
  ]);
  // yayın kanalı: ücretsiz ve maç bazında doğru veri yalnızca ABD için var (ESPN). Ziyaretçi ABD'den değilse kanal gösterilmez.
  const country = (await headers()).get('x-vercel-ip-country') || '';
  const us = country === 'US';
  const groups: LiveGroup[] = PATHS.map(([, label, branch], i) => ({ label: t(label), branch: t(branch), logo: logos[i], logoDark: logosDark[i], items: lists[i].map((m) => (us ? m : { ...m, tv: undefined })) })).filter((g) => g.items.length);
  const nav = BRANCHES.filter((b) => !b.group).slice(0, 12).map((b) => ({ name: b.short, href: branchHref(b) }));
  return (
    <LangProvider lang={lang}>
      <div className="vsp" data-vx-root>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
        <style>{CSS}</style>
        <SportsHeader badge="Results" badgeHref="/live" nav={nav} />
        <main className="w">
          <LiveBoard groups={groups} date={d} now={Date.now()} />
        </main>
        <SportsFooter lang={lang} />
      </div>
    </LangProvider>
  );
}

const CSS = `
.vsp{min-height:100vh;background:#f2f3f6;color:#0b0c10;font-family:Inter,system-ui,sans-serif}
.vsp.dk{background:#0b0d12;color:#e5e7eb}
.vsp .w{max-width:980px;margin:0 auto;padding:24px 20px 60px}
@media(max-width:640px){.vsp .w{padding:14px 10px 40px}}
`;

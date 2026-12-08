// Ortak alt bilgi (yeni sayfalar için): her zaman siyah, bülten yok; kategoriler + ligler + şirket bağlantıları.
import { lp, tr, type Lang } from '@/app/_lib/i18n';

const SPORTS: string[] = ["Football / Soccer", "American Football", "Basketball", "Baseball", "Field Hockey / Ice Hockey", "Cricket", "Tennis", "Boxing", "Formula 1 / Motor Racing", "Volleyball", "Table Tennis", "Rugby", "Golf", "Athletics (Track and Field)", "Badminton", "Swimming", "Gymnastics", "Cycling", "Wrestling", "Mixed Martial Arts (MMA)", "Skiing", "Surfing", "Handball", "Equestrian / Horse Riding", "Skateboarding", "Bowling", "Judo", "Archery", "Weightlifting", "Snooker / Billiard"];
const LEAGUES: [string, string][] = [["Premier League", "/premier-league"], ["LaLiga", "/laliga"], ["Serie A", "/seria"], ["Bundesliga", "/bundesliga"], ["Ligue 1", "/ligue1"], ["Turkish Super League", "/turkish-super-league"], ["Primeira Liga", "/primeira-liga"], ["Eredivisie", "/eredivisie"], ["Champions League", "/championsleague"], ["Europa League", "/europa-league"], ["Conference League", "/conference-league"], ["NBA", "/nba"]];
const CO: [string, string][] = [["About Us", "https://thevexia.com/about"], ["Editorial Standards", "https://thevexia.com/editorial-standards"], ["Contact Us", "https://thevexia.com/contact"], ["Privacy Policy", "https://thevexia.com/privacy-policy"], ["Terms of Service", "https://thevexia.com/terms-of-service"]];

const CSS = `
.vf{margin-top:64px;background:#08090c;color:#9ca3af;padding-top:56px;font-size:13px;font-family:Inter,system-ui,-apple-system,"Segoe UI",sans-serif}
.vf a{color:inherit;text-decoration:none}
.vf .w{max-width:1360px;margin:0 auto;padding:0 28px}
.vf .g{display:grid;grid-template-columns:1.4fr 2fr 1fr 1fr;gap:36px;padding-bottom:44px}
.vf .lg{height:76px;width:auto;display:block}
.vf .ab p{margin:16px 0 0;line-height:1.7;max-width:300px}
.vf h5{display:flex;align-items:center;gap:9px;color:#fff;font-size:12px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;margin:0 0 18px}
.vf h5::before{content:"";width:8px;height:12px;background:#e5182a;transform:skewX(-20deg);display:block}
.vf ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:11px}
.vf ul.two{display:grid;grid-template-columns:repeat(2,minmax(0,max-content));gap:11px 28px}
.vf li a{transition:.2s}.vf li a:hover{color:#fff;padding-left:4px}
.vf .bar{border-top:1px solid #ffffff1a;padding:20px 0 28px;display:flex;justify-content:space-between;gap:12px;font-size:12px;color:#6b7280}
.vf .bar a:hover{color:#fff}
@media(max-width:1100px){.vf .g{grid-template-columns:repeat(2,minmax(0,1fr));gap:32px}.vf .ab,.vf .sp{grid-column:1/-1}.vf ul.two{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:640px){.vf{margin-top:40px;padding-top:40px}.vf .w{padding:0 16px}.vf .bar{flex-direction:column}}
`;

export default function SportsFooter({ lang = 'en' }: { lang?: Lang }) {
  const t = (x: string) => tr(lang, x);
  return (
    <footer className="vf">
      <style>{CSS}</style>
      <div className="w">
        <div className="g">
          <div className="ab">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="lg" src="/logo-white.png" alt="The Vexia Sports" />
            <p>{t('Live scores, standings, breaking stories and shorts from the world of sport, all in one place and updated around the clock.')}</p>
          </div>
          <div className="sp">
            <h5>{t('Sports')}</h5>
            <ul className="two">{SPORTS.map((x) => <li key={x}><a href="#">{t(x)}</a></li>)}</ul>
          </div>
          <div>
            <h5>{t('Leagues')}</h5>
            <ul>{LEAGUES.map(([x, h]) => <li key={x}><a href={lp(lang, h)}>{t(x)}</a></li>)}</ul>
          </div>
          <div>
            <h5>{t('Company')}</h5>
            <ul>{CO.map(([x, h]) => <li key={x}><a href={h}>{t(x)}</a></li>)}</ul>
          </div>
        </div>
        <div className="bar">
          <span>{t('© 2026 The Vexia Sports. All rights reserved.')}</span>
          <span><a href="https://thevexia.com/privacy-policy">{t('Privacy')}</a> · <a href="https://thevexia.com/terms-of-service">{t('Terms')}</a> · <a href="https://thevexia.com/cookie-preferences">{t('Cookies')}</a></span>
        </div>
      </div>
    </footer>
  );
}

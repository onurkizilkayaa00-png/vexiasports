// Yalnızca ölçüm: aday RSS adresleri açılıyor mu, kaç haber, en yenisi kaç saat önce
import { parseFeed } from './lib/rss.mjs';
import { fetchText } from './lib/util.mjs';
const C = [
  'https://www.theguardian.com/football/bundesligafootball/rss', 'https://www.theguardian.com/football/laligafootball/rss',
  'https://www.theguardian.com/football/serieafootball/rss', 'https://www.theguardian.com/football/ligue1football/rss', 'https://www.theguardian.com/football/premierleague/rss',
  'https://feeds.bbci.co.uk/sport/football/premier-league/rss.xml', 'https://feeds.bbci.co.uk/sport/football/european/rss.xml',
  'https://www.skysports.com/rss/11095', 'https://www.skysports.com/rss/11096', 'https://www.skysports.com/rss/11097', 'https://www.skysports.com/rss/12691',
  'https://www.skysports.com/rss/0', 'https://www.espn.com/espn/rss/soccer/news', 'https://www.goal.com/feeds/en/news',
  'https://www.90min.com/feed', 'https://www.fourfourtwo.com/feeds/all', 'https://www.sportsmole.co.uk/football/rss.xml',
  'https://www.theguardian.com/football/championsleague/rss', 'https://www.theguardian.com/football/europa-league/rss',
  'https://www.theguardian.com/sport/basketball/rss', 'https://www.theguardian.com/sport/nfl/rss', 'https://www.theguardian.com/sport/formulaone/rss',
];
for (const u of C) {
  try {
    const items = parseFeed(await fetchText(u));
    const ages = items.map((i) => (Date.now() - Date.parse(i.published_at || 0)) / 3600000);
    console.log(`OK  ${items.length} haber, en yeni ${Math.min(...ages).toFixed(1)}s, <8s=${ages.filter((a) => a < 8).length}  ${u}`);
  } catch (e) { console.log(`YOK ${String(e.message).slice(0, 50)}  ${u}`); }
}

const UA = 'Mozilla/5.0 (compatible; VexiaSportsBot/1.0; +https://www.vexiasports.com)';
const feeds = [
 'https://www.fanatik.com.tr/rss/anasayfa.xml','https://www.fanatik.com.tr/rss','https://www.ntvspor.net/rss','https://www.ntvspor.net/rss/anasayfa',
 'https://www.trtspor.com.tr/rss/anasayfa.rss','https://www.trtspor.com.tr/rss','https://www.aspor.com.tr/rss/anasayfa.xml','https://www.sporx.com/_xml/rss.php',
 'https://www.ajansspor.com/rss','https://www.fotomac.com.tr/rss/anasayfa.xml','https://www.fotomac.com.tr/rss/futbol.xml','https://beinsports.com.tr/rss',
 'https://www.fotospor.com/rss','https://www.sporx.com/rss','https://www.ntvspor.net/rss/futbol',
 'https://www.espn.com/espn/rss/news','https://www.cbssports.com/rss/headlines/','https://sports.yahoo.com/rss/','https://www.goal.com/feeds/en/news',
 'https://www.eurosport.com/rss.xml','https://www.football365.com/feed','https://www.90min.com/posts.rss','https://bleacherreport.com/articles/feed',
 'https://www.skysports.com/rss/12040','https://feeds.bbci.co.uk/sport/rss.xml','https://www.marca.com/en/rss/portada.xml','https://www.nba.com/news/rss.xml',
];
for (const f of feeds) {
  try {
    const r = await fetch(f, { headers: { 'user-agent': UA } });
    const x = await r.text();
    const items = (x.match(/<item[\s>]/g) || []).length + (x.match(/<entry[\s>]/g) || []).length;
    const d = x.match(/<pubDate>([^<]+)/)?.[1] || x.match(/<updated>([^<]+)/)?.[1] || '';
    const img = /media:content|media:thumbnail|enclosure/.test(x);
    console.log('F', r.status, items, img ? 'img' : '-', d.slice(0, 25), f);
  } catch (e) { console.log('F ERR', e.message, f); }
}

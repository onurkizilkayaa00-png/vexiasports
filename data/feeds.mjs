const UA='Mozilla/5.0 (compatible; VexiaSportsBot/1.0; +https://vexiasports.com)';
const feeds={
 trthaber:'https://www.trthaber.com/spor_articles.rss',
 aa:'https://www.aa.com.tr/tr/rss/default?cat=spor',
 ntvspor:'https://www.ntvspor.net/rss',
 ntvspor2:'https://www.ntvspor.net/rss/futbol',
 fotomac:'https://www.fotomac.com.tr/rss/anasayfa.xml',
 fanatik:'https://www.fanatik.com.tr/rss',
 sabahspor:'https://www.sabah.com.tr/rss/spor.xml',
 hurriyet:'https://www.hurriyet.com.tr/rss/spor',
 milliyet:'https://www.milliyet.com.tr/rss/rssnew/sporrss.xml',
 sozcu:'https://www.sozcu.com.tr/feeds-rss-category-spor',
 cnnturk:'https://www.cnnturk.com/feed/rss/spor/news',
 ensonhaber:'https://www.ensonhaber.com/rss/spor.xml',
 bbcturkce:'https://feeds.bbci.co.uk/turkce/rss.xml',
 trtspor:'https://www.trtspor.com.tr/rss/anasayfa.rss',
 bing_gs:'https://www.bing.com/news/search?q=Galatasaray&format=rss&setmkt=tr-TR&setlang=tr-TR&cc=TR',
 bing_pl:'https://www.bing.com/news/search?q=Premier+Lig&format=rss&setmkt=tr-TR&setlang=tr-TR&cc=TR',
 gnews_tr:'https://news.google.com/rss/search?q=Galatasaray+when:7d&hl=tr&gl=TR&ceid=TR:tr',
};
for(const [k,u] of Object.entries(feeds)){
  try{const r=await fetch(u,{headers:{'user-agent':UA}});const t=await r.text();
   const items=t.match(/<item[\s>][\s\S]*?<\/item>/g)||[];
   const it=items[0]||'';
   const img=(it.match(/<(?:media:content|media:thumbnail|enclosure)[^>]*url="([^"]+)"/)||it.match(/<News:Image>([^<]+)/)||it.match(/<img[^>]*src="([^"]+)"/)||it.match(/<image>([^<]+)/)||[])[1];
   const title=(it.match(/<title>([\s\S]*?)<\/title>/)||[])[1];
   console.log(k,r.status,'items:',items.length,'| img:',(img||'-').slice(0,110),'|',(title||'').replace(/<!\[CDATA\[|\]\]>/g,'').slice(0,80));
  }catch(e){console.log(k,'ERR',e.message)}
}

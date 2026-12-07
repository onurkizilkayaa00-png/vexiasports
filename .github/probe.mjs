const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36';
const j=async(u,h={})=>{try{const r=await fetch(u,{headers:{'user-agent':UA,...h}});const t=await r.text();try{return [r.status,JSON.parse(t)]}catch{return [r.status,t.slice(0,300)]}}catch(e){return [0,String(e)]}};
const show=async(label,u,f=(d)=>JSON.stringify(d).slice(0,600),h)=>{const [s,d]=await j(u,h);console.log('\n#',label,s,u);try{console.log('  ',typeof d==='object'?f(d):String(d).slice(0,300))}catch(e){console.log('  ERR',e.message)}};
const S='https://site.api.espn.com/apis/site/v2/sports', W='https://site.web.api.espn.com/apis/common/v3/sports', V2='https://site.api.espn.com/apis/v2/sports';
// euroleague
await show('EL feeds','https://feeds.incrowdsports.com/provider/euroleague-feeds/v3/competitions/E/seasons/E2026/standings');
await show('EL api-live','https://api-live.euroleague.net/v2/competitions/E/seasons/E2026/rounds/10/basicstandings');
await show('EL api-live2','https://api-live.euroleague.net/v3/competitions/E/seasons/E2026/standings');
await show('EL clubs','https://feeds.incrowdsports.com/provider/euroleague-feeds/v2/competitions/E/seasons/E2026/clubs');
// motogp pulselive
await show('MGP seasons','https://api.motogp.pulselive.com/motogp/v1/results/seasons',(d)=>JSON.stringify(d.slice?.(0,2)));
await show('FE','https://api.formula-e.pulselive.com/formula-e/v1/championships?statuses=Present',(d)=>JSON.stringify(d).slice(0,400));
// espn misc
await show('UECL std',`${V2}/soccer/uefa.europa.conf/standings`,(d)=>(d.children||[]).map(c=>c.name+':'+c.standings?.entries?.length).join(','));
await show('range',`${S}/soccer/eng.1/scoreboard?dates=20261208-20261222`,(d)=>d.events?.length+' '+d.events?.map(e=>e.date.slice(0,10)).join(','));
await show('soccer stats',`${W}/soccer/athletes/253989/stats`,(d)=>Object.keys(d).join(',')+' | '+JSON.stringify(d).slice(0,700));
await show('soccer stats eng',`${W}/soccer/eng.1/athletes/253989/stats`,(d)=>Object.keys(d).join(',')+' | '+JSON.stringify(d).slice(0,700));
await show('soccer gamelog',`${W}/soccer/athletes/253989/gamelog`,(d)=>Object.keys(d).join(','));
await show('nba stats',`${W}/basketball/nba/athletes/4065648/stats`,(d)=>Object.keys(d).join(',')+' | '+JSON.stringify(d.categories?.[0]).slice(0,600));
await show('soccer overview seasons',`${W}/soccer/athletes/253989/overview`,(d)=>Object.keys(d).join(',')+' '+JSON.stringify(d.statistics?.splits?.map(s=>s.displayName)));
await show('soccer athlete season',`${W}/soccer/eng.1/athletes/253989?season=2025`,(d)=>JSON.stringify(d.athlete?.statsSummary).slice(0,300));
await show('espn search','https://site.web.api.espn.com/apis/search/v2?query=galatasaray&limit=5',(d)=>JSON.stringify(d).slice(0,700));
await show('injuries roster',`${S}/soccer/eng.1/teams/359/roster`,(d)=>JSON.stringify(d.athletes.filter(a=>a.injuries?.length).slice(0,2).map(a=>[a.displayName,a.injuries])).slice(0,700));
await show('nba injuries',`${S}/basketball/nba/injuries`,(d)=>JSON.stringify(d).slice(0,500));
await show('soccer injuries',`${S}/soccer/eng.1/injuries`,(d)=>JSON.stringify(d).slice(0,300));
await show('fiba',`${S}/basketball/fiba/news`,(d)=>d.articles?.length);
await show('cricket espn',`${S}/cricket/8048/scoreboard`,(d)=>JSON.stringify(d).slice(0,300));
await show('bing tt','https://www.bing.com/news/search?q=table+tennis+WTT&format=rss',(d)=>d);
{ const r=await fetch('https://www.bing.com/news/search?q=table+tennis+WTT&format=rss',{headers:{'user-agent':UA}}); const t=await r.text(); console.log('bing items',(t.match(/<item>/g)||[]).length, t.match(/<item>[\s\S]*?<\/item>/)?.[0]?.slice(0,700)); }
await show('volleyball api','https://en.volleyballworld.com/api/v1/vnl/standings',(d)=>d);
await show('wtt rankings','https://www.ittf.com/wp-content/uploads/2026/12/2026_49_SEN_MS.html',(d)=>d);

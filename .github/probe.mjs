const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36';
const j=async(u)=>{try{const r=await fetch(u,{headers:{'user-agent':UA}});const t=await r.text();try{return [r.status,JSON.parse(t)]}catch{return [r.status,t]}}catch(e){return [0,String(e)]}};
const S='https://site.api.espn.com/apis/site/v2/sports', W='https://site.web.api.espn.com/apis';
const keys=(o)=>o&&typeof o==='object'?Object.keys(o).slice(0,25).join(','):String(o).slice(0,200);
console.log('=== TEAM PLAYER STATS (Arsenal 359, Celtics 2)');
for (const u of [
 `${S}/soccer/eng.1/teams/359/statistics`,
 `${S}/soccer/eng.1/teams/359/roster?enable=stats`,
 `${W}/common/v3/sports/soccer/eng.1/teams/359/athletes/statistics`,
 `${W}/site/v2/sports/soccer/eng.1/teams/359/statistics`,
 `${W}/common/v3/sports/soccer/eng.1/statistics/byathlete?team=359&limit=40`,
 `${W}/common/v3/sports/soccer/eng.1/statistics/byathlete?limit=10`,
 `${S}/basketball/nba/teams/2/statistics`,
 `${W}/common/v3/sports/basketball/nba/statistics/byathlete?team=2&limit=20`,
 `${S}/basketball/nba/teams/2/leaders`,
 `${W}/site/v3/sports/basketball/nba/leaders`,
 `https://sports.core.api.espn.com/v2/sports/soccer/leagues/eng.1/seasons/2027/types/1/teams/359/leaders`,
 `https://sports.core.api.espn.com/v2/sports/soccer/leagues/eng.1/seasons/2026/types/1/teams/359/leaders`,
]) { const [s,d]=await j(u); console.log('\n#',s,u,'\n keys:',keys(d)); if(s===200) console.log(' sample:',JSON.stringify(d).slice(0,900)); }
console.log('\n=== TEAM SCHEDULE sample');
{ const [s,d]=await j(`${S}/soccer/eng.1/teams/359/schedule`); const e=d.events?.[0]; console.log(s,d.events?.length,JSON.stringify(e).slice(0,700)); }
{ const [s,d]=await j(`${S}/soccer/eng.1/teams/359/schedule?fixture=true`); console.log('fixture',s,d.events?.length,d.events?.[0]?.date,d.events?.[0]?.competitions?.[0]?.competitors?.map(c=>c.team.displayName)); }
{ const [s,d]=await j(`${S}/basketball/nba/teams/2/schedule`); console.log('nba sched',s,d.events?.length, JSON.stringify(d.events?.find(e=>e.competitions[0].status?.type?.state==='post')?.competitions?.[0]?.competitors?.map(c=>c.score)).slice(0,200)); }
console.log('\n=== ESPN NEWS / SCOREBOARD per sport');
for (const p of ['football/nfl','football/college-football','basketball/wnba','basketball/mens-college-basketball','baseball/mlb','hockey/nhl','tennis/atp','tennis/wta','racing/f1','racing/nascar-premier','racing/irl','mma/ufc','golf/pga','golf/lpga','golf/eur','soccer/usa.1','soccer/fifa.world','cricket','rugby','boxing','volleyball','lacrosse/pll','australian-football/afl','rugby-league/3']) {
  const [s,d]=await j(`${S}/${p}/news?limit=5`); const [s2,d2]=await j(`${S}/${p}/scoreboard`);
  console.log(p,'news',s,d?.articles?.length, (d?.articles?.[0]?.headline||'').slice(0,60),'| img',!!d?.articles?.[0]?.images?.[0]?.url,'| score',s2,d2?.events?.length);
}
console.log('\n=== BBC RSS');
for (const f of ['football','american-football','basketball','baseball','ice-hockey','hockey','cricket','tennis','boxing','formula1','motorsport','volleyball','table-tennis','rugby-union','rugby-league','golf','athletics','badminton','swimming','gymnastics','cycling','wrestling','mixed-martial-arts','winter-sports','surfing','handball','equestrian','horse-racing','skateboarding','bowls','judo','archery','weightlifting','snooker','darts','disability-sport','sailing','rowing']) {
  const [s,t]=await j(`https://feeds.bbci.co.uk/sport/${f}/rss.xml`); const n=typeof t==='string'?(t.match(/<item>/g)||[]).length:0; const th=typeof t==='string'&&/media:thumbnail/.test(t);
  console.log('bbc',f,s,n,th?'thumb':'');
}
console.log('\n=== GOOGLE NEWS RSS');
for (const q of ['handball','table tennis','equestrian','archery']) { const [s,t]=await j(`https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`); console.log('gn',q,s,typeof t==='string'?(t.match(/<item>/g)||[]).length:0, typeof t==='string'? (t.match(/<item>[\s\S]*?<\/item>/)||[''])[0].slice(0,400):''); }
console.log('\n=== YOUTUBE channels');
const H=['premierleague','ESPNFC','SkySportsFootball','LaLiga','Bundesliga','seriea','Ligue1','FIFA','433','ChampionsLeague','UEFA',
'NFL','NFLNetwork','PFF','NFLonFOX','NBA','houseofhighlights','EuroLeague','FIBA','WNBA','NBAonTNT','BleacherReport',
'MLB','MLBNetwork','JomboyMedia','NHL','NHLNetwork','FIHHockey','ICC','englandcricket','IPL','cricketcomau','SkyCricket',
'ATPTour','WTA','Wimbledon','usopen','rolandgarros','AustralianOpenTV','MatchroomBoxing','TopRank','DAZNBoxing','QueensberryPromotions','premierboxingchampions',
'Formula1','MotoGP','NASCAR','INDYCAR','WRC','FIAWEC','VolleyballWorld','CEVolleyball','WTTGlobal','ITTFWorld','WorldRugby','SixNationsRugby','RugbyPass','NRL','PremiershipRugby',
'PGATOUR','DPWorldTour','LPGA','LIVGolf','RickShielsPGA','WorldAthletics','WandaDiamondLeague','Olympics','BWFTV','WorldAquatics','swimswamnews','FIGymnastics','USAGymnastics',
'gcn','UCIofficial','TourdeFrance','WWE','AEW','unitedworldwrestling','FloWrestling','UFC','PFLMMA','ONEChampionship','BellatorMMA','fisalpine','FISskijumping','TGR','redbull',
'WSL','surfline','EHFTV','IHFtv','FEI','GlobalChampionsTour','ThrasherMagazine','StreetLeague','theberrics','PBA','JudoIJF','IJF','WorldArchery','IWF','WorldSnookerTour','MatchroomPool','LoLesports','ValorantEsports','ESL','eurosport'];
const out={};
await Promise.all(H.map(async(h)=>{ try{ const r=await fetch(`https://www.youtube.com/@${h}`,{headers:{'user-agent':UA,'accept-language':'en-US,en;q=0.9',cookie:'CONSENT=YES+1'}}); const html=await r.text();
 const id=html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/)?.[1]||html.match(/"externalId":"(UC[\w-]{22})"/)?.[1];
 if(!id){out[h]='NOID '+r.status;return}
 const f=await fetch(`https://www.youtube.com/feeds/videos.xml?playlist_id=UUSH${id.slice(2)}`); const x=await f.text(); const n=(x.match(/<entry>/g)||[]).length; const last=x.match(/<published>([^<]+)/g)?.[1]||'';
 out[h]=`${id} shorts=${n} ${f.status} ${last.slice(11,21)}`; }catch(e){out[h]='ERR '+e}}));
for (const h of H) console.log('yt',h,out[h]);

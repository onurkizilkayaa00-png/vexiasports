const UA='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36';
const j=async(u)=>{try{const r=await fetch(u,{headers:{'user-agent':UA}});const t=await r.text();try{return [r.status,JSON.parse(t)]}catch{return [r.status,t.slice(0,200)]}}catch(e){return [0,String(e)]}};
const S='https://site.api.espn.com/apis/site/v2/sports', V2='https://site.api.espn.com/apis/v2/sports', C='https://sports.core.api.espn.com/v2/sports';
console.log('=== A dark logos');
for (const [lg,id] of [['ita.1','111'],['eng.1','361'],['ger.1','131']]) { const [s,d]=await j(`${S}/soccer/${lg}/teams/${id}`); console.log(lg,id,JSON.stringify(d?.team?.logos?.map(l=>[l.rel?.join('/'),l.href]))); }
{ const [s,d]=await j(`${S}/soccer/ita.1/teams`); const t=d.sports[0].leagues[0].teams[0].team; console.log('list logos',JSON.stringify(t.logos?.map(l=>[l.rel?.join('/'),l.href]))); }
console.log('\n=== B standings');
const sumSt=(d)=>{ const g=d?.children||[]; return g.length? g.map(x=>`${x.name}:${(x.standings?.entries||x.children?.flatMap(c=>c.standings?.entries||[])||[]).length}`).join(' | ') : `entries:${d?.standings?.entries?.length}`; };
for (const p of ['football/nfl','football/college-football','basketball/wnba','basketball/mens-college-basketball','baseball/mlb','hockey/nhl','soccer/usa.1','soccer/por.1','soccer/ned.1','soccer/uefa.europa','rugby-league/3','australian-football/afl','racing/f1','racing/irl','golf/pga','tennis/atp','mma/ufc','basketball/eurl.euroleague','basketball/euroleague','rugby/180659','rugby/267979','rugby/270557','rugby/242041','cricket/8048']) {
  const [s,d]=await j(`${V2}/${p}/standings`); console.log(p,s,typeof d==='object'?sumSt(d):d);
  if (s===200 && /f1|irl/.test(p)) { const e=(d.children?.[0]?.standings?.entries||d.standings?.entries||[])[0]; console.log('  f1 entry', JSON.stringify(e).slice(0,600)); console.log('  groups', (d.children||[]).map(c=>c.name)); }
}
console.log('\n=== C rankings');
for (const u of [`${S}/tennis/atp/rankings`,`${S}/tennis/wta/rankings`,`${S}/mma/ufc/rankings`,`${C}/mma/leagues/ufc/rankings`,`${C}/tennis/leagues/atp/rankings`,`${S}/golf/pga/rankings`,`${C}/golf/leagues/pga/rankings`,`${S}/football/college-football/rankings`,`${S}/basketball/mens-college-basketball/rankings`]) {
  const [s,d]=await j(u); console.log('#',s,u, typeof d==='object'? Object.keys(d).join(','):d); if(s===200) console.log('  ',JSON.stringify(d).slice(0,700));
}
console.log('\n=== D new leagues');
for (const lg of ['por.1','ned.1']) { const [s,d]=await j(`${S}/soccer/${lg}/teams`); console.log(lg,s,d?.sports?.[0]?.leagues?.[0]?.teams?.length, d?.sports?.[0]?.leagues?.[0]?.teams?.slice(0,3).map(t=>t.team.displayName+':'+t.team.id)); const [s2,n]=await j(`${S}/soccer/${lg}/news`); console.log('  news',s2,n?.articles?.length); }
console.log('\n=== F transfermarkt dataset');
for (const u of ['https://pub-e682421888d945d684bcae8890b0ec20.r2.dev/data/players.csv.gz','https://pub-e682421888d945d684bcae8890b0ec20.r2.dev/data/clubs.csv.gz']) {
  try { const r=await fetch(u); console.log(u,r.status,r.headers.get('content-length'),r.headers.get('last-modified')); if(r.ok){ const zlib=await import('node:zlib'); const buf=Buffer.from(await r.arrayBuffer()); const txt=zlib.gunzipSync(buf).toString(); const lines=txt.split('\n'); console.log('  rows',lines.length); console.log('  ',lines[0]); console.log('  ',lines[1]?.slice(0,400)); const gs=lines.find(l=>/Osimhen/.test(l)); console.log('  osimhen',gs?.slice(0,500)); } } catch(e){ console.log(u,'ERR',String(e)); }
}
console.log('\n=== G wikipedia');
{ const [s,d]=await j('https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&pithumbsize=300&redirects=1&titles='+encodeURIComponent('Kylian Mbappé|Arda Güler|Victor Osimhen|Baris Alper Yilmaz|Gabriel Sara|Kai Havertz')); console.log(s, JSON.stringify(Object.values(d?.query?.pages||{}).map(p=>[p.title,p.thumbnail?.source?.slice(0,90)])).slice(0,1200)); }
console.log('\n=== H nba contract');
{ const [s,d]=await j(`${S}/basketball/nba/teams/2/roster`); const a=d.athletes[0]; console.log(a.displayName, JSON.stringify(a.contract||a.contracts).slice(0,400)); }
console.log('\n=== I scoreboards golf leaderboard');
{ const [s,d]=await j(`${S}/golf/pga/scoreboard`); const c=d.events?.[0]?.competitions?.[0]; console.log(d.events?.[0]?.name, c?.competitors?.length, JSON.stringify(c?.competitors?.slice(0,2).map(x=>({o:x.order,n:x.athlete?.displayName,s:x.score,flag:x.athlete?.flag?.href}))).slice(0,500)); }
{ const [s,d]=await j(`${S}/racing/f1/scoreboard`); const c=d.events?.[0]?.competitions?.at(-1); console.log('f1', d.events?.[0]?.name, c?.competitors?.length, JSON.stringify(c?.competitors?.slice(0,2).map(x=>({o:x.order,n:x.athlete?.displayName,w:x.winner}))).slice(0,300)); }
{ const [s,d]=await j(`${S}/mma/ufc/scoreboard`); const e=d.events?.[0]; console.log('ufc', e?.name, e?.competitions?.length, JSON.stringify(e?.competitions?.slice(0,2).map(c=>c.competitors.map(x=>x.athlete?.displayName))).slice(0,300)); }

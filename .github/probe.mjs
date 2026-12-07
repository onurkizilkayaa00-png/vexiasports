const j=async(u)=>{try{const r=await fetch(u);return [r.status,await r.json()]}catch(e){return [0,null]}};
const S='https://site.api.espn.com/apis/site/v2/sports', C='https://sports.core.api.espn.com/v2/sports';
{ const [s,d]=await j(`${S}/soccer/eng.1/teams/359/roster?enable=stats`); const a=d.athletes[0]; console.log('roster keys',Object.keys(a).join(',')); console.log('stats?',JSON.stringify(a.statistics||a.stats||null).slice(0,1500)); }
{ const [s,d]=await j(`${S}/basketball/nba/teams/2/roster?enable=stats`); const a=d.athletes[0]; console.log('nba roster keys',Object.keys(a).join(','), JSON.stringify(a.statistics||null).slice(0,600)); }
for (const u of [`${C}/soccer/leagues/eng.1/seasons/2026/types/1/teams/359/leaders`,`${C}/soccer/leagues/tur.1/seasons/2026/types/1/teams/432/leaders`,`${C}/soccer/leagues/uefa.champions/seasons/2026/types/1/teams/359/leaders`,`${C}/basketball/leagues/nba/seasons/2027/types/2/teams/2/leaders`,`${C}/soccer/leagues/eng.1/seasons/2026/types/1/leaders`]) {
  const [s,d]=await j(u); console.log('\n#',s,u);
  for (const c of d?.categories||[]) console.log(' ',c.name,'|',c.displayName,'|',c.leaders?.length,'|',c.leaders?.slice(0,3).map(l=>l.athlete?.$ref?.match(/athletes\/(\d+)/)?.[1]+'='+l.value+' '+l.shortDisplayValue).join(' ; '));
}
{ const [s,d]=await j(`${C}/soccer/leagues/eng.1/seasons/2026/types/1/teams/359/athletes/231182/statistics/0`); console.log('\nathlete stats', s, JSON.stringify(d?.splits?.categories?.map(c=>[c.name,c.stats.map(x=>x.name+'='+x.displayValue).slice(0,12)])).slice(0,1500)); }
{ const [s,d]=await j(`${S}/soccer/eng.1/teams/359/schedule`); const e=d.events.at(-1); console.log('\nsched last',JSON.stringify(e.competitions[0].competitors.map(c=>[c.team.displayName,c.score,c.winner])),JSON.stringify(e.competitions[0].status?.type||e.status).slice(0,200), d.events.map(x=>x.seasonType?.name).slice(0,3)); }
{ const [s,d]=await j(`${S}/soccer/eng.1/teams/359/schedule?fixture=true`); const e=d.events[0]; console.log('fix',JSON.stringify(e).slice(0,900)); }
{ const [s,d]=await j(`${S}/soccer/all/teams/359/schedule`); console.log('all comps sched',s,d?.events?.length); }
{ const [s,d]=await j(`${S}/soccer/eng.1/teams/359/schedule?season=2026&fixture=true`); console.log('fix2',s,d?.events?.length, d?.events?.map(e=>e.date.slice(0,10)+' '+(e.league?.abbreviation||e.seasonType?.abbreviation||'')).slice(0,8)); }

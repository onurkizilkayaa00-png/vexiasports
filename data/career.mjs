const WEB='https://site.web.api.espn.com/apis/common/v3/sports';
const names=process.argv.slice(2);
const j=async(u)=>{try{const r=await fetch(u);return r.ok?r.json():null}catch{return null}};
for(const n of names){
  const s=await j(`https://site.web.api.espn.com/apis/search/v2?query=${encodeURIComponent(n)}&limit=5&type=player`);
  const it=(s?.results||[]).flatMap(r=>r.contents||[]).find(c=>/soccer/.test(c.link?.web||c.uid||'')&&c.type==='player')||(s?.results||[]).flatMap(r=>r.contents||[])[0];
  const id=(it?.uid||'').match(/a:(\d+)/)?.[1];
  console.log('\n=== ',n,id,it?.displayName);
  if(!id) continue;
  const base=`${WEB}/soccer/athletes/${id}/stats`;
  const first=await j(base);
  const teams=(first?.filters||[]).find(f=>f.name==='team')?.options||[];
  console.log('teams:',teams.map(o=>o.value+':'+o.displayValue).join(' | '));
  const docs=[first];
  for(const t of teams.slice(0,8)){const d=await j(`${base}?team=${t.value}`);docs.push(d);
    const cur=(d?.filters||[]).find(f=>f.name==='league')?.value;
    for(const lo of ((d?.filters||[]).find(f=>f.name==='league')?.options||[]).filter(x=>x.value!==cur).slice(0,6)) docs.push(await j(`${base}?team=${t.value}&league=${lo.value}`));}
  const seen=new Set();
  for(const d of docs){const c=d?.categories?.[0];for(const r of c?.statistics||[]){const k=r.season?.abbreviation+'|'+r.season?.displayName+'|'+r.teamId; if(seen.has(k))continue;seen.add(k);console.log(r.season?.abbreviation,'|',r.season?.displayName,'|',r.teamId,r.teamSlug,'|',(r.stats||[]).slice(0,3).join(','));}}
}

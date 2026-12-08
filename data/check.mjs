// Tüm kulüplerden oyuncular: kariyer satırlarını sitedeki kuralla gruplar, şüphelileri işaretler
const SITE='https://site.api.espn.com/apis/site/v2/sports/soccer', WEB='https://site.web.api.espn.com/apis/common/v3/sports/soccer';
const j=async(u)=>{try{const r=await fetch(u);return r.ok?r.json():null}catch{return null}};
const LGS=['eng.1','esp.1','ita.1','ger.1','fra.1','tur.1','por.1','ned.1'];
const seasonOf=(x)=>/^\d{4}$/.test(x)?`${+x-1}-${String(x).slice(2)}`:x;
let n=0, bad=0;
for(const lg of LGS){
  const t=await j(`${SITE}/${lg}/teams`); const teams=(t?.sports?.[0]?.leagues?.[0]?.teams||[]).map(x=>x.team).slice(0,6);
  for(const tm of teams){
    const r=await j(`${SITE}/${lg}/teams/${tm.id}/roster`); const ath=(r?.athletes||[]).filter(a=>a.position?.abbreviation!=='G').slice(0,4);
    for(const a of ath){
      n++;
      const base=`${WEB}/athletes/${a.id}/stats`; const first=await j(base); if(!first) continue;
      const opts=((first.filters||[]).find(f=>f.name==='team')?.options||[]);
      const name={}; opts.forEach(o=>name[o.value]=o.displayValue);
      const nat=(s)=>/\bU\d{2}\b|olympic/i.test(s)||[a.citizenship].filter(Boolean).some(c=>s.startsWith(c));
      const docs=[first];
      for(const o of opts.filter(o=>!nat(o.displayValue)).slice(0,8)){const d=await j(`${base}?team=${o.value}`);docs.push(d);
        const cur=(d?.filters||[]).find(f=>f.name==='league')?.value;
        for(const lo of ((d?.filters||[]).find(f=>f.name==='league')?.options||[]).filter(x=>x.value!==cur).slice(0,6)) docs.push(await j(`${base}?team=${o.value}&league=${lo.value}`));}
      const g=new Map(), seen=new Set();
      for(const d of docs){for(const row of d?.categories?.[0]?.statistics||[]){
        const sn=row.season?.displayName||''; if(/friendly/i.test(sn))continue;
        const team=name[row.teamId]||row.teamSlug||''; if(nat(team)||/^[a-z]{3}(\.(w|u\d{2}))?$/.test(row.teamSlug||''))continue;
        const ym=sn.match(/\b(\d{4})[-/](\d{2}|\d{4})\b/); const ab=row.season?.abbreviation||'';
        const season=seasonOf(ym?`${ym[1]}-${ym[2].slice(-2)}`:/^\d{4}-\d{2}$/.test(ab)?ab:ab);
        const sig=season+sn+row.teamId; if(seen.has(sig))continue; seen.add(sig);
        const k=season+'|'+team; if(!g.has(k))g.set(k,[]); g.get(k).push(sn);}}
      // şüpheli: bir sezon-kulüp grubunda lig maçı yok (sadece kupa/ön eleme)
      const sus=[...g].filter(([k,c])=>!c.some(x=>!/\bcup\b|copa|coppa|pokal|coupe|qualif|champions league|europa league|conference league|super ?cup|supercopa|trophy|playoff|shield|taça|beker/i.test(x)));
      if(sus.length){bad++;console.log(`${a.displayName} (${tm.displayName}):`,sus.map(([k,c])=>k+' => '+c.join(' / ')).join(' || '));}
    }
  }
}
console.log(`\nchecked ${n} players, flagged ${bad}`);

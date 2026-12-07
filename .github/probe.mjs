const E = await import('./lib/espn.ts'); const S = await import('./lib/sports.ts');
for (const [lg,id] of [['pl','359'],['sl','432'],['nba','2']]) {
  const x = await E.getTeamExtra(lg,id);
  console.log(`\n== ${lg} ${id}: roster ${x.roster.length}, lines ${x.lines.length}, results ${x.results.length}, fixtures ${x.fixtures.length}, news ${x.news.length}`);
  console.log(' cols', x.cols.map(c=>c.l).join(' '));
  for (const l of x.lines.slice(0,4)) console.log(' ', l.name, l.pos, JSON.stringify(l.v));
  console.log(' tstats', JSON.stringify(x.tstats));
  for (const g of x.results.slice(0,3)) console.log('  R', g.date.slice(0,10), g.comp, g.home?'vs':'@', g.opp.name, g.us, '-', g.them, g.res);
  for (const g of x.fixtures.slice(0,3)) console.log('  F', g.date.slice(0,10), g.comp, g.home?'vs':'@', g.opp.name, g.venue, g.tv);
}
const p = await E.getPlayer('bukayo-saka-243364'); console.log('\nplayer', p?.player.name, p?.team?.name, p?.lg, p?.stats?.labels?.join(','), p?.stats?.rows?.length);
for (const slug of ['american-football','tennis','handball','motor-racing','cricket','esports']) {
  const b = S.branchBySlug(slug);
  const [n,sc,sh] = await Promise.all([S.branchNews(b),S.branchScores(b),S.branchShorts(b)]);
  console.log(`\n## ${slug}: news ${n.length} (img ${n.filter(x=>x.img).length}), scores ${sc.length}, shorts ${sh.length}`);
  for (const s of n.slice(0,3)) console.log('  N', s.source, '|', s.title.slice(0,80));
  for (const g of sc.slice(0,2)) console.log('  S', g.lg, g.state, g.detail, g.teams? g.teams.map(t=>t.name+' '+(t.score??'')).join(' v '): g.name);
  console.log('  SH', sh.slice(0,2).map(v=>v.channel+': '+v.title.slice(0,40)).join(' | '));
}

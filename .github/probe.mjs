const S = await import('./lib/sports.ts');
for (const slug of ['american-football','tennis','golf','mma','basketball','hockey','motor-racing']) {
  const b = S.branchBySlug(slug);
  const [n,sc] = await Promise.all([S.branchNews(b),S.branchScores(b)]);
  console.log(`## ${slug}: news ${n.length} espn ${n.filter(x=>x.source==='ESPN').length}, scores ${sc.length}`);
  for (const g of sc.slice(0,3)) console.log('  S', g.lg, g.state, g.detail, g.teams? g.teams.map(t=>t.name+' '+(t.score??'')).join(' v '): g.name);
}

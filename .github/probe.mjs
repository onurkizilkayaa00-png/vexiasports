const S = await import('./lib/sports.ts');
const show = (t) => { if (!t) return console.log('   NULL'); console.log(`   [${t.title}] groups: ${t.groups.map(g=>g.name+'('+g.rows.length+')').join(', ')}`); const g=t.groups[0]; console.log('   cols', g.cols.join(' '), '|', g.rows.slice(0,3).map(r=>`${r.pos}. ${r.name} ${r.vals.join(' ')} ${r.href||''} ${r.logo?'L':''}`).join(' ; ')); };
const want = { football: ['premier-league','super-lig','primeira-liga','champions-league','mls'], 'american-football':['nfl','college-football'], basketball:['nba','wnba','ncaa'], baseball:['mlb'], hockey:['nhl'], tennis:['atp','wta'], 'motor-racing':['formula-1','nascar','indycar'], golf:['pga-tour'], mma:['ufc'], rugby:['six-nations','premiership','nrl'] };
for (const [b, cs] of Object.entries(want)) { const B = S.branchBySlug(b); for (const c of cs) { const C = S.compOf(B, c); console.log(b, c); show(await S.tableFor(C)); } }
console.log('logo', await S.leagueLogo('soccer/tur.1'), await S.leagueLogo('racing/f1'));
const B = S.branchBySlug('american-football'); const C = S.compOf(B,'super-bowl'); const n = await S.compNews(B, C); console.log('super bowl news', n.length, n.slice(0,2).map(x=>x.title));
const sh = await S.pageShorts('pl'); console.log('pl shorts', sh.length, sh.slice(0,3).map(x=>x.title.slice(0,40)));
const sc = await S.branchScores(S.branchBySlug('football')); console.log('football scores', sc.length);

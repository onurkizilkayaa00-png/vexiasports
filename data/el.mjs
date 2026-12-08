for (const p of ['soccer/uefa.champions', 'basketball/nba', 'soccer/eng.1'])
for (const q of ['', '?dates=20261208', '?dates=20261207-20261209', '?dates=20261207-20261209&limit=300']) {
  const r = await fetch('https://site.api.espn.com/apis/site/v2/sports/' + p + '/scoreboard' + q);
  const j = await r.json();
  console.log('Q', p, q, r.status, (j.events || []).length, (j.events || []).slice(0, 2).map((e) => e.date + ' ' + e.shortName).join(' | '));
}

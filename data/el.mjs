for (const q of ['', '?dates=20261208', '?dates=20261207-20261209&limit=300']) {
  const r = await fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/uefa.europa/scoreboard' + q);
  const j = await r.json();
  console.log('Q', q, (j.events || []).length, (j.events || []).slice(0, 4).map((e) => e.date + ' ' + e.shortName).join(' | '), j.day?.date);
}

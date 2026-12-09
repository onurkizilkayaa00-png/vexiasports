for (const d of ['20261208', '20261209', '20261210']) {
  const j = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/scoreboard?dates=${d}`).then((r) => r.json());
  console.log(d, (j.events || []).map((e) => `${e.date} ${e.name} ${e.status.type.state}`).join(' | '));
}
const j = await fetch(`https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/scoreboard`).then((r) => r.json());
console.log('default', (j.events || []).map((e) => `${e.date} ${e.name} ${e.status.type.state}`).join(' | '));

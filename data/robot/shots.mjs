// canlı sitenin ekran görüntüleri: manşet (20) ve alt manşet (20) slaytları tek tek, bölümler, takım sayfaları
import fs from 'fs';
import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
fs.rmSync('data/shots', { recursive: true, force: true }); fs.mkdirSync('data/shots');
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
const v = Date.now();
for (const [lang, url] of [['tr', `https://www.vexiasports.com/tr?v=${v}`], ['en', `https://www.vexiasports.com/?v=${v}`]]) {
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 20000));
  await page.goto(url + '&w=2', { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 3000));
  for (const [sel, tag] of [['.sp-hero .sp-slide', 'hero'], ['.sp-feat .sp-fs', 'sub']]) {
    const n = await page.$$eval(sel, (els) => els.length);
    const titles = [];
    for (let i = 0; i < n; i++) {
      const t = await page.$$eval(sel, (els, i) => { els.forEach((e, k) => e.classList.toggle('on', k === i)); const e = els[i]; return { t: (e.querySelector('h1,h3')?.textContent || '').trim(), href: e.querySelector('a')?.getAttribute('href') || e.getAttribute('href') || '' }; }, i);
      titles.push(`${i + 1}. ${t.t} -> ${t.href}`);
      await new Promise((r) => setTimeout(r, 900));
      const box = await page.$(sel === '.sp-hero .sp-slide' ? '.sp-hero' : '.sp-feat');
      await box.screenshot({ path: `data/shots/${lang}_${tag}_${String(i + 1).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 60 });
    }
    fs.writeFileSync(`data/shots/${lang}_${tag}.txt`, titles.join('\n'));
  }
  await page.screenshot({ path: `data/shots/${lang}_full.jpg`, type: 'jpeg', quality: 45, fullPage: true });
}
for (const t of ['galatasaray', 'fenerbahce', 'besiktas']) {
  await page.goto(`https://www.vexiasports.com/tr/team/${t}?v=${v}`, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 15000));
  await page.goto(`https://www.vexiasports.com/tr/team/${t}?v=${v}&w=2`, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2500));
  await page.screenshot({ path: `data/shots/team_${t}.jpg`, type: 'jpeg', quality: 50, fullPage: true });
}
await browser.close();
console.log('ok');

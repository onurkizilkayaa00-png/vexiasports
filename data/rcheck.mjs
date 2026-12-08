import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
console.log('I npm', execSync('mkdir -p /tmp/sh && cd /tmp/sh && npm init -y >/dev/null && npm i sharp 2>&1 | tail -2').toString());
const sharp = createRequire('/tmp/sh/index.js')('sharp');
const imgs = new Set();
for (const u of ['https://www.vexiasports.com/tr', 'https://www.vexiasports.com/']) {
  const h = await fetch(u).then((r) => r.text());
  for (const m of h.matchAll(/"src":"(https:[^"]+?\.(?:jpe?g|png|webp)[^"]*)"/g)) imgs.add(m[1].replace(/\\u0026/g, '&'));
  for (const m of h.matchAll(/<img[^>]+src="(https:[^"]+)"/g)) imgs.add(m[1].replace(/&amp;/g, '&'));
}
for (const u of [...imgs].filter((x) => !/logo|teamlogos|leaguelogos|flag|\.svg/i.test(x)).slice(0, 40)) {
  try {
    const buf = Buffer.from(await (await fetch(u)).arrayBuffer());
    const meta = await sharp(buf).metadata();
    const g = sharp(buf).resize(800, 450, { fit: 'cover' }).greyscale();
    const lap = await g.convolve({ width: 3, height: 3, kernel: [0, 1, 0, 1, -4, 1, 0, 1, 0] }).stats();
    const st = await sharp(buf).resize(200, 112, { fit: 'cover' }).stats();
    console.log('I', meta.width + 'x' + meta.height, 'sharp=' + lap.channels[0].stdev.toFixed(1), 'ent=' + st.entropy.toFixed(2), u.slice(0, 120));
  } catch (e) { console.log('I ERR', u.slice(0, 100), e.message); }
}

process.env.FACE_MIN='0';
import fs from 'fs';
import sharp from 'sharp';
import { faces } from './lib/face.mjs';
for (const f of fs.readdirSync('data/imgs').sort()) {
  const buf = fs.readFileSync('data/imgs/' + f);
  for (const FW of [320, 640]) {
    const m = await sharp(buf).metadata();
    const FH = Math.round((FW * m.height) / m.width);
    const g = await sharp(buf).resize(FW, FH, { fit: 'fill' }).greyscale().raw().toBuffer();
    const t0 = Date.now();
    const fs2 = await faces(g, FW, FH);
    console.log(f, FW, Date.now() - t0, 'ms', JSON.stringify((fs2 || []).map((x) => [Math.round(x.x), Math.round(x.y), Math.round(x.size), Math.round(x.score)])));
  }
}

// Yüz bulma (pico: piksel karşılaştırmalı karar ağaçları, Markus et al. — https://github.com/nenadmarkus/picojs, MIT).
// Model dosyası (facefinder) ilk kullanımda GitHub'dan indirilir ve bellekte tutulur.
// faces(gray, w, h) → [{ x, y, size, score }]  (x, y: yüz merkezi; size: yüz kutusunun kenarı, piksel)

const CASCADE_URLS = [
  'https://raw.githubusercontent.com/nenadmarkus/pico/c2e81f9d23cc11d1a612fd21e4f9de0921a5d0d9/rnt/cascades/facefinder',
  'https://raw.githubusercontent.com/nenadmarkus/pico/master/rnt/cascades/facefinder',
];

let classify; // (r, c, s, pixels, ldim) → skor
let loading;

function unpack(bytes) {
  const dv = new DataView(new ArrayBuffer(4));
  let p = 8;
  const i32 = () => { for (let k = 0; k < 4; k++) dv.setUint8(k, bytes[p + k]); p += 4; return dv.getInt32(0, true); };
  const f32 = () => { for (let k = 0; k < 4; k++) dv.setUint8(k, bytes[p + k]); p += 4; return dv.getFloat32(0, true); };
  const tdepth = i32();
  const ntrees = i32();
  const tcodes = [], tpreds = [], tthresh = [];
  const n = Math.pow(2, tdepth);
  for (let t = 0; t < ntrees; t++) {
    tcodes.push(0, 0, 0, 0);
    for (let k = 0; k < 4 * n - 4; k++) tcodes.push(bytes[p + k] > 127 ? bytes[p + k] - 256 : bytes[p + k]);
    p += 4 * n - 4;
    for (let k = 0; k < n; k++) tpreds.push(f32());
    tthresh.push(f32());
  }
  const codes = new Int8Array(tcodes), preds = new Float32Array(tpreds), thresh = new Float32Array(tthresh);
  return (r, c, s, pixels, ldim) => {
    r = 256 * r; c = 256 * c;
    let root = 0, o = 0;
    for (let i = 0; i < ntrees; i++) {
      let idx = 1;
      for (let j = 0; j < tdepth; j++)
        idx = 2 * idx + (pixels[((r + codes[root + 4 * idx] * s) >> 8) * ldim + ((c + codes[root + 4 * idx + 1] * s) >> 8)] <= pixels[((r + codes[root + 4 * idx + 2] * s) >> 8) * ldim + ((c + codes[root + 4 * idx + 3] * s) >> 8)]);
      o += preds[n * i + idx - n];
      if (o <= thresh[i]) return -1;
      root += 4 * n;
    }
    return o - thresh[ntrees - 1];
  };
}

async function load() {
  if (classify !== undefined) return classify;
  if (!loading)
    loading = (async () => {
      for (const u of CASCADE_URLS) {
        try {
          const r = await fetch(u);
          if (!r.ok) continue;
          const b = new Uint8Array(await r.arrayBuffer());
          if (b.length > 1000) return (classify = unpack(b));
        } catch { /* sonraki adres */ }
      }
      return (classify = null);
    })();
  return loading;
}

const iou = (a, b) => {
  const ov = (a1, a2, b1, b2) => Math.max(0, Math.min(a2, b2) - Math.max(a1, b1));
  const ix = ov(a.c - a.s / 2, a.c + a.s / 2, b.c - b.s / 2, b.c + b.s / 2);
  const iy = ov(a.r - a.s / 2, a.r + a.s / 2, b.r - b.s / 2, b.r + b.s / 2);
  const inter = ix * iy;
  return inter / (a.s * a.s + b.s * b.s - inter);
};

/** gri tonlu görüntüde yüzler. Model indirilemezse null döner (kontrol atlanır). */
export async function faces(gray, w, h) {
  const cls = await load();
  if (!cls) return null;
  const minsize = Math.max(16, Math.round(Math.min(w, h) * 0.04));
  const maxsize = Math.min(w, h);
  const dets = [];
  for (let s = minsize; s <= maxsize; s = Math.round(s * 1.1) + (Math.round(s * 1.1) === s ? 1 : 0)) {
    const step = Math.max(Math.round(0.1 * s), 1);
    const off = Math.round(s / 2) + 1;
    for (let r = off; r <= h - off; r += step)
      for (let c = off; c <= w - off; c += step) {
        const q = cls(r, c, s, gray, w);
        if (q > 0) dets.push({ r, c, s, q });
      }
  }
  // kümeleme: üst üste binen tespitler tek yüz
  dets.sort((a, b) => b.q - a.q);
  const used = new Array(dets.length).fill(false);
  const out = [];
  for (let i = 0; i < dets.length; i++) {
    if (used[i]) continue;
    let n = 0, r = 0, c = 0, s = 0, q = 0;
    for (let j = i; j < dets.length; j++)
      if (!used[j] && iou(dets[i], dets[j]) > 0.2) { used[j] = true; n++; r += dets[j].r; c += dets[j].c; s += dets[j].s; q += dets[j].q; }
    out.push({ y: r / n, x: c / n, size: s / n, score: q });
  }
  // zayıf tespitler atılır (yanlış yüz)
  return out.filter((f) => f.score > Number(process.env.FACE_MIN || 20));
}

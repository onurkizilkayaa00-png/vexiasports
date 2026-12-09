// Manşet görseli seçimi: yakın çekim (yüzün kadrajı doldurduğu), küçük ya da bulanık fotoğrafları tespit eder.
// Yöntem: görsel 64x36'ya küçültülür, ten rengi piksellerin oranına bakılır. Yakın çekim portrelerde
// bu oran yüksek (yüz kadrajın büyük kısmı), maç / saha / sevinç fotoğraflarında düşüktür.
// sharp yoksa (ör. GitHub'da paket kurulmadıysa) kontrol atlanır, görsel olduğu gibi kullanılır.

let sharpMod;
async function getSharp() {
  if (sharpMod !== undefined) return sharpMod;
  try {
    sharpMod = (await import('sharp')).default;
  } catch {
    sharpMod = null;
  }
  return sharpMod;
}

function isSkin(r, g, b) {
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  return y > 45 && cb >= 77 && cb <= 127 && cr >= 135 && cr <= 173 && r > g && r > b && r - Math.min(g, b) > 15;
}

/** { close: boolean, ratio } ya da null (ölçülemedi) */
export async function closeUp(url) {
  const sharp = await getSharp();
  if (!url) return null;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch(url, { signal: ctrl.signal });
    clearTimeout(t);
    // açılmayan / görsel olmayan adres: kullanılmaz (sitede kırık görsel çıkmasın)
    if (!res.ok || !/image\//.test(res.headers.get('content-type') || 'image/')) return { failed: true };
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 4000) return { failed: true };
    if (!sharp) return null; // görsel açılıyor; yakın çekim / netlik ölçümü yapılamadı
    // manşet kutusu geniş ve alçak: görselin ortadaki yatay şeridi (kutuda görünen kısım) ölçülür
    // netlik: küçük ya da bulanık (büyütülmüş, grafik) görseller manşete uygun değil
    const meta = await sharp(buf).metadata();
    const lap = await sharp(buf).resize(800, 450, { fit: 'cover' }).greyscale().convolve({ width: 3, height: 3, kernel: [0, 1, 0, 1, -4, 1, 0, 1, 0] }).stats();
    const sharpness = lap.channels[0].stdev;
    const { data, info } = await sharp(buf).resize(64, 36, { fit: 'cover' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    let skin = 0, mid = 0, midN = 0, ySum = 0, topSkin = -1;
    for (let y = 0; y < info.height; y++)
      for (let x = 0; x < info.width; x++) {
        const i = (y * info.width + x) * 3;
        const s = isSkin(data[i], data[i + 1], data[i + 2]);
        if (s) { skin++; ySum += y; if (topSkin < 0) topSkin = y; }
        if (y >= 6 && y < 30) { midN++; if (s) mid++; }
      }
    const ratio = skin / (info.width * info.height);
    const midRatio = mid / midN;
    const weak = (meta.width || 0) < 800 || sharpness < 40;
    // odak noktası: yüzlerin (ten rengi) dikeydeki yeri; manşette kırpma buna göre yapılır, kafalar kesilmez
    const fy = skin >= 6 ? Math.round(((topSkin + ySum / skin) / 2 / info.height) * 100) : null;
    return { close: ratio > 0.17 || midRatio > 0.22 || weak, ratio: Math.round(ratio * 100) / 100, sharpness: Math.round(sharpness), width: meta.width, fy };
  } catch (e) {
    return e?.name === 'AbortError' ? { failed: true } : null;
  }
}

/** aday görsellerden manşete uygun ilkini seçer → { image, heroOk } */
export async function pickImage(cands) {
  const list = [...new Set(cands.filter(Boolean).map((u) => u.replace(/^http:/, 'https:')))].slice(0, 5);
  const okList = [];
  for (const u of list) {
    const c = await closeUp(u);
    if (c?.failed) continue;
    okList.push(u);
    // odak noktası adresin sonuna (#fy=..) yazılır: site görseli bu yüksekliğe göre kırpar (sunucuya gitmez)
    if (!c || !c.close) return { image: c?.fy != null ? `${u}#fy=${c.fy}` : u, heroOk: true };
  }
  return { image: okList[0] || '', heroOk: false };
}

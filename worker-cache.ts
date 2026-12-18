// Sayfaları Cloudflare'in kendi önbelleğinde tutar (ücretsiz). 5 dakikadan eski sayfa ziyaretçiye YİNE HEMEN gösterilir (3 saate kadar), yenisi arkada hazırlanır; ziyaretçi beklemez.
// Sayfa önbellekteyse Worker'ın işlemci sınırına ve Supabase'e hiç dokunmaz.
// /api, dosyalar (resim, js, css) ve yönlendirmeler önbelleğe alınmaz; yalnızca 200 durumlu HTML sayfalar alınır.
// @ts-ignore .open-next klasörü derleme sırasında oluşur
import openNext from './.open-next/worker.js';

const TTL = 300; // bu süreden sonra sayfa 'eski' sayılır ve arkada yenilenir
const MAX = 10800; // bu süreden (3 saat) eski sayfa hiç gösterilmez; ondan gençse eski sayfa HEMEN gösterilir, yenisi arkada hazırlanır

/* ESPN görselleri (logolar, fotoğraflar) ziyaretçinin tarayıcısından ESPN'e değil, kendi adresimiz üzerinden (/_img/...) istenir:
   Worker görseli ESPN'den alır, bir gün Cloudflare'de saklar. ESPN'in doğrudan tarayıcıya vermediği durumlarda da görsel açılır. */
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
const IMG_HOST: Record<string, string> = { a: 'https://a.espncdn.com', s: 'https://s.espncdn.com' };
const rewriteImages = async (res: Response): Promise<Response> => {
  const type = res.headers.get('content-type') || '';
  if (res.status !== 200 || !type.includes('text/html')) return res;
  const origin = new URL(res.url || 'https://vexiasports.com').origin;
  // Sayfanın içindeki bazı satırların başında uzunluk yazılıdır (JSON-LD gibi). Adresi kısaltmak bu uzunluğu bozar ve sayfa tarayıcıda çöker:
  // bu yüzden yeni adres eskisiyle AYNI uzunlukta olur (fazlalık "/" işaretiyle doldurulur; görsel yolu çözülürken baştaki "/" işaretleri atılır).
  let body = (await res.text()).replace(/(?:https?:)?\/\/([as])\d*\.espncdn\.com\//g, (m, k) => '/_img/' + k + '/' + '/'.repeat(m.length - 8));
  // sosyal medya önizlemesi (og:image / twitter:image) tam adres ister
  body = body.replace(/(<meta[^>]+(?:og:image|twitter:image)[^>]*content=")\/_img\//g, `$1${origin}/_img/`);
  const h = new Headers(res.headers);
  h.delete('content-length');
  return new Response(body, { status: 200, headers: h });
};

export default {
  async fetch(request: Request, env: any, ctx: any): Promise<Response> {
    const url = new URL(request.url);
    // saatlik manşet kaydı için: ana sayfada ?hlcc=US / ?hlcc=GB gibi bir ülke kodu verilirse sayfa o ülkeden girilmiş gibi hazırlanır
    const hlcc = url.pathname === '/' ? (url.searchParams.get('hlcc') || '').toUpperCase() : '';
    if (/^[A-Z]{2}$/.test(hlcc)) {
      const h = new Headers(request.headers);
      h.set('cf-ipcountry', hlcc);
      request = new Request(request, { headers: h });
    }
    const im = url.pathname.match(/^\/_img\/(a|s)\/(.+)$/);
    if (im && request.method === 'GET') {
      try {
        const r = await fetch(IMG_HOST[im[1]] + '/' + im[2].replace(/^\/+/, '') + url.search, {
          headers: { 'user-agent': UA, referer: 'https://www.espn.com/', accept: 'image/avif,image/webp,image/*,*/*;q=0.8' },
          cf: { cacheTtl: 86400, cacheEverything: true },
        } as any);
        const type = r.headers.get('content-type') || '';
        if (!r.ok || !type.startsWith('image/')) return new Response('not found', { status: 404, headers: { 'x-img-upstream': String(r.status), 'cache-control': 'public, max-age=60' } });
        return new Response(r.body, { status: 200, headers: { 'content-type': type, 'cache-control': 'public, max-age=86400', 'x-img-upstream': '200' } });
      } catch {
        return new Response('error', { status: 502, headers: { 'x-img-upstream': 'fetch-error' } });
      }
    }
    const ok =
      request.method === 'GET' &&
      !request.headers.has('range') &&
      !url.pathname.startsWith('/api') &&
      !url.pathname.startsWith('/_next') &&
      !/\.[a-z0-9]{2,5}$/i.test(url.pathname);
    if (!ok) return (openNext as any).fetch(request, env, ctx);

    const cache = (caches as any).default as Cache;
    // ana sayfa ABD'den girenlere farklı manşet gösterir: önbellek ABD / diğer olarak ayrı tutulur
    const bucket = url.pathname === '/' ? ((request.headers.get('cf-ipcountry') || '').toUpperCase() === 'US' ? 'us' : 'xx') : '';
    // __v: yeni sürümde eski (bozuk) sayfalar kullanılmasın diye sürüm numarası; sayfa yapısı değişince artırılır
    const key = new Request(url.origin + url.pathname + url.search + (url.search ? '&' : '?') + '__v=4' + (bucket ? '&__c=' + bucket : ''), { method: 'GET' });
    const store = async (res: Response) => {
      const type = res.headers.get('content-type') || '';
      if (res.status === 200 && type.includes('text/html') && !res.headers.has('set-cookie')) {
        const copy = new Response(res.clone().body, res);
        copy.headers.set('cache-control', `public, max-age=${MAX}`);
        copy.headers.set('x-cached-at', String(Date.now()));
        await cache.put(key, copy).catch(() => {});
      }
    };
    try {
      const hit = await cache.match(key);
      if (hit) {
        const age = (Date.now() - Number(hit.headers.get('x-cached-at') || 0)) / 1000;
        if (age < MAX) {
          const r = new Response(hit.body, hit);
          r.headers.set('x-vexia-cache', age < TTL ? 'HIT' : 'STALE');
          if (age >= TTL) {
            // eski sayfa hemen gösterilir, yenisi arkada hazırlanır (aynı anda birden çok yenileme başlamasın diye kısa kilit)
            const lock = new Request(key.url + '&__lock=1', { method: 'GET' });
            if (!(await cache.match(lock))) {
              await cache.put(lock, new Response('1', { headers: { 'cache-control': 'public, max-age=20' } })).catch(() => {});
              ctx.waitUntil(((openNext as any).fetch(request, env, ctx) as Promise<Response>).then(rewriteImages).then(store).catch(() => {}));
            }
          }
          return r;
        }
      }
    } catch {}

    const res: Response = await rewriteImages(await (openNext as any).fetch(request, env, ctx));
    ctx.waitUntil(store(res.clone()));
    const out = new Response(res.body, res);
    out.headers.set('x-vexia-cache', 'MISS');
    return out;
  },
};

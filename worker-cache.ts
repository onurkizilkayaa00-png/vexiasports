// Sayfaları Cloudflare'in kendi önbelleğinde tutar (ücretsiz). 5 dakikadan eski sayfa ziyaretçiye YİNE HEMEN gösterilir (30 dakikaya kadar), yenisi arkada hazırlanır; ziyaretçi beklemez.
// Sayfa önbellekteyse Worker'ın işlemci sınırına ve Supabase'e hiç dokunmaz.
// /api, dosyalar (resim, js, css) ve yönlendirmeler önbelleğe alınmaz; yalnızca 200 durumlu HTML sayfalar alınır.
// @ts-ignore .open-next klasörü derleme sırasında oluşur
import openNext from './.open-next/worker.js';

const TTL = 300; // bu süreden sonra sayfa 'eski' sayılır ve arkada yenilenir
const MAX = 1800; // bu süreden eski sayfa hiç gösterilmez (ziyaretçi yeni sayfayı bekler)

export default {
  async fetch(request: Request, env: any, ctx: any): Promise<Response> {
    const url = new URL(request.url);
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
    const key = new Request(url.origin + url.pathname + url.search + (bucket ? (url.search ? '&' : '?') + '__c=' + bucket : ''), { method: 'GET' });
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
              ctx.waitUntil(((openNext as any).fetch(request, env, ctx) as Promise<Response>).then(store).catch(() => {}));
            }
          }
          return r;
        }
      }
    } catch {}

    const res: Response = await (openNext as any).fetch(request, env, ctx);
    ctx.waitUntil(store(res.clone()));
    const out = new Response(res.body, res);
    out.headers.set('x-vexia-cache', 'MISS');
    return out;
  },
};

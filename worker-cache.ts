// Sayfaları 5 dakika Cloudflare'in kendi önbelleğinde tutar (ücretsiz).
// Sayfa önbellekteyse Worker'ın işlemci sınırına ve Supabase'e hiç dokunmaz.
// /api, dosyalar (resim, js, css) ve yönlendirmeler önbelleğe alınmaz; yalnızca 200 durumlu HTML sayfalar alınır.
// @ts-ignore .open-next klasörü derleme sırasında oluşur
import openNext from './.open-next/worker.js';

const TTL = 300;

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
    try {
      const hit = await cache.match(key);
      if (hit) {
        const r = new Response(hit.body, hit);
        r.headers.set('x-vexia-cache', 'HIT');
        return r;
      }
    } catch {}

    const res: Response = await (openNext as any).fetch(request, env, ctx);
    const type = res.headers.get('content-type') || '';
    if (res.status === 200 && type.includes('text/html') && !res.headers.has('set-cookie')) {
      const copy = new Response(res.clone().body, res);
      copy.headers.set('cache-control', `public, max-age=${TTL}`);
      ctx.waitUntil(cache.put(key, copy).catch(() => {}));
    }
    const out = new Response(res.body, res);
    out.headers.set('x-vexia-cache', 'MISS');
    return out;
  },
};

// "Haberin tamamını oku": tam metin ilk okunduğunda yazılır ve kaydedilir.
import { bodyConfigured, streamNewsBody } from '@/app/_lib/newsBody';

export const maxDuration = 60;

export async function POST(req: Request) {
  if (!bodyConfigured()) return Response.json({ error: 'not configured' }, { status: 503 });
  const { id } = await req.json().catch(() => ({}));
  if (!Number.isInteger(id) || id < 1) return Response.json({ error: 'bad request' }, { status: 400 });
  try {
    const body = await streamNewsBody(id);
    return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'error';
    return Response.json({ error: msg }, { status: msg === 'not found' ? 404 : 502 });
  }
}

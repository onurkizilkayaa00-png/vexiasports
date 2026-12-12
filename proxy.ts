// Dil yönlendirmesi (Next.js 16'da "middleware" yerine "proxy").
// Ana sayfaya (/) gelen ziyaretçi Türkiye'den bağlanıyorsa ya da tarayıcısının dili Türkçeyse /tr'ye yönlendirilir.
// Dil seçiciyle bir dil seçen ziyaretçi o dilde kalır (vx-lang çerezi). Arama motoru botları yönlendirilmez.
import { NextResponse, type NextRequest } from 'next/server';

const BOT_UA = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|lighthouse|vercel/i;

export function proxy(request: NextRequest) {
  const ua = request.headers.get('user-agent') || '';
  if (BOT_UA.test(ua)) return NextResponse.next();
  const chosen = request.cookies.get('vx-lang')?.value;
  const country = (request.headers.get('cf-ipcountry') || request.headers.get('x-vercel-ip-country') || '').toUpperCase();
  const browserTr = /^tr\b/i.test((request.headers.get('accept-language') || '').trim());
  const wantTr = chosen ? chosen === 'tr' : country === 'TR' || browserTr;
  if (!wantTr) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = '/tr';
  const res = NextResponse.redirect(url, 307);
  res.headers.set('Vary', 'Cookie, Accept-Language');
  return res;
}

export const config = { matcher: ['/'] };

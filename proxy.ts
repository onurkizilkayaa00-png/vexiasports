// Türkçe dil kapatıldı (kullanıcı kararı, 14 Aralık): /tr ve altındaki bütün adresler İngilizce karşılığına yönlendirilir.
// Ana sayfaya gelen ziyaretçi artık Türkçeye yönlendirilmez. Geri açmak için eski sürüm: git geçmişi (13 Aralık).
import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === '/tr' || pathname.startsWith('/tr/')) {
    const url = request.nextUrl.clone();
    url.pathname = pathname === '/tr' ? '/' : pathname.slice(3);
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/', '/tr', '/tr/:path*'] };

'use client';
// Google Analytics 4. Google etiketi (GTM-XXXXXXX) ya da ölçüm kimliği (G-XXXXXXX) Vercel > Settings > Environment Variables bölümüne
// NEXT_PUBLIC_GA_ID adıyla eklenir; eklenmezse bu bileşen hiçbir şey yapmaz. Reklam kişiselleştirmesi kapalı.
import { useEffect } from 'react';

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-QGR903Z735'; // Google Analytics ölçüm kimliği (gizli değil); ortam değişkeni varsa o kullanılır

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export default function GoogleAnalytics() {
  useEffect(() => {
    if (!GA_ID || window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag('js', new Date());
    // Google etiketi iki biçimde gelebilir: GTM-XXXX (Google'ın verdiği yeni etiket) ya da G-XXXX (ölçüm kimliği)
    const gtm = GA_ID.startsWith('GTM-');
    if (!gtm) window.gtag('config', GA_ID, { allow_ad_personalization_signals: false });
    const s = document.createElement('script');
    s.async = true;
    s.src = gtm ? `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GA_ID)}` : `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
    document.head.appendChild(s);
  }, []);
  return null;
}

'use client';
// Dil bağlamı. Türkçe sayfalarda (/tr/...):
//  - bileşenler useLang().t ile metni sunucuda da Türkçe çizer,
//  - sözlükte karşılığı olup bileşende çevrilmemiş kalan metinler tarayıcıda Türkçeye çevrilir,
//  - site içi bağlantılar /tr ön ekiyle açılır.
import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { lp, tr, type Lang } from '@/app/_lib/i18n';

const Ctx = createContext<Lang>('en');

export function useLang() {
  const lang = useContext(Ctx);
  return { lang, t: (s: string) => tr(lang, s), lp: (h: string) => lp(lang, h) };
}

const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
function translateTree(root: Node) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n: Node | null = walk.currentNode;
  while (n) {
    if (n.nodeType === 3) {
      const v = n.nodeValue || '';
      if (/[A-Za-z]/.test(v) && v.length < 260) {
        const p = (n as Text).parentElement;
        if (p && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName) && !p.closest('[data-notr]')) {
          const out = tr('tr', v);
          if (out !== v) n.nodeValue = out;
        }
      }
    } else if (n.nodeType === 1) {
      const el = n as Element;
      for (const a of ATTRS) {
        const v = el.getAttribute(a);
        if (v && /[A-Za-z]/.test(v)) {
          const out = tr('tr', v);
          if (out !== v) el.setAttribute(a, out);
        }
      }
      if (el.tagName === 'A' && !el.hasAttribute('data-nolp')) {
        const h = el.getAttribute('href') || '';
        const out = lp('tr', h);
        if (out !== h) el.setAttribute('href', out);
      }
      if (el.tagName === 'FORM') {
        const act = el.getAttribute('action') || '';
        const out = lp('tr', act);
        if (act && out !== act) el.setAttribute('action', out);
      }
    }
    n = walk.nextNode();
  }
}

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  useEffect(() => {
    // açılmayan görsel: 1) ESPN adresiyse kendi adresimiz üzerinden (/_img) bir kez yeniden denenir, 2) haber görseliyse sade koyu zemin,
    // 3) logo / bayrak / ikon ise kırık işaret görünmesin diye gizlenir. Sayfa yüklenirken zaten kırılmış görseller de açılışta taranır.
    const fix = (el: HTMLImageElement) => {
      if (!el || el.tagName !== 'IMG') return;
      const src = el.currentSrc || el.src || '';
      if (!src || src.endsWith('/img-fallback.svg')) return;
      const m = src.match(/^(?:https?:)?\/\/([as])\d*\.espncdn\.com\/(.*)$/i);
      if (m && !el.dataset.px) {
        el.dataset.px = '1';
        el.removeAttribute('srcset');
        el.src = `/_img/${m[1].toLowerCase()}/${m[2]}`;
        return;
      }
      if (el.dataset.fb) return;
      el.dataset.fb = '1';
      if (/logo|icon|flag|teamlogos/i.test(src)) el.style.visibility = 'hidden';
      else el.src = '/img-fallback.svg';
    };
    const onErr = (e: Event) => fix(e.target as HTMLImageElement);
    document.addEventListener('error', onErr, true);
    document.querySelectorAll('img').forEach((im) => { if (im.complete && im.naturalWidth === 0 && (im.currentSrc || im.src)) fix(im); });
    return () => document.removeEventListener('error', onErr, true);
  }, []);
  useEffect(() => {
    if (lang !== 'tr') return;
    document.documentElement.lang = 'tr';
    translateTree(document.body);
    let busy = false;
    const mo = new MutationObserver((muts) => {
      if (busy) return;
      busy = true;
      for (const m of muts) {
        if (m.type === 'characterData') translateTree(m.target.parentNode || m.target);
        else if (m.type === 'attributes') translateTree(m.target);
        else m.addedNodes.forEach((x) => translateTree(x));
      }
      mo.takeRecords();
      busy = false;
    });
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['href', ...ATTRS] });
    return () => mo.disconnect();
  }, [lang]);
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}

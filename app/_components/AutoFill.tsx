'use client';
// Sol sütundaki boşluğu doldurur: sağdaki kutu (puan durumu vb.) ne kadar uzunsa o kadar sıra haber gösterir.
import { Children, useEffect, useRef, useState, type ReactNode } from 'react';

export default function AutoFill({ children, target, cols = 3, className }: { children: ReactNode; target: string; cols?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const items = Children.toArray(children);
  const [n, setN] = useState(0);
  useEffect(() => {
    const fit = () => {
      const box = ref.current;
      const t = document.querySelector(target) as HTMLElement | null;
      if (!box || !t || window.innerWidth <= 1100) return setN(0);
      const space = t.getBoundingClientRect().bottom - box.getBoundingClientRect().top;
      // kutu yüksekliği: 16:9 görsel + başlık alanı (gizliyken ölçülemediği için hesaplanır)
      const colW = (box.clientWidth - (cols - 1) * 18) / cols;
      const rowH = colW * 0.5625 + 96 + 22;
      setN(Math.max(0, Math.min(items.length, Math.round((space + 22) / rowH) * cols)));
    };
    fit();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    const t = document.querySelector(target);
    if (ro && t) ro.observe(t);
    window.addEventListener('resize', fit);
    const tm = setTimeout(fit, 600);
    return () => { ro?.disconnect(); window.removeEventListener('resize', fit); clearTimeout(tm); };
  }, [target, cols, items.length]);
  return (
    <div ref={ref} className={className}>
      {items.map((c, i) => <div key={i} style={i < n ? undefined : { display: 'none' }} className="af-i">{c}</div>)}
    </div>
  );
}

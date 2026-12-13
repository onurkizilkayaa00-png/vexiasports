'use client';
// Haber detayının etkileşimli kısımları: "Haberin tamamını oku" düğmesi, paylaş, sağdaki okuma çubuğu.
// Tam metin sayfanın HTML'inde zaten var (Google görür); düğmeye basılınca görünür olur.
import { useEffect, useRef, useState } from 'react';

export function ReadMore({ body, label }: { body: string[]; label: string }) {
  const [open, setOpen] = useState(false);
  const [first, ...rest] = body;
  return (
    <>
      {!open && (
        <div className="vna-prev">
          {/* thevexia'daki gibi: metnin ilk satırları soluk görünür, tıklayınca tamamı açılır */}
          <p onClick={() => setOpen(true)}>{first}</p>
          <button type="button" className="vna-more" onClick={() => setOpen(true)}>
            {label}
          </button>
        </div>
      )}
      <div className="vna-body" hidden={!open}>
        {first && (
          <p className="dc">
            <span>{first.charAt(0)}</span>
            {first.slice(1)}
          </p>
        )}
        {rest.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </>
  );
}

export function Share({ title, label }: { title: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="vna-share"
      onClick={async () => {
        const url = location.href;
        try {
          if (navigator.share) await navigator.share({ title, url });
          else {
            await navigator.clipboard.writeText(url);
            setDone(true);
            setTimeout(() => setDone(false), 1800);
          }
        } catch {
          /* vazgeçildi */
        }
      }}
    >
      {done ? '✓' : label}
      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
    </button>
  );
}

/** sağdaki dikey okuma çubuğu (thevexia ile aynı: haber alanı boyunca, ekrana yapışık) */
export function Progress() {
  const [p, setP] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const raf = useRef(0);
  useEffect(() => {
    const on = () => {
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => {
        const box = ref.current?.parentElement?.getBoundingClientRect();
        if (!box) return;
        const total = box.height - innerHeight * 0.6;
        setP(total > 0 ? Math.min(1, Math.max(0, -box.top / total)) : 0);
      });
    };
    on();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => {
      removeEventListener('scroll', on);
      removeEventListener('resize', on);
    };
  }, []);
  return (
    <div className="vna-bar" ref={ref} aria-hidden>
      <div className="in">
        <div className="tr">
          <i style={{ height: `${p * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

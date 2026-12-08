'use client';
// Haber detayının etkileşimli kısımları: "Haberin tamamını oku" düğmesi, paylaş, sağdaki okuma çubuğu.
// Tam metin sayfanın HTML'inde zaten var (Google görür); düğmeye basılınca görünür olur.
import { useEffect, useRef, useState } from 'react';

export function ReadMore({ body, label }: { body: string[]; label: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {!open && (
        <button type="button" className="vna-more" onClick={() => setOpen(true)}>
          {label}
        </button>
      )}
      <div className="vna-body" hidden={!open}>
        {body.map((p, i) => (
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

/** sayfanın sağında, okundukça uzayan siyah çizgi (ucunda nokta) */
export function Progress() {
  const [p, setP] = useState(0);
  const raf = useRef(0);
  useEffect(() => {
    const on = () => {
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - innerHeight;
        setP(h > 0 ? Math.min(1, scrollY / h) : 0);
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
    <div className="vna-prog" aria-hidden>
      <i style={{ height: `${p * 100}%` }} />
    </div>
  );
}

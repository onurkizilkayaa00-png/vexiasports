'use client';
// Haber detayının etkileşimli kısımları: "Haberin tamamını oku" düğmesi, paylaş, sağdaki okuma çubuğu.
// Tam metin sayfanın HTML'inde zaten var (Google görür); düğmeye basılınca görünür olur.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export function ReadMore({ body, label, pendingId, loadingLabel, errorLabel }: { body: string[]; label: string; pendingId?: number; loadingLabel?: string; errorLabel?: string }) {
  const [open, setOpen] = useState(false);
  const [live, setLive] = useState<string[]>(body);
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle');
  const started = useRef(false);
  // "Haberin tamamını oku"ya basınca sayfa yazı geldikçe kaymasın: okuyucunun bulunduğu yer sabit kalır (okuyucu kendisi kaydırırsa sabitleme biter)
  const pin = useRef({ y: 0, on: false });
  useEffect(() => {
    const off = () => { pin.current.on = false; };
    const evs = ['wheel', 'touchmove', 'keydown', 'mousedown'] as const;
    evs.forEach((e) => window.addEventListener(e, off, { passive: true }));
    return () => evs.forEach((e) => window.removeEventListener(e, off));
  }, []);
  useLayoutEffect(() => {
    if (pin.current.on && Math.abs(window.scrollY - pin.current.y) > 1) window.scrollTo({ top: pin.current.y, behavior: 'instant' as ScrollBehavior });
  }, [live, open, state]);
  const [first, ...rest] = live;
  const toParas = (t: string) => t.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const load = async () => {
    if (!pendingId || started.current) return;
    started.current = true;
    setState('loading');
    try {
      // tam haber ilk tıklamada yazılır (robot yalnızca özet yazar); metin yazıldıkça görünür
      const res = await fetch('/api/news-body', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: pendingId }) });
      if (!res.ok || !res.body) throw new Error('no body');
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let text = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        text += dec.decode(value, { stream: true });
        setLive(toParas(text));
      }
      if (text.trim().length < 200) throw new Error('short');
      setState('idle');
      pin.current.on = false;
    } catch {
      pin.current.on = false;
      started.current = false;
      setState('error');
    }
  };
  const openIt = () => {
    pin.current = { y: window.scrollY, on: true };
    setOpen(true);
    if (pendingId) void load(); else setTimeout(() => { pin.current.on = false; }, 800);
  };
  return (
    <>
      {!open && (
        <div className="vna-prev">
          {first && <p onClick={openIt}>{first}</p>}
          <button type="button" className="vna-more" onClick={openIt}>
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
        {state === 'loading' && !first && <p>{loadingLabel || '…'}</p>}
        {state === 'error' && (
          <p>
            {errorLabel || 'Could not load.'}{' '}
            <button type="button" className="vna-more" onClick={() => void load()}>↻</button>
          </p>
        )}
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

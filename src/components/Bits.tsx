import { useEffect, useRef, useState } from 'react';
import { business as b } from '../content/business';

export function Reveal({ children, className, as = 'div', delay = 0 }: { children: React.ReactNode; className?: string; as?: 'div' | 'header'; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return setShown(true);
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && (setShown(true), io.disconnect()), { threshold: 0.01 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const C = as as 'div';
  return (
    <C ref={ref} className={`reveal ${shown ? 'is-in' : ''} ${className ?? ''}`} style={{ transitionDelay: `${delay}s` }}>
      {children}
    </C>
  );
}

export function RatingBadge({ dark = false }: { dark?: boolean }) {
  return (
    <a className="rating-badge" href={b.mapsUrl} target="_blank" rel="noopener" style={dark ? { background: 'var(--cast-iron)', color: 'var(--cream)', borderColor: 'var(--cream)' } : undefined}>
      <span>
        {b.rating.value} <span className="star" style={dark ? { color: 'var(--cornbread)' } : undefined} aria-hidden="true">★</span>
        <span className="sr-only"> stars</span> · {b.rating.count} Google reviews · as of {b.rating.asOf}
      </span>
    </a>
  );
}

export function SectionHead({ kicker, title, id, dark = false, misreg }: { kicker: string; title: string; id: string; dark?: boolean; misreg?: string }) {
  return (
    <Reveal as="header" className="mb-10 md:mb-14">
      <p className={dark ? 'kicker !text-[var(--ink-on-dark-muted)]' : 'kicker'}>{kicker}</p>
      <h2 id={id} className="showbill misreg h2 mt-2" style={{ ['--misreg' as string]: misreg ?? (dark ? 'var(--cobbler)' : 'var(--cornbread)') }}>
        {title}
      </h2>
    </Reveal>
  );
}

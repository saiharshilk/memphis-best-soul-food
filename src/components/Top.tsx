import { lazy, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { business as b, showMenuLink } from '../content/business';
import { Icon, Logo } from './Art';
import { RatingBadge } from './Bits';
import { LazyCanvas } from './LazyCanvas';
import { asset, useMobile } from '../lib/env';
import { tilt } from '../three/tiltStore';

const HeroScene = lazy(() => import('../three/HeroScene'));

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const links = [
    ['Menu', '#menu'],
    ['About', '#about'],
    ['Visit', '#visit'],
    ['Reviews', '#reviews'],
  ];
  return (
    <header
      className="on-dark fixed inset-x-0 top-0 z-50 transition-colors duration-300"
      style={{ background: scrolled ? 'rgba(31,27,24,.94)' : 'transparent', backdropFilter: scrolled ? 'blur(8px)' : undefined }}
    >
      <nav aria-label="Main" className="wrap flex h-[72px] items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-3 text-[var(--cream)] no-underline">
          <Logo size={50} title={false} />
          <span className="sr-only sm:hidden">Memphis Best Soul Food</span>
          <span className="hidden font-display text-lg uppercase leading-none tracking-wide sm:block">
            Memphis Best
            <br />
            <span className="text-[var(--cornbread)]">Soul Food</span>
          </span>
        </a>
        <ul className="flex items-center gap-1 sm:gap-2">
          {links.map(([l, h]) => (
            <li key={h}>
              <a
                href={h}
                className="inline-flex min-h-[44px] items-center rounded px-2 text-[0.95rem] font-semibold text-[var(--cream)] underline-offset-4 hover:underline sm:px-3"
              >
                {l}
              </a>
            </li>
          ))}
          <li className="hidden md:block">
            <a href={`tel:${b.phone.tel}`} className="btn btn-yam ml-2 !min-h-[44px] !py-2 !text-sm">
              {Icon.phone}
              {b.phone.display}
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}

export function ActionBar() {
  return (
    <nav className="action-bar" aria-label="Quick actions">
      <a href={`tel:${b.phone.tel}`}>
        <span className="h-5 w-5">{Icon.phone}</span>Call
      </a>
      <a href={b.directionsUrl} target="_blank" rel="noopener">
        <span className="h-5 w-5">{Icon.pin}</span>Directions
      </a>
      {showMenuLink() ? (
        <a href={b.menuUrl} target="_blank" rel="noopener">
          <span className="h-5 w-5">{Icon.menu}</span>Menu
        </a>
      ) : (
        <a href="#menu">
          <span className="h-5 w-5">{Icon.menu}</span>Favorites
        </a>
      )}
    </nav>
  );
}

function TiltButton() {
  const [state, setState] = useState<'off' | 'on' | 'na'>('off');
  const mobile = useMobile();
  const reduced = useReducedMotion();
  if (!mobile || reduced || state === 'na' || typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return null;
  const enable = async () => {
    const DOE = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    try {
      if (DOE.requestPermission && (await DOE.requestPermission()) !== 'granted') return setState('na');
    } catch {
      return setState('na');
    }
    window.addEventListener('deviceorientation', (e) => {
      tilt.x = Math.max(-1, Math.min(1, (e.gamma ?? 0) / 30));
      tilt.y = Math.max(-1, Math.min(1, ((e.beta ?? 45) - 45) / 30));
    });
    setState('on');
  };
  if (state === 'on') return null;
  return (
    <button type="button" onClick={enable} className="absolute bottom-4 right-4 z-10 min-h-[44px] rounded-full border-2 border-[var(--cream)] bg-[rgba(31,27,24,.7)] px-4 text-sm font-semibold text-[var(--cream)]">
      Tilt to look around
    </button>
  );
}

export function Hero() {
  const reduced = useReducedMotion() ?? false;
  const mobile = useMobile();
  const lines = ['Memphis Best', 'Soul Food'];
  const stamp = (i: number) =>
    reduced
      ? {}
      : {
          initial: { opacity: 0, scale: 1.08, y: -6 },
          animate: { opacity: 1, scale: 1, y: 0 },
          transition: { duration: 0.32, delay: 0.1 + i * 0.12, ease: [0.3, 1.4, 0.5, 1] as [number, number, number, number] },
        };
  return (
    <section id="top" aria-labelledby="hero-title" className="on-dark relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[var(--cast-iron)] text-[var(--cream)]">
      <LazyCanvas
        className="absolute inset-0 -z-10"
        poster={asset(mobile ? 'posters/hero-mobile.webp' : 'posters/hero.webp')}
        posterAlt=""
        label="Illustrated 3D kitchen: a steam table with pans of collard greens, candied yams, black-eyed peas and cabbage, a cast-iron skillet of cornbread, a glass dish of banana pudding and a jar of sweet tea."
        scene={HeroScene}
        sceneProps={{ mobile, reduced }}
        eager
      />
      {/* legibility scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'linear-gradient(180deg, rgba(31,27,24,.86) 0%, rgba(31,27,24,.55) 38%, rgba(31,27,24,.0) 62%, rgba(31,27,24,.5) 100%), linear-gradient(90deg, rgba(31,27,24,.6), rgba(31,27,24,0) 60%)',
        }}
      />
      <div className="wrap relative flex flex-1 flex-col pt-[104px] pb-10 md:pt-[120px] md:pb-14">
        <p className="script text-2xl text-[var(--cornbread)] md:text-3xl">Sunday dinner, any day</p>
        <h1 id="hero-title" className="showbill misreg mt-1 text-[length:var(--step-h1)]" style={{ ['--misreg' as string]: 'var(--cobbler)' }}>
          {lines.map((l, i) => (
            <motion.span key={l} className={`block ${i === 1 ? 'fountain' : ''}`} {...stamp(i)}>
              {l}
            </motion.span>
          ))}
        </h1>
        <motion.div {...(reduced ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.4, duration: 0.4 } })}>
          <p className="mt-5 font-serif text-[clamp(1.35rem,2.6vw,2rem)] font-medium leading-tight">Soul food on South Third Street</p>
          <p className="mt-2 text-[1.05rem] font-semibold tracking-wide text-[var(--ink-on-dark-muted)]">
            {b.services.join(' · ')} · {b.priceRange}
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a className="btn" href={b.directionsUrl} target="_blank" rel="noopener">
              {Icon.pin}
              Get Directions
            </a>
            <a className="btn btn-yam" href={`tel:${b.phone.tel}`}>
              {Icon.phone}
              Call {b.phone.display}
            </a>
          </div>
          <div className="mt-6">
            <RatingBadge />
          </div>
        </motion.div>
      </div>
      <TiltButton />
    </section>
  );
}

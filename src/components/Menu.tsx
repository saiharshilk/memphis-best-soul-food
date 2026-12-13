import { lazy, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { business as b, type Dish } from '../content/business';
import { LazyCanvas } from './LazyCanvas';
import { Icon } from './Art';
import { Reveal, SectionHead } from './Bits';
import { asset } from '../lib/env';
import type { PlateState } from '../three/PlateScene';

const PlateScene = lazy(() => import('../three/PlateScene'));
const RecordScene = lazy(() => import('../three/RecordScene'));

const TRACKS = [
  { key: 'meats', side: 'Side A', title: 'Meats', hint: 'Pick one' },
  { key: 'sides', side: 'Side B', title: 'Sides', hint: 'Pick up to three' },
  { key: 'sweets', side: 'Bonus track', title: 'Desserts', hint: 'Pick one' },
] as const;

const allDishes: Dish[] = [...b.menu.meats, ...b.menu.sides, ...b.menu.sweets];
const nameOf = (id: string) => allDishes.find((d) => d.id === id)?.name.toLowerCase() ?? id;

const FOOD_COLOR: Record<string, string> = {
  'neck-bones': '#7d4527',
  'ham-hocks': '#8a4b2a',
  'turkey-legs': '#9a5a32',
  'pork-chops': '#6e3f1e',
  collards: '#2a5a2f',
  'black-eyed-peas': '#e3d3b0',
  cabbage: '#b9cf8c',
  'green-beans': '#4f8a3a',
  'candied-yams': '#d9642b',
  'banana-pudding': '#f1d27a',
  'peach-cobbler': '#d79a4c',
  cookies: '#a8743c',
};

/** 2D fallback for the plate when WebGL is unavailable. */
function PlateSvg({ plate }: { plate: PlateState }) {
  const reduced = useReducedMotion();
  const slots: [number, number][] = [
    [130, 100],
    [205, 80],
    [255, 145],
  ];
  const blob = (id: string, cx: number, cy: number, r: number) => (
    <motion.g key={id + cx} initial={reduced ? false : { y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}>
      <circle cx={cx} cy={cy} r={r} fill={FOOD_COLOR[id]} stroke="#1F1B18" strokeOpacity=".25" strokeWidth="2" />
      {Array.from({ length: 6 }, (_, i) => (
        <circle key={i} cx={cx + Math.cos(i * 1.7) * r * 0.5} cy={cy + Math.sin(i * 1.7) * r * 0.5} r={r * 0.18} fill="#fff" opacity=".18" />
      ))}
    </motion.g>
  );
  return (
    <svg viewBox="0 0 400 300" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="190" cy="150" rx="150" ry="125" fill="#f4efe4" stroke="#2B4C6F" strokeWidth="6" />
      <ellipse cx="190" cy="150" rx="118" ry="96" fill="none" stroke="#1F1B18" strokeOpacity=".08" strokeWidth="2" />
      {Array.from({ length: 70 }, (_, i) => (
        <circle key={i} cx={60 + ((i * 97) % 260)} cy={45 + ((i * 53) % 210)} r="1.1" fill="#2B4C6F" opacity=".35" />
      ))}
      <ellipse cx="350" cy="225" rx="40" ry="34" fill="#f4efe4" stroke="#2B4C6F" strokeWidth="4" />
      {plate.meat && blob(plate.meat, 165, 200, 46)}
      {plate.sides.map((s, i) => blob(s, slots[i][0], slots[i][1], 36))}
      {plate.sweet && blob(plate.sweet, 350, 225, 28)}
    </svg>
  );
}

function RecordSvg({ track }: { track: number }) {
  const reduced = useReducedMotion();
  const colors = ['#D9642B', '#2F5D3A', '#B5563A'];
  return (
    <svg viewBox="0 0 300 300" width="100%" height="100%" aria-hidden="true">
      <rect x="10" y="30" width="280" height="240" rx="14" fill="#6b4527" />
      <g className={reduced ? '' : 'spin'} style={{ transformOrigin: '140px 150px' }}>
        <circle cx="140" cy="150" r="110" fill="#141110" />
        {[100, 90, 80, 70, 60].map((r) => (
          <circle key={r} cx="140" cy="150" r={r} fill="none" stroke="#fff" strokeOpacity=".06" />
        ))}
        <circle cx="140" cy="150" r="44" fill={colors[track]} />
        <text x="140" y="146" textAnchor="middle" fontFamily="Alfa Slab One" fontSize="10" fill="#F8F1E4">
          MEMPHIS BEST
        </text>
        <text x="140" y="162" textAnchor="middle" fontFamily="Alfa Slab One" fontSize="10" fill="#F8F1E4">
          SOUL FOOD
        </text>
        <circle cx="140" cy="150" r="4" fill="#1F1B18" />
      </g>
      <path d="M262 60 L 250 120 L 205 180" stroke="#e8e6e2" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function MenuSection() {
  const reduced = useReducedMotion() ?? false;
  const [track, setTrack] = useState(0);
  const [plate, setPlate] = useState<PlateState>({ meat: null, sides: [], sweet: null });
  const [note, setNote] = useState('');

  const list: Dish[] = b.menu[TRACKS[track].key];

  const isOn = (id: string) => plate.meat === id || plate.sweet === id || plate.sides.includes(id);

  const toggle = (d: Dish) => {
    const k = TRACKS[track].key;
    setNote('');
    setPlate((p) => {
      if (k === 'meats') return { ...p, meat: p.meat === d.id ? null : d.id };
      if (k === 'sweets') return { ...p, sweet: p.sweet === d.id ? null : d.id };
      if (p.sides.includes(d.id)) return { ...p, sides: p.sides.filter((s) => s !== d.id) };
      if (p.sides.length >= 3) {
        setNote(`Three sides max — swapped out ${nameOf(p.sides[0])}.`);
        return { ...p, sides: [...p.sides.slice(1), d.id] };
      }
      return { ...p, sides: [...p.sides, d.id] };
    });
  };

  const summary = useMemo(() => {
    const items = [plate.meat, ...plate.sides].filter(Boolean).map((id) => nameOf(id!));
    if (!items.length && !plate.sweet) return 'Your plate is empty. Tap a meat and two or three sides.';
    let s = `Your plate: ${items.join(', ') || 'no meat or sides yet'}`;
    if (plate.sweet) s += `, plus ${nameOf(plate.sweet)} on the side`;
    return s + '.';
  }, [plate]);

  const count = (plate.meat ? 1 : 0) + plate.sides.length + (plate.sweet ? 1 : 0);

  return (
    <section id="menu" aria-labelledby="menu-title" className="section-pad quilt-ground">
      <div className="wrap">
        <SectionHead id="menu-title" kicker="From the steam table" title="Build a plate" />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14">
          {/* Left: record switcher + dish list */}
          <div>
            <Reveal className="stitched flex flex-col gap-5 bg-[var(--cream)] p-4 sm:flex-row sm:items-center sm:p-5">
              <LazyCanvas
                className="relative aspect-square w-full max-w-[220px] shrink-0 self-center"
                poster={asset('posters/record.webp')}
                posterAlt=""
                label={`A 45 rpm record on a turntable, playing ${TRACKS[track].side}: ${TRACKS[track].title}.`}
                scene={RecordScene}
                sceneProps={{ track, reduced }}
                fallback={<RecordSvg track={track} />}
              />
              <div className="flex-1">
                <p className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]" id="track-label">
                  Flip the record
                </p>
                <div role="tablist" aria-labelledby="track-label" className="flex flex-col gap-2">
                  {TRACKS.map((t, i) => (
                    <button
                      key={t.key}
                      role="tab"
                      id={`tab-${t.key}`}
                      aria-selected={track === i}
                      aria-controls="dish-panel"
                      tabIndex={track === i ? 0 : -1}
                      onClick={() => setTrack(i)}
                      onKeyDown={(e) => {
                        if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                          e.preventDefault();
                          const n = (i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : 2)) % 3;
                          setTrack(n);
                          document.getElementById(`tab-${TRACKS[n].key}`)?.focus();
                        }
                      }}
                      className={`flex min-h-[48px] items-center justify-between rounded-md border-2 border-[var(--cast-iron)] px-4 text-left transition-colors ${
                        track === i ? 'bg-[var(--cast-iron)] text-[var(--cream)]' : 'bg-transparent hover:bg-[var(--cream-deep)]'
                      }`}
                    >
                      <span>
                        <span className="text-xs font-bold uppercase tracking-[0.14em] opacity-80">{t.side}</span>
                        <span className="ml-2 font-display text-lg uppercase">{t.title}</span>
                      </span>
                      {track === i && <span className="text-[var(--cornbread)]" aria-hidden="true">●</span>}
                    </button>
                  ))}
                </div>
              </div>
            </Reveal>

            <div id="dish-panel" role="tabpanel" aria-labelledby={`tab-${TRACKS[track].key}`} className="mt-8">
              <p className="mb-4 font-serif text-lg italic text-[var(--ink-muted)]">{TRACKS[track].hint}</p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.ul
                  key={track}
                  className="grid gap-3 sm:grid-cols-2"
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  {list.map((d) => (
                    <li key={d.id}>
                      <button type="button" className="dish" aria-pressed={isOn(d.id)} onClick={() => toggle(d)}>
                        <span className="dish-check" aria-hidden="true">
                          {isOn(d.id) && Icon.check}
                        </span>
                        <span>
                          <span className="dish-name block">{d.name}</span>
                          <span className="dish-line block">{d.line}</span>
                          {d.flag && <span className="flag">{d.flag}</span>}
                        </span>
                      </button>
                    </li>
                  ))}
                </motion.ul>
              </AnimatePresence>
            </div>
          </div>

          {/* Right: the plate */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="stitched overflow-hidden bg-[#fffaf0]">
              <div className="gingham h-3" aria-hidden="true" />
              <LazyCanvas
                className="relative aspect-[4/3] w-full"
                poster={asset('posters/plate.webp')}
                posterAlt=""
                label={summary}
                scene={PlateScene}
                sceneProps={{ plate, reduced }}
                fallback={<PlateSvg plate={plate} />}
              />
              <div className="border-t-2 border-dashed border-[color-mix(in_srgb,var(--cast-iron)_25%,transparent)] p-5 sm:p-6">
                <p className="font-serif text-lg font-semibold" aria-live="polite">
                  {summary}
                </p>
                {note && (
                  <p className="mt-1 text-[var(--ink-muted)]" aria-live="polite">
                    {note}
                  </p>
                )}
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <a className="btn flex-1" href={`tel:${b.phone.tel}`}>
                    {Icon.phone}
                    Call in your order
                  </a>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    disabled={!count}
                    style={!count ? { opacity: 0.5, cursor: 'not-allowed' } : undefined}
                    onClick={() => {
                      setPlate({ meat: null, sides: [], sweet: null });
                      setNote('Plate cleared.');
                    }}
                  >
                    Clear plate
                  </button>
                </div>
                <p className="mt-4 text-[var(--ink-muted)]">
                  Just for fun — no ordering or prices online. Call{' '}
                  <a className="link font-semibold" href={`tel:${b.phone.tel}`}>
                    {b.phone.display}
                  </a>{' '}
                  for today’s menu.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

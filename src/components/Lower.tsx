import { useEffect, useState } from 'react';
import { business as b, hasSpecials, showMenuLink, type Weekday } from '../content/business';
import { DAY_LABEL, WEEK, fmt, hoursComplete, nowIn, openStatus } from '../lib/hours';
import { Icon, Logo, QuiltBorder, SweetTea } from './Art';
import { RatingBadge, Reveal, SectionHead } from './Bits';

/* ── Today's specials (hidden until specials exist) ────────── */
export function Specials() {
  if (!hasSpecials()) return null;
  const today = nowIn(b.timezone).day;
  const items = b.specials[today] ?? [];
  const days = WEEK.filter((d) => b.specials[d]?.length);
  return (
    <section id="specials" aria-labelledby="specials-title" className="section-pad bg-[var(--cream-deep)]">
      <div className="wrap">
        <Reveal className="cardboard mx-auto max-w-3xl -rotate-1 rounded-sm p-8 shadow-[0_18px_40px_rgba(31,27,24,.25)] sm:p-12">
          <h2 id="specials-title" className="text-[clamp(2.2rem,6vw,3.6rem)] leading-none">
            {items.length ? 'TODAY:' : 'SPECIALS'}
          </h2>
          {items.length ? (
            <ul className="mt-6 space-y-2 text-[clamp(1.4rem,3.4vw,2.2rem)]">
              {items.map((s) => (
                <li key={s}>— {s}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-2xl">No special posted for {DAY_LABEL[today]}. Call {b.phone.display}.</p>
          )}
          {days.length > 1 && (
            <table className="mt-8 w-full text-left font-body text-base">
              <caption className="sr-only">Specials by day</caption>
              <tbody>
                {days.map((d) => (
                  <tr key={d} className="border-t border-black/20">
                    <th scope="row" className="py-2 pr-4 font-semibold">
                      {DAY_LABEL[d]}
                    </th>
                    <td className="py-2">{b.specials[d]!.join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Reveal>
      </div>
    </section>
  );
}

/* ── About ─────────────────────────────────────────────── */
export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="on-dark section-pad bg-[var(--cast-iron)] text-[var(--cream)]">
      <QuiltBorder dark className="absolute inset-x-0 top-0" />
      <div className="wrap grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div>
          <SectionHead id="about-title" kicker="About the kitchen" title="A long menu and a full plate" dark />
          <Reveal className="max-w-[38rem] space-y-5 text-[1.15rem] leading-relaxed text-[var(--ink-on-dark)]">
            <p>
              Memphis Best Soul Food is a soul food kitchen at {b.address.street}. The menu runs long: meats like neck bones, ham hocks, turkey legs
              and smothered pork chops; sides like collard greens, black-eyed peas, cabbage, green beans and candied yams; and banana pudding,
              peach cobbler and cookies to finish.
            </p>
            <p className="text-[var(--ink-on-dark-muted)]">
              People who eat here talk about generous plates, plenty of choices and friendly faces behind the counter. Sit down and stay a while, carry it
              home, or have it brought to you.
            </p>
            {b.blackOwnedDisplayConfirmed && (
              <p>
                <span className="chip text-[var(--cornbread)]">Black-owned</span>
              </p>
            )}
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-1">
            {[
              ['Dine-in · Takeout · Delivery', 'Three ways to get your plate.'],
              [`${b.priceRange} per person`, 'As reported by diners on Google.'],
              [`${b.rating.value} ★ from ${b.rating.count} reviews`, `On Google, as of ${b.rating.asOf}.`],
            ].map(([t, s]) => (
              <li key={t} className="rounded-xl border-2 border-dashed border-[rgba(248,241,228,.35)] p-5">
                <p className="font-display text-xl uppercase leading-tight text-[var(--cornbread)]">{t}</p>
                <p className="mt-1 text-[var(--ink-on-dark-muted)]">{s}</p>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-center gap-3 text-[var(--ink-on-dark-muted)]">
            <SweetTea size={30} />
            <span className="script text-2xl text-[var(--cornbread)]">sweet tea’s on</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ── Reviews on church hand-fans ──────────────────────── */
const FAN_ART = [
  // sunburst rays
  (id: string) => (
    <>
      <defs>
        <clipPath id={id}>
          <path d="M20 120 C20 40 70 10 130 10 C190 10 240 40 240 120 C240 190 200 230 130 230 C60 230 20 190 20 120Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect width="260" height="240" fill="#E8B84A" />
        {Array.from({ length: 18 }, (_, i) => (
          <path key={i} d={`M130 250 L${130 + Math.cos((i / 18) * Math.PI * 2) * 300} ${250 + Math.sin((i / 18) * Math.PI * 2) * 300} L${130 + Math.cos(((i + 0.5) / 18) * Math.PI * 2) * 300} ${250 + Math.sin(((i + 0.5) / 18) * Math.PI * 2) * 300}Z`} fill="#D9642B" opacity=".55" />
        ))}
      </g>
    </>
  ),
  // quilt blocks
  (id: string) => (
    <>
      <defs>
        <clipPath id={id}>
          <path d="M20 120 C20 40 70 10 130 10 C190 10 240 40 240 120 C240 190 200 230 130 230 C60 230 20 190 20 120Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        {Array.from({ length: 48 }, (_, i) => {
          const x = (i % 8) * 34;
          const y = Math.floor(i / 8) * 40;
          const c = ['#2B4C6F', '#B5563A', '#2F5D3A', '#E8B84A'][(i * 3) % 4];
          return (
            <g key={i}>
              <rect x={x} y={y} width="34" height="40" fill="#F8F1E4" />
              <path d={i % 2 ? `M${x} ${y}h34L${x} ${y + 40}z` : `M${x + 34} ${y}v40H${x}z`} fill={c} opacity=".8" />
            </g>
          );
        })}
      </g>
    </>
  ),
];

function Fan({ quote, attribution, art, i }: { quote: string; attribution: string; art: number; i: number }) {
  return (
    <figure className="fan relative mx-auto w-full max-w-[340px]" style={{ rotate: `${(i - 1) * 3}deg` }} tabIndex={-1}>
      <svg viewBox="0 0 260 400" className="w-full drop-shadow-[0_14px_18px_rgba(31,27,24,.25)]" aria-hidden="true">
        {/* stick */}
        <rect x="122" y="200" width="16" height="196" rx="6" fill="#8a5a33" />
        <rect x="126" y="200" width="3" height="190" fill="#b27c4c" opacity=".7" />
        {FAN_ART[art](`fan-${i}`)}
        <path d="M20 120 C20 40 70 10 130 10 C190 10 240 40 240 120 C240 190 200 230 130 230 C60 230 20 190 20 120Z" fill="none" stroke="#1F1B18" strokeWidth="3" />
        <ellipse cx="130" cy="122" rx="92" ry="78" fill="#F8F1E4" stroke="#1F1B18" strokeWidth="2" strokeDasharray="5 4" />
      </svg>
      <figcaption className="sr-only">{attribution}</figcaption>
      <blockquote className="absolute inset-x-[19%] top-[12%] flex h-[33%] flex-col items-center justify-center text-center">
        <p className="font-serif text-[clamp(1rem,1.7vw,1.15rem)] font-semibold leading-snug">“{quote}”</p>
        <p className="mt-2 text-[0.8rem] font-semibold text-[var(--ink-muted)]" aria-hidden="true">
          {attribution}
        </p>
      </blockquote>
    </figure>
  );
}

function OrderSlip({ quote, attribution }: { quote: string; attribution: string }) {
  return (
    <figure className="fan mx-auto w-full max-w-[300px] rotate-2 self-center bg-[#fbf8ee] p-6 shadow-[0_14px_24px_rgba(31,27,24,.2)]" tabIndex={-1}>
      <div className="flex items-baseline justify-between border-b-2 border-[var(--collard)] pb-2 text-[var(--collard)]">
        <span className="font-display text-sm uppercase tracking-wider">Guest check</span>
        <span className="text-xs font-bold">No. 1</span>
      </div>
      <blockquote className="py-5" style={{ backgroundImage: 'repeating-linear-gradient(transparent 0 33px, rgba(43,76,111,.25) 33px 34px)' }}>
        <p className="script text-[2rem] leading-[34px] text-[var(--river)]">{quote}</p>
      </blockquote>
      <figcaption className="border-t border-dashed border-black/30 pt-2 text-sm font-semibold text-[var(--ink-muted)]">{attribution}</figcaption>
    </figure>
  );
}

export function Reviews() {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="section-pad overflow-hidden">
      <div className="wrap">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHead id="reviews-title" kicker="What folks say" title="Fanning the Word" misreg="var(--yam)" />
          <Reveal className="mb-10 md:mb-14">
            <RatingBadge />
          </Reveal>
        </div>
        <Reveal>
          <ul className="grid items-start gap-12 md:grid-cols-3 md:gap-8">
            {b.reviews.map((r, i) => {
              const attribution = [r.author, r.source, r.date].filter(Boolean).join(', ');
              return (
                <li key={r.quote}>
                  {r.style === 'fan' ? <Fan quote={r.quote} attribution={`— ${attribution}`} art={i % 2} i={i} /> : <OrderSlip quote={r.quote} attribution={`— ${attribution}`} />}
                </li>
              );
            })}
          </ul>
        </Reveal>
        <p className="mt-12 text-center">
          <a className="link inline-flex min-h-[44px] items-center gap-2 text-lg font-semibold" href={b.mapsUrl} target="_blank" rel="noopener">
            Read all {b.rating.count} reviews on Google <span className="h-5 w-5">{Icon.arrow}</span>
          </a>
        </p>
      </div>
    </section>
  );
}

/* ── Visit ─────────────────────────────────────────────── */
function OpenBadge() {
  const [status, setStatus] = useState(() => openStatus(b));
  useEffect(() => {
    const id = setInterval(() => setStatus(openStatus(b)), 60_000);
    return () => clearInterval(id);
  }, []);
  if (!status) return null;
  return (
    <span className="chip" style={{ color: status.open ? 'var(--collard)' : 'var(--gingham-red)' }}>
      <span aria-hidden="true">●</span> {status.label}
    </span>
  );
}

export function Visit() {
  const [copied, setCopied] = useState(false);
  const known = hoursComplete(b);
  const today = nowIn(b.timezone).day;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(b.address.oneLine);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* clipboard blocked — the address is still selectable */
    }
  };
  return (
    <section id="visit" aria-labelledby="visit-title" className="section-pad bg-[var(--cream-deep)]">
      <div className="wrap">
        <SectionHead id="visit-title" kicker="Come on by" title="Find us on South Third" misreg="var(--river)" />
        <div className="grid gap-8 lg:grid-cols-[1fr_1.15fr]">
          <Reveal className="stitched space-y-7 bg-[var(--cream)] p-6 sm:p-8">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[var(--ink-muted)]">Address</h3>
              <p className="mt-1 font-serif text-2xl font-semibold leading-snug">
                <a className="hover:underline" href={b.directionsUrl} target="_blank" rel="noopener">
                  {b.address.street}
                  <br />
                  {b.address.city}, {b.address.region} {b.address.postalCode}
                </a>
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <button type="button" onClick={copy} className="inline-flex min-h-[44px] items-center gap-2 rounded-md border-2 border-[var(--cast-iron)] px-3 font-semibold hover:bg-[var(--cream-deep)]">
                  <span className="h-4 w-4">{Icon.copy}</span>
                  {copied ? 'Copied' : 'Copy address'}
                </button>
                <span className="text-[var(--ink-muted)]">
                  Plus Code: <span className="font-semibold text-[var(--ink)]">{b.plusCode}</span>
                </span>
              </div>
              <p className="sr-only" aria-live="polite">
                {copied ? 'Address copied to clipboard' : ''}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[var(--ink-muted)]">Hours</h3>
              {known ? (
                <>
                  <div className="mt-2">
                    <OpenBadge />
                  </div>
                  <table className="mt-3 w-full max-w-sm text-left">
                    <caption className="sr-only">Opening hours (Central Time)</caption>
                    <tbody>
                      {WEEK.map((d: Weekday) => (
                        <tr key={d} className={d === today ? 'font-bold' : ''}>
                          <th scope="row" className="py-1 pr-6 font-semibold">
                            {DAY_LABEL[d]}
                          </th>
                          <td className="py-1">{b.hours[d] ? `${fmt(b.hours[d]!.open)} – ${fmt(b.hours[d]!.close)}` : 'Closed'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              ) : (
                <p className="mt-1 text-xl">
                  <a className="link font-semibold" href={`tel:${b.phone.tel}`}>
                    Call for today’s hours
                  </a>
                </p>
              )}
              <p className="mt-2 text-[var(--ink-muted)]">{b.busyNote}</p>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-[0.14em] text-[var(--ink-muted)]">How to eat</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {b.services.map((s) => (
                  <li key={s} className="chip text-[var(--collard)]">
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a className="btn btn-yam" href={`tel:${b.phone.tel}`}>
                {Icon.phone}
                {b.phone.display}
              </a>
              <a className="btn" href={b.directionsUrl} target="_blank" rel="noopener">
                {Icon.pin}
                Get Directions
              </a>
              {showMenuLink() && (
                <a className="btn btn-ghost" href={b.menuUrl} target="_blank" rel="noopener">
                  {Icon.menu}
                  See our menu
                </a>
              )}
            </div>
          </Reveal>
          <Reveal delay={0.08} className="stitched relative min-h-[360px] overflow-hidden bg-[var(--cream)] p-2">
            <iframe
              title={`Google map of ${b.name}, ${b.address.oneLine}`}
              src={b.mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-[360px] w-full rounded-lg border-0"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ── Footer ────────────────────────────────────────────── */
export function Footer() {
  return (
    <footer className="on-dark relative bg-[var(--cast-iron)] pt-14 pb-10 text-[var(--ink-on-dark)]">
      <QuiltBorder dark className="absolute inset-x-0 top-0" />
      <div className="wrap flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Logo size={72} />
          <p className="max-w-[34rem] text-lg">
            {b.name} · {b.address.oneLine} ·{' '}
            <a className="link" href={`tel:${b.phone.tel}`}>
              {b.phone.display}
            </a>
          </p>
        </div>
        <div className="text-[0.95rem] text-[var(--ink-on-dark-muted)] md:text-right">
          <p>
            Info from our{' '}
            <a className="link" href={b.mapsUrl} target="_blank" rel="noopener">
              Google listing
            </a>
            .
          </p>
          {!b.isApprovedByOwner && <p className="mt-1">Concept site — not yet affiliated with or approved by Memphis Best Soul Food</p>}
        </div>
      </div>
    </footer>
  );
}

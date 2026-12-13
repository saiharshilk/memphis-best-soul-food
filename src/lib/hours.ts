import type { Business, Weekday } from '../content/business';

export const WEEK: Weekday[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const DAY_LABEL: Record<Weekday, string> = {
  sun: 'Sunday',
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
};

/** Hours count as known only when every day is either filled in or explicitly listed in closedDays. */
export function hoursComplete(b: Pick<Business, 'hours' | 'closedDays'>) {
  return WEEK.every((d) => b.hours[d] || b.closedDays.includes(d));
}

/** Current weekday and minutes-since-midnight in the business timezone. */
export function nowIn(tz: string, date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const day = get('weekday').slice(0, 3).toLowerCase() as Weekday;
  return { day, minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export function fmt(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return m ? `${h12}:${String(m).padStart(2, '0')} ${suffix}` : `${h12} ${suffix}`;
}

/** null while hours are unconfirmed — the UI must then hide the badge. */
export function openStatus(b: Pick<Business, 'hours' | 'closedDays' | 'timezone'>, date = new Date()) {
  if (!hoursComplete(b)) return null;
  const { day, minutes } = nowIn(b.timezone, date);
  const h = b.hours[day];
  if (!h) return { open: false, label: 'Closed today' };
  const o = toMin(h.open);
  let c = toMin(h.close);
  if (c <= o) c += 24 * 60;
  if (minutes >= o && minutes < c) return { open: true, label: `Open now · until ${fmt(h.close)}` };
  if (minutes < o) return { open: false, label: `Closed · opens ${fmt(h.open)}` };
  return { open: false, label: 'Closed now' };
}

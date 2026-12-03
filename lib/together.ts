import { BANGKOK_OFFSET_MS } from "@/data/site";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export type Elapsed = {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalDays: number;
};

/**
 * Calendar-aware time between two instants, measured on the Bangkok wall clock.
 * Both instants are shifted by +7h and read with UTC getters, so the result does
 * not depend on the viewer's own timezone.
 */
export function elapsedSince(startMs: number, nowMs: number): Elapsed {
  const start = new Date(startMs + BANGKOK_OFFSET_MS);
  const now = nowMs + BANGKOK_OFFSET_MS;

  let totalMonths =
    (new Date(now).getUTCFullYear() - start.getUTCFullYear()) * 12 +
    (new Date(now).getUTCMonth() - start.getUTCMonth());
  if (addMonthsShifted(start, totalMonths) > now) totalMonths--;
  totalMonths = Math.max(0, totalMonths);

  let rest = Math.max(0, now - addMonthsShifted(start, totalMonths));
  const days = Math.floor(rest / DAY);
  rest -= days * DAY;
  const hours = Math.floor(rest / HOUR);
  rest -= hours * HOUR;
  const minutes = Math.floor(rest / MINUTE);
  rest -= minutes * MINUTE;

  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    days,
    hours,
    minutes,
    seconds: Math.floor(rest / SECOND),
    totalDays: Math.max(0, Math.floor((nowMs - startMs) / DAY)),
  };
}

export type Anniversary = {
  /** Which anniversary is next (1 = first). */
  number: number;
  daysUntil: number;
  /** True on the anniversary date itself (Bangkok calendar day). */
  isToday: boolean;
  /** Anniversary being celebrated today, when isToday. */
  todayNumber: number;
};

export function anniversaryInfo(startMs: number, nowMs: number): Anniversary {
  const start = new Date(startMs + BANGKOK_OFFSET_MS);
  const now = new Date(nowMs + BANGKOK_OFFSET_MS);
  const yearsSince = now.getUTCFullYear() - start.getUTCFullYear();

  const isToday =
    yearsSince >= 1 &&
    now.getUTCMonth() === start.getUTCMonth() &&
    now.getUTCDate() === start.getUTCDate();

  const todayStart = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate()
  );
  let next = yearsSince;
  let nextDate = startOfDayShifted(start, next);
  while (nextDate <= todayStart) {
    next++;
    nextDate = startOfDayShifted(start, next);
  }

  return {
    number: next,
    daysUntil: Math.round((nextDate - todayStart) / DAY),
    isToday,
    todayNumber: isToday ? yearsSince : 0,
  };
}

/** start (already shifted) + n months, clamping the day (e.g. Jan 31 + 1 → Feb 28). */
function addMonthsShifted(start: Date, n: number): number {
  const y = start.getUTCFullYear();
  const m = start.getUTCMonth() + n;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return Date.UTC(
    y,
    m,
    Math.min(start.getUTCDate(), lastDay),
    start.getUTCHours(),
    start.getUTCMinutes(),
    start.getUTCSeconds()
  );
}

function startOfDayShifted(start: Date, years: number): number {
  const y = start.getUTCFullYear() + years;
  const m = start.getUTCMonth();
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return Date.UTC(y, m, Math.min(start.getUTCDate(), lastDay));
}

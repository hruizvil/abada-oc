import scheduleJson from '../../../assets/data/schedule.json';

/** A run of days the academy is closed; start/end are inclusive local dates (YYYY-MM-DD). */
export interface Closure { start: string; end: string; label: string; }

/** One weekly class time: day 0=Sun … 6=Sat. */
export interface WeeklyClass { classId: string; day: number; time: string; }

const DAY_INDEX: Record<string, number> = {
  sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6
};

export const CLOSURES: Closure[] = (scheduleJson as { closures?: Closure[] }).closures ?? [];

/** Local YYYY-MM-DD (not toISOString, which is UTC and shifts evening dates). */
export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function closureOn(d: Date): Closure | undefined {
  const k = dateKey(d);
  return CLOSURES.find((c) => k >= c.start && k <= c.end);
}

/** Weekly class times from schedule.json ("Tuesdays & Thursdays" expands to two days). */
export function weeklyClasses(classIds: string[]): WeeklyClass[] {
  const out: WeeklyClass[] = [];
  for (const cls of scheduleJson.classes) {
    if (!classIds.includes(cls.id)) continue;
    for (const entry of cls.schedule) {
      for (const part of entry.days.split(/&|,|\band\b/i)) {
        const day = DAY_INDEX[part.trim().toLowerCase().replace(/s$/, '')];
        if (day !== undefined) out.push({ classId: cls.id, day, time: entry.time });
      }
    }
  }
  return out;
}

function parseKey(k: string): Date {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Closure ending today or later that starts within leadDays; for page-level notices. */
export function upcomingClosure(now: Date, leadDays = 30): Closure | undefined {
  const lead = new Date(now);
  lead.setDate(lead.getDate() + leadDays);
  const today = dateKey(now), horizon = dateKey(lead);
  return CLOSURES.find((c) => c.end >= today && c.start <= horizon);
}

/** Display text: "Dec 21 – Jan 5" and the first class day after it, e.g. "Wednesday, Jan 6". */
export function closureText(c: Closure): { range: string; resume: string } {
  const md = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const classDays = new Set(weeklyClasses(scheduleJson.classes.map((x) => x.id)).map((w) => w.day));
  const r = parseKey(c.end);
  do r.setDate(r.getDate() + 1); while (!classDays.has(r.getDay()) || closureOn(r));
  return {
    range: `${md(parseKey(c.start))} – ${md(parseKey(c.end))}`,
    resume: `${r.toLocaleDateString('en-US', { weekday: 'long' })}, ${md(r)}`
  };
}

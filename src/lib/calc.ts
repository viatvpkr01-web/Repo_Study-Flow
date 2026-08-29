import type { Session, Topic } from "../types";
import { addDays, dayKey, diffDays, isValidKey, parseKey, startOfWeek } from "./dates";

export interface Stats {
  totalHours: number;
  doneHours: number;
  remainingHours: number;
  done: number;
  total: number;
  pct: number;
}

export function topicStats(t: Topic): Stats {
  const totalHours = t.contents.reduce((a, c) => a + Math.max(0, c.hours), 0);
  const doneHours = t.contents
    .filter((c) => c.done)
    .reduce((a, c) => a + Math.max(0, c.hours), 0);
  const done = t.contents.filter((c) => c.done).length;
  return {
    totalHours,
    doneHours,
    remainingHours: totalHours - doneHours,
    done,
    total: t.contents.length,
    pct: totalHours > 0 ? (doneHours / totalHours) * 100 : 0,
  };
}

export function overallStats(topics: Topic[]): Stats {
  const all = topics.flatMap((t) => t.contents);
  const totalHours = all.reduce((a, c) => a + Math.max(0, c.hours), 0);
  const doneHours = all
    .filter((c) => c.done)
    .reduce((a, c) => a + Math.max(0, c.hours), 0);
  const done = all.filter((c) => c.done).length;
  return {
    totalHours,
    doneHours,
    remainingHours: totalHours - doneHours,
    done,
    total: all.length,
    pct: totalHours > 0 ? (doneHours / totalHours) * 100 : 0,
  };
}

/** Days from today until a date key. Null when the key is missing/invalid. */
export function daysUntil(dateKeyStr: string, today: Date): number | null {
  if (!isValidKey(dateKeyStr)) return null;
  return diffDays(parseKey(dateKeyStr), today);
}

/** Remaining lecture hours ÷ days left until the lecture completion date. */
export function requiredPerDay(
  remainingHours: number,
  completionDate: string,
  today: Date
): number {
  if (remainingHours <= 0) return 0;
  const d = daysUntil(completionDate, today);
  if (d === null) return 0;
  if (d <= 0) return remainingHours;
  return remainingHours / d;
}

export interface StreakInfo {
  current: number;
  best: number;
  studied: Set<string>;
}

/** Consecutive days with recorded study time (timer or manual). */
export function streakInfo(sessions: Session[], today: Date): StreakInfo {
  const studied = new Set(
    sessions.filter((s) => s.hours > 0).map((s) => s.date)
  );

  let current = 0;
  let cursor = studied.has(dayKey(today)) ? today : addDays(today, -1);
  while (studied.has(dayKey(cursor))) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const k of [...studied].sort()) {
    run = prev !== null && diffDays(parseKey(k), parseKey(prev)) === 1 ? run + 1 : 1;
    if (run > best) best = run;
    prev = k;
  }
  best = Math.max(best, current);

  return { current, best, studied };
}

export interface WeekDayModel {
  key: string;
  date: Date;
  planned: number;
  actual: number;
  count: number;
  isToday: boolean;
  inPast: boolean;
}

export interface WeekModel {
  days: WeekDayModel[];
  scale: number;
  fullTarget: number;      // planned load for the whole week
  targetToDate: number;    // what should be done by end of today
  actual: number;          // recorded this week
  remainingToTarget: number;
  pct: number;             // actual vs full weekly target
  sessionCount: number;
  deltaToDate: number;     // actual - targetToDate (ahead/behind)
  catchUpPerDay: number;   // extra per remaining day if behind
}

export function weekModel(
  sessions: Session[],
  completionDate: string,
  remainingHours: number,
  today: Date
): WeekModel {
  const rpd = requiredPerDay(remainingHours, completionDate, today);
  const ws = startOfWeek(today);
  const comp = isValidKey(completionDate) ? parseKey(completionDate) : null;

  const days: WeekDayModel[] = [];
  for (let i = 0; i < 7; i++) {
    const date = addDays(ws, i);
    const key = dayKey(date);
    const planned =
      rpd > 0 && (comp === null || diffDays(comp, date) >= 0) ? rpd : 0;
    const daySessions = sessions.filter((s) => s.date === key);
    const actual = daySessions.reduce((a, s) => a + Math.max(0, s.hours), 0);
    days.push({
      key,
      date,
      planned,
      actual,
      count: daySessions.length,
      isToday: diffDays(date, today) === 0,
      inPast: diffDays(date, today) < 0,
    });
  }

  const fullTarget = days.reduce((a, d) => a + d.planned, 0);
  const targetToDate = days
    .filter((d) => diffDays(d.date, today) <= 0)
    .reduce((a, d) => a + d.planned, 0);
  const actual = days.reduce((a, d) => a + d.actual, 0);
  const sessionCount = days.reduce((a, d) => a + d.count, 0);
  const pct = fullTarget > 0 ? (actual / fullTarget) * 100 : 0;
  const deltaToDate = actual - targetToDate;
  const futureDays = Math.max(
    1,
    days.filter((d) => diffDays(d.date, today) > 0).length
  );
  const catchUpPerDay = deltaToDate < 0 ? -deltaToDate / futureDays : 0;
  const scale = Math.max(2, ...days.map((d) => Math.max(d.planned, d.actual)));

  return {
    days,
    scale,
    fullTarget,
    targetToDate,
    actual,
    remainingToTarget: Math.max(0, fullTarget - actual),
    pct,
    sessionCount,
    deltaToDate,
    catchUpPerDay,
  };
}

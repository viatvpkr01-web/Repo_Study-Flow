import { useMemo } from "react";
import { useStore } from "../lib/store";
import { daysUntil, overallStats, requiredPerDay, streakInfo } from "../lib/calc";
import { addDays, dayKey, fmtClock, fmtH, fmtLong, trimNum } from "../lib/dates";
import { Card, Chip, ProgressBar, Reveal, Ring, useCountUp } from "./bits";
import {
  IconCalendar,
  IconCheck,
  IconFlameSolid,
  IconPen,
  IconTarget,
  IconTimer,
  IconTrendUp,
} from "./Icons";

export function OverviewSection({
  today,
  onLogStudy,
}: {
  today: Date;
  onLogStudy: () => void;
}) {
  const { state } = useStore();
  const stats = useMemo(() => overallStats(state.topics), [state.topics]);
  const rpd = requiredPerDay(stats.remainingHours, state.completionDate, today);
  const dl = daysUntil(state.completionDate, today);
  const examDl = daysUntil(state.examDate, today);

  const hour = today.getHours();
  const greeting =
    hour < 5 ? "Burning the midnight oil" : hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <section id="overview" className="scroll-mt-28">
      {/* greeting + actions */}
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-fog">
              <span className="relative flex h-2 w-2">
                <span className="pulse-dot absolute inline-flex h-full w-full rounded-full bg-pine-500" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-pine-600" />
              </span>
              {fmtLong(today)}
              <span className="tabular hidden rounded-md border border-line bg-card px-2 py-0.5 text-xs font-semibold text-ink sm:inline">
                {fmtClock(today)}
              </span>
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-ink sm:text-[2.6rem] sm:leading-[1.05]">
              {greeting}.
              <span className="ml-2 hidden font-semibold text-fog sm:inline">
                Here&rsquo;s where your lectures stand.
              </span>
            </h1>
          </div>
          <div className="flex items-center gap-2.5">
            <a
              href="#log"
              className="group inline-flex items-center gap-2 rounded-lg border border-line bg-card px-3.5 py-2 text-sm font-semibold text-ink shadow-sm transition hover:border-pine-300 hover:bg-pine-50"
            >
              <IconTimer className="h-4 w-4 text-pine-700 transition group-hover:scale-110" />
              Start timer
            </a>
            <button
              onClick={onLogStudy}
              className="inline-flex items-center gap-2 rounded-lg bg-pine-800 px-3.5 py-2 text-sm font-semibold text-pine-50 shadow-sm transition hover:-translate-y-px hover:bg-pine-700 active:translate-y-0"
            >
              <IconPen className="h-4 w-4" />
              Log study
            </button>
          </div>
        </div>
      </Reveal>

      {/* stat band */}
      <div className="mt-7 grid gap-4 xl:grid-cols-[1.15fr_1.25fr_1fr]">
        <Reveal delay={60}>
          <ProgressCard stats={stats} />
        </Reveal>
        <Reveal delay={130}>
          <PaceCard
            today={today}
            rpd={rpd}
            dl={dl}
            examDl={examDl}
            remaining={stats.remainingHours}
          />
        </Reveal>
        <Reveal delay={200}>
          <StreakCard today={today} />
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- overall progress ---------------- */

function ProgressCard({ stats }: { stats: ReturnType<typeof overallStats> }) {
  const shown = useCountUp(stats.pct);
  return (
    <Card className="flex h-full flex-col p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-fog">
          Lecture progress
        </h3>
        <IconTrendUp className="h-4 w-4 text-pine-600" />
      </div>
      <div className="flex flex-1 items-center gap-6">
        <Ring pct={stats.pct} size={150}>
          <div className="text-center">
            <div className="tabular font-display text-[2.1rem] font-bold leading-none text-ink">
              {Math.round(shown)}
              <span className="text-lg font-semibold text-fog">%</span>
            </div>
            <div className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-fog">
              complete
            </div>
          </div>
        </Ring>
        <div className="min-w-0 flex-1 space-y-3.5">
          <div>
            <div className="tabular font-display text-lg font-bold text-ink">
              {fmtH(stats.doneHours)}
              <span className="font-body text-sm font-medium text-fog"> of {fmtH(stats.totalHours)}</span>
            </div>
            <div className="mt-0.5 text-xs text-fog">lecture hours completed</div>
          </div>
          <ProgressBar pct={stats.pct} className="h-1.5" />
          <div className="flex flex-wrap gap-1.5 pt-1">
            <Chip tone="pine">
              <IconCheck className="h-3 w-3" strokeWidth={2.6} />
              {stats.done} of {stats.total} contents
            </Chip>
            <Chip>{fmtH(stats.remainingHours)} to go</Chip>
          </div>
        </div>
      </div>
    </Card>
  );
}

/* ---------------- dates & required pace ---------------- */

function PaceCard({
  today,
  rpd,
  dl,
  examDl,
  remaining,
}: {
  today: Date;
  rpd: number;
  dl: number | null;
  examDl: number | null;
  remaining: number;
}) {
  const { state, dispatch } = useStore();
  const shownRpd = useCountUp(rpd);

  return (
    <Card className="flex h-full flex-col p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-fog">
          Dates &amp; daily pace
        </h3>
        <IconCalendar className="h-4 w-4 text-pine-600" />
      </div>

      <div className="grid flex-1 grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
        <div className="rounded-lg bg-paper/80 p-3.5 ring-1 ring-line">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-fog">
            Today <span className="ml-1 rounded bg-pine-100 px-1.5 py-px text-[10px] font-bold text-pine-700">auto</span>
          </div>
          <div className="mt-1 font-display text-[1.05rem] font-bold leading-snug text-ink">
            {fmtLong(today)}
          </div>
        </div>

        <div className="rounded-lg bg-paper/80 p-3.5 ring-1 ring-line">
          <label htmlFor="completion-date" className="text-[11px] font-semibold uppercase tracking-wider text-fog">
            Lecture completion
          </label>
          <input
            id="completion-date"
            type="date"
            value={state.completionDate}
            onChange={(e) => dispatch({ type: "set-date", field: "completionDate", value: e.target.value })}
            className="mt-1 w-full cursor-pointer rounded-md border border-line bg-card px-2 py-1 font-display text-[1.05rem] font-bold text-ink transition hover:border-pine-300 focus:border-pine-500"
          />
          <div className="mt-1 text-xs font-medium text-fog">
            {dl === null ? "Set a date to compute pace" : dl < 0 ? "Past due — finish what's left" : dl === 0 ? "Due today" : `${dl} days from now`}
          </div>
        </div>

        <div className="rounded-lg bg-paper/80 p-3.5 ring-1 ring-line">
          <label htmlFor="exam-date" className="text-[11px] font-semibold uppercase tracking-wider text-fog">
            Exam date <span className="text-fog/70">(optional)</span>
          </label>
          <input
            id="exam-date"
            type="date"
            value={state.examDate}
            onChange={(e) => dispatch({ type: "set-date", field: "examDate", value: e.target.value })}
            className="mt-1 w-full cursor-pointer rounded-md border border-line bg-card px-2 py-1 font-display text-[1.05rem] font-bold text-ink transition hover:border-pine-300 focus:border-pine-500"
          />
          <div className="mt-1 text-xs font-medium text-fog">
            {examDl === null ? "Add your exam date" : examDl < 0 ? "Exam has passed" : `${examDl} days until the exam`}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-lg bg-pine-900 p-3.5 text-pine-50">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-pine-300">
            <IconTarget className="h-3.5 w-3.5" />
            Required per day
          </div>
          <div>
            <div className="tabular font-display text-[2rem] font-bold leading-tight">
              {remaining <= 0 ? (
                <span>Done!</span>
              ) : (
                <>
                  {shownRpd < 10 ? shownRpd.toFixed(1) : trimNum(shownRpd)}
                  <span className="ml-1 text-sm font-semibold text-pine-300">h / day</span>
                </>
              )}
            </div>
            <div className="mt-0.5 text-xs font-medium text-pine-300">
              {remaining <= 0
                ? "All lecture hours are complete."
                : `${fmtH(remaining)} remaining ÷ ${dl !== null && dl > 0 ? dl : "0"} day${dl === 1 ? "" : "s"} left`}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

/* ---------------- streak ---------------- */

function StreakCard({ today }: { today: Date }) {
  const { state } = useStore();
  const info = useMemo(() => streakInfo(state.sessions, today), [state.sessions, today]);

  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = addDays(today, i - 13);
    const key = dayKey(d);
    return { key, studied: info.studied.has(key), label: fmtLong(d) };
  });

  return (
    <Card className="flex h-full flex-col p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-fog">
          Study streak
        </h3>
        <IconFlameSolid
          className={`h-5 w-5 text-ember-500 ${info.current > 0 ? "flicker" : "opacity-40"}`}
        />
      </div>

      <div className="flex flex-1 flex-col">
        <div className="flex items-end gap-6">
          <div>
            <div className="tabular font-display text-[2.6rem] font-bold leading-none text-ink">
              {info.current}
            </div>
            <div className="mt-1 text-xs font-semibold uppercase tracking-wider text-fog">
              day{info.current === 1 ? "" : "s"} current
            </div>
          </div>
          <div className="border-l border-line pl-6">
            <div className="tabular font-display text-xl font-bold leading-none text-pine-700">
              {info.best}
            </div>
            <div className="mt-1 text-xs font-semibold uppercase tracking-wider text-fog">
              day{info.best === 1 ? "" : "s"} best
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="grid grid-cols-14 gap-[5px]" style={{ gridTemplateColumns: "repeat(14, minmax(0, 1fr))" }}>
            {last14.map((d) => (
              <div
                key={d.key}
                title={`${d.label}${d.studied ? " — studied" : ""}`}
                className={`h-5 rounded-[5px] transition ${
                  d.studied
                    ? "bg-ember-400 shadow-[inset_0_-2px_0_rgba(160,108,10,0.45)]"
                    : "bg-line"
                } ${d.key === dayKey(today) ? "ring-2 ring-pine-600/50" : ""}`}
              />
            ))}
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] font-semibold uppercase tracking-wider text-fog/80">
            <span>14 days ago</span>
            <span>today</span>
          </div>
        </div>

        <p className="mt-auto pt-4 text-xs leading-relaxed text-fog">
          {info.current > 0
            ? "Log some study time each day to keep it gently burning."
            : "Record any study time today to light a new streak."}
        </p>
      </div>
    </Card>
  );
}

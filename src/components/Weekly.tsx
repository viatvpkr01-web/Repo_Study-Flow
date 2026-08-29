import { useMemo } from "react";
import { useStore } from "../lib/store";
import { overallStats, streakInfo, weekModel } from "../lib/calc";
import { addDays, fmtH, fmtRange, trimNum } from "../lib/dates";
import { startOfWeek } from "../lib/dates";
import { Card, Reveal, SectionHead } from "./bits";
import { IconClock, IconFlameSolid, IconTarget, IconTrendDown, IconTrendUp } from "./Icons";

export function WeeklySection({ today }: { today: Date }) {
  const { state } = useStore();
  const stats = useMemo(() => overallStats(state.topics), [state.topics]);
  const week = useMemo(
    () => weekModel(state.sessions, state.completionDate, stats.remainingHours, today),
    [state.sessions, state.completionDate, stats.remainingHours, today]
  );
  const streak = useMemo(() => streakInfo(state.sessions, today), [state.sessions, today]);
  const range = fmtRange(startOfWeek(today), addDays(startOfWeek(today), 6));

  const ahead = week.deltaToDate >= 0;

  return (
    <section id="weekly" className="scroll-mt-28">
      <SectionHead
        kicker="This week"
        title="Weekly study report"
        right={
          <span className="rounded-md border border-line bg-card px-3 py-1.5 text-xs font-semibold text-fog shadow-sm">
            {range}
          </span>
        }
      />

      <Reveal>
        <Card className="p-6">
          {/* pace delta callout */}
          <div
            className={`mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg px-4 py-3 text-sm font-semibold ring-1 ${
              ahead
                ? "bg-pine-50 text-pine-800 ring-pine-200"
                : "bg-ember-100/70 text-ember-700 ring-ember-200"
            }`}
          >
            {ahead ? (
              <IconTrendUp className="h-4 w-4 shrink-0" />
            ) : (
              <IconTrendDown className="h-4 w-4 shrink-0" />
            )}
            {stats.remainingHours <= 0 ? (
              <span>All lectures complete — this week is yours for revision.</span>
            ) : ahead ? (
              <span>
                {fmtH(Math.abs(week.deltaToDate))} ahead of pace for this point of the week.
              </span>
            ) : (
              <span>
                {fmtH(Math.abs(week.deltaToDate))} behind pace
                {week.catchUpPerDay > 0 && (
                  <span className="font-medium opacity-80">
                    {" "}
                    — about {fmtH(week.catchUpPerDay)} extra per remaining day closes the gap.
                  </span>
                )}
              </span>
            )}
          </div>

          <div className="grid gap-8 lg:grid-cols-[1.55fr_1fr]">
            {/* chart */}
            <div>
              <div className="mb-3 flex items-center gap-5 text-xs font-semibold text-fog">
                <span className="inline-flex items-center gap-2">
                  <span className="h-3 w-3 rounded-[3px] border-[1.5px] border-dashed border-steel-500 bg-steel-100" />
                  Planned
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-3 w-3 rounded-[3px] bg-pine-600" />
                  Actual
                </span>
              </div>

              <div className="grid grid-cols-7 gap-1.5 sm:gap-3">
                {week.days.map((d, i) => {
                  const plannedH = d.planned > 0 ? Math.max(6, (d.planned / week.scale) * 100) : 0;
                  const actualH = d.actual > 0 ? Math.max(6, (d.actual / week.scale) * 100) : 0;
                  return (
                    <div
                      key={d.key}
                      className={`group relative flex flex-col rounded-lg px-0.5 pb-2 pt-1 transition ${
                        d.isToday ? "bg-pine-50 ring-1 ring-pine-200" : "hover:bg-paper"
                      }`}
                    >
                      {/* tooltip */}
                      <div className="pointer-events-none absolute -top-2 left-1/2 z-10 w-36 -translate-x-1/2 -translate-y-full rounded-lg bg-pine-900 px-3 py-2 text-left opacity-0 shadow-[var(--shadow-pop)] transition-opacity duration-150 group-hover:opacity-100">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-pine-300">
                          {d.date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}
                        </div>
                        <div className="mt-1 space-y-0.5 text-[11px] font-medium text-pine-50">
                          <div className="flex justify-between gap-2">
                            <span className="text-steel-300">Planned</span>
                            <span className="tabular">{d.planned > 0 ? fmtH(d.planned) : "—"}</span>
                          </div>
                          <div className="flex justify-between gap-2">
                            <span className="text-pine-300">Actual</span>
                            <span className="tabular">{d.actual > 0 ? fmtH(d.actual) : "—"}</span>
                          </div>
                          {d.count > 0 && (
                            <div className="text-pine-300/80">
                              {d.count} session{d.count === 1 ? "" : "s"}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex h-40 items-end justify-center gap-1 sm:gap-1.5">
                        {/* planned */}
                        <div
                          className={`bar-grow w-3 rounded-t-[4px] border-[1.5px] border-dashed border-steel-400 bg-steel-100 sm:w-4 ${
                            d.inPast ? "opacity-55" : ""
                          }`}
                          style={{ height: `${plannedH}%`, animationDelay: `${i * 55}ms` }}
                        />
                        {/* actual */}
                        <div
                          className={`bar-grow w-3 rounded-t-[4px] bg-pine-600 shadow-[inset_0_-3px_0_rgba(7,24,17,0.28)] sm:w-4 ${
                            actualH === 0 ? "hidden" : ""
                          }`}
                          style={{ height: `${actualH}%`, animationDelay: `${i * 55 + 90}ms` }}
                        />
                      </div>

                      <div className="mt-2 text-center">
                        <div
                          className={`text-[11px] font-bold uppercase ${
                            d.isToday ? "text-pine-800" : "text-fog"
                          }`}
                        >
                          {d.date.toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 2)}
                        </div>
                        <div className={`tabular text-[11px] font-medium ${d.isToday ? "font-bold text-pine-700" : "text-fog/70"}`}>
                          {d.date.getDate()}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* summary */}
            <div className="lg:border-l lg:border-line lg:pl-8">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-fog">
                Weekly summary
              </h3>
              <dl className="grid grid-cols-2 gap-x-4">
                <SummaryStat
                  label="Target hours"
                  value={fmtH(week.targetToDate)}
                  sub={`of ${fmtH(week.fullTarget)} full week`}
                />
                <SummaryStat label="Actual hours" value={fmtH(week.actual)} sub="timer + manual" tone="text-pine-700" />
                <SummaryStat
                  label="Still to log"
                  value={fmtH(week.remainingToTarget)}
                  sub="to hit the weekly target"
                />
                <SummaryStat
                  label="Completion"
                  value={`${trimNum(Math.round(week.pct))}%`}
                  sub="of weekly target"
                  tone={week.pct >= 100 ? "text-pine-700" : undefined}
                />
                <SummaryStat
                  label="Sessions"
                  value={String(week.sessionCount)}
                  sub="this week"
                />
                <div className="flex items-center gap-2.5 border-t border-line py-3.5">
                  <IconFlameSolid className={`h-4 w-4 ${streak.current > 0 ? "text-ember-500" : "text-line"}`} />
                  <div>
                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-fog">
                      Streak
                    </dt>
                    <dd className="tabular font-display text-lg font-bold leading-tight text-ink">
                      {streak.current} day{streak.current === 1 ? "" : "s"}
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="mt-4 flex items-start gap-2.5 rounded-lg bg-paper/80 p-3.5 text-xs leading-relaxed text-fog ring-1 ring-line">
                <IconTarget className="mt-0.5 h-4 w-4 shrink-0 text-pine-600" />
                <p>
                  The weekly target is your required daily pace (
                  <IconClock className="inline h-3 w-3" /> remaining hours ÷ days to completion) spread
                  across this week&rsquo;s days — it recalculates automatically.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </Reveal>
    </section>
  );
}

function SummaryStat({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: string;
}) {
  return (
    <div className="border-t border-line py-3.5 pr-2">
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-fog">{label}</dt>
      <dd className={`tabular font-display text-xl font-bold leading-tight ${tone ?? "text-ink"}`}>
        {value}
      </dd>
      {sub && <div className="mt-0.5 text-[11px] font-medium text-fog/80">{sub}</div>}
    </div>
  );
}

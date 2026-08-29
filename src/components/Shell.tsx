import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useStore } from "../lib/store";
import { overallStats, requiredPerDay, daysUntil } from "../lib/calc";
import { fmtH } from "../lib/dates";
import {
  IconBook,
  IconChart,
  IconFlameSolid,
  IconGauge,
  IconTimer,
  LogoMark,
} from "./Icons";

const NAV = [
  { id: "overview", label: "Overview", Icon: IconGauge },
  { id: "weekly", label: "Weekly report", Icon: IconChart },
  { id: "topics", label: "Topics", Icon: IconBook },
  { id: "log", label: "Study log", Icon: IconTimer },
];

export function Shell({ today, children }: { today: Date; children: ReactNode }) {
  const [active, setActive] = useState("overview");
  const { state } = useStore();
  const stats = useMemo(() => overallStats(state.topics), [state.topics]);
  const rpd = requiredPerDay(stats.remainingHours, state.completionDate, today);
  const dl = daysUntil(state.completionDate, today);

  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
        }
      },
      { rootMargin: "-38% 0px -55% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const go = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen">
      {/* ---------- desktop sidebar ---------- */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-pine-800 bg-pine-900 text-pine-100 lg:flex">
        <div className="flex items-center gap-3 px-5 pb-6 pt-7">
          <LogoMark className="h-9 w-9 text-pine-300" />
          <div>
            <div className="font-display text-xl font-bold leading-none tracking-tight text-white">
              Pace
            </div>
            <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.22em] text-pine-300/80">
              study planner
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {NAV.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => go(id)}
              className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                active === id
                  ? "bg-white/10 text-white"
                  : "text-pine-300 hover:bg-white/5 hover:text-pine-100"
              }`}
            >
              <span
                className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-ember-500 transition-all duration-300 ${
                  active === id ? "opacity-100" : "opacity-0"
                }`}
              />
              <Icon className={`h-[18px] w-[18px] ${active === id ? "text-ember-400" : ""}`} />
              {label}
            </button>
          ))}
        </nav>

        <div className="px-3 pb-5">
          <div className="rounded-xl bg-white/[0.06] p-4 ring-1 ring-white/10">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-pine-300">
              <IconFlameSolid className="h-3 w-3 text-ember-400" />
              Required pace
            </div>
            <div className="tabular mt-1.5 font-display text-2xl font-bold text-white">
              {fmtH(rpd)}
              <span className="ml-1 text-xs font-semibold text-pine-300">/ day</span>
            </div>
            <div className="mt-0.5 text-[11px] font-medium leading-snug text-pine-300/90">
              {dl !== null && dl >= 0
                ? `to finish lectures in ${dl} day${dl === 1 ? "" : "s"}`
                : "set a completion date above"}
            </div>
          </div>
          <p className="mt-4 px-1 text-[10px] font-medium leading-relaxed text-pine-300/60">
            Data is saved automatically in this browser. Nothing leaves your device.
          </p>
        </div>
      </aside>

      {/* ---------- mobile top bar ---------- */}
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between px-4 pt-3">
          <div className="flex items-center gap-2.5">
            <LogoMark className="h-7 w-7 text-pine-800" />
            <span className="font-display text-lg font-bold tracking-tight text-ink">Pace</span>
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-fog">
              study planner
            </span>
          </div>
          <span className="tabular inline-flex items-center gap-1.5 rounded-full bg-ember-100 px-2.5 py-1 text-xs font-bold text-ember-700 ring-1 ring-ember-200">
            <IconFlameSolid className="h-3 w-3" />
            {fmtH(rpd)}/day
          </span>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 py-2.5">
          {NAV.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => go(id)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                active === id
                  ? "bg-pine-800 text-pine-50"
                  : "text-fog hover:bg-pine-100 hover:text-pine-800"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      {/* ---------- main ---------- */}
      <main className="lg:pl-60">
        <div className="mx-auto max-w-6xl space-y-14 px-4 pb-16 pt-8 sm:px-6 lg:px-10 lg:pt-10">
          {children}

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-6 text-xs font-medium text-fog">
            <span className="inline-flex items-center gap-2">
              <LogoMark className="h-4 w-4 text-pine-700" />
              Pace — a calm way to finish your syllabus on time.
            </span>
            <span>Sub-topic → topic → dashboard → weekly report, always in sync.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

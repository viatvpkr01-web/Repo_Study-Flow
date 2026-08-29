import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { uid, useStore } from "../lib/store";
import { dayKey, diffDays, fmtElapsed, fmtH, fmtLong, fmtMed, parseKey } from "../lib/dates";
import type { Session } from "../types";
import { Card, Chip, Reveal, SectionHead } from "./bits";
import { IconClock, IconPen, IconTimer, IconTrash, IconX } from "./Icons";

const TIMER_KEY = "pace.timer.start";

export function LogSection({
  today,
  manualOpen,
  setManualOpen,
}: {
  today: Date;
  manualOpen: boolean;
  setManualOpen: (v: boolean) => void;
}) {
  return (
    <section id="log" className="scroll-mt-28">
      <SectionHead
        kicker="Time tracking"
        title="Timer & study log"
        right={
          <span className="text-xs font-medium text-fog">
            Every recorded session feeds your streak and weekly chart
          </span>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_1.45fr]">
        <Reveal>
          <TimerCard today={today} />
        </Reveal>
        <Reveal delay={90}>
          <SessionsCard today={today} onManual={() => setManualOpen(true)} />
        </Reveal>
      </div>
      {manualOpen && <ManualModal today={today} onClose={() => setManualOpen(false)} />}
    </section>
  );
}

/* ---------------- timer ---------------- */

function TimerCard({ today }: { today: Date }) {
  const { state, dispatch, toast } = useStore();
  const [startedAt, setStartedAt] = useState<number | null>(() => {
    const v = localStorage.getItem(TIMER_KEY);
    return v ? Number(v) : null;
  });
  const [, forceTick] = useState(0);

  useEffect(() => {
    if (startedAt === null) return;
    const id = window.setInterval(() => forceTick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [startedAt]);

  const running = startedAt !== null;
  const elapsed = running ? Date.now() - (startedAt as number) : 0;

  const todayHours = useMemo(
    () =>
      state.sessions
        .filter((s) => s.date === dayKey(today))
        .reduce((a, s) => a + s.hours, 0),
    [state.sessions, today]
  );

  const start = () => {
    const t = Date.now();
    setStartedAt(t);
    localStorage.setItem(TIMER_KEY, String(t));
  };

  const stop = (log: boolean) => {
    if (startedAt === null) return;
    const ms = Date.now() - startedAt;
    localStorage.removeItem(TIMER_KEY);
    setStartedAt(null);
    if (!log) return;
    if (ms < 60_000) {
      toast("Under a minute — nothing logged");
      return;
    }
    const hours = Math.round((ms / 3_600_000) * 100) / 100;
    dispatch({
      type: "add-session",
      session: { id: uid(), date: dayKey(new Date()), hours, source: "timer", note: "Timer session" },
    });
    toast(`Logged ${fmtH(hours)} of study`);
  };

  return (
    <Card className="flex h-full flex-col p-6">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-fog">
          Study timer
        </h3>
        <span
          className={`inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-bold uppercase tracking-wide ring-1 transition ${
            running
              ? "bg-ember-100 text-ember-700 ring-ember-200"
              : "bg-paper text-fog ring-line"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${running ? "pulse-dot bg-ember-500" : "bg-linedark"}`} />
          {running ? "Recording" : "Idle"}
        </span>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center rounded-xl bg-pine-900 py-8 text-center text-pine-50">
        <div
          className={`tabular font-display text-[3.2rem] font-bold leading-none tracking-tight sm:text-[3.8rem] ${
            running ? "" : "text-pine-300"
          }`}
        >
          {fmtElapsed(elapsed)}
        </div>
        <div className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-pine-300">
          {running ? "focused study in progress" : "ready when you are"}
        </div>

        <div className="mt-6 flex items-center gap-2.5">
          {!running ? (
            <button
              onClick={start}
              className="inline-flex items-center gap-2 rounded-lg bg-ember-500 px-5 py-2.5 text-sm font-bold text-pine-950 shadow-[var(--shadow-pop)] transition hover:-translate-y-px hover:bg-ember-400 active:translate-y-0"
            >
              <IconTimer className="h-4 w-4" strokeWidth={2.2} />
              Start timer
            </button>
          ) : (
            <>
              <button
                onClick={() => stop(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-pine-50 px-5 py-2.5 text-sm font-bold text-pine-900 transition hover:-translate-y-px hover:bg-white active:translate-y-0"
              >
                Stop &amp; log
              </button>
              <button
                onClick={() => stop(false)}
                className="rounded-lg px-3.5 py-2.5 text-sm font-semibold text-pine-300 transition hover:bg-white/10 hover:text-pine-50"
              >
                Discard
              </button>
            </>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs font-medium text-fog">
        <span className="inline-flex items-center gap-1.5">
          <IconClock className="h-3.5 w-3.5 text-pine-600" />
          Today so far: <strong className="tabular text-ink">{fmtH(todayHours)}</strong>
        </span>
        <span>Stopping logs a session automatically</span>
      </div>
    </Card>
  );
}

/* ---------------- sessions list ---------------- */

function SessionsCard({ today, onManual }: { today: Date; onManual: () => void }) {
  const { state, dispatch, toast } = useStore();

  const groups = useMemo(() => {
    const sorted = [...state.sessions].sort(
      (a, b) => diffDays(parseKey(b.date), parseKey(a.date))
    );
    const map = new Map<string, Session[]>();
    for (const s of sorted) {
      const arr = map.get(s.date);
      if (arr) arr.push(s);
      else map.set(s.date, [s]);
    }
    return [...map.entries()].slice(0, 10);
  }, [state.sessions]);

  const labelFor = (key: string) => {
    const d = parseKey(key);
    const diff = diffDays(d, today);
    if (diff === 0) return "Today";
    if (diff === -1) return "Yesterday";
    return fmtMed(d);
  };

  return (
    <Card className="flex h-full flex-col p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-fog">
          Recent sessions
        </h3>
        <button
          onClick={onManual}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-bold text-pine-800 transition hover:border-pine-300 hover:bg-pine-50"
        >
          <IconPen className="h-3.5 w-3.5" />
          Add manual entry
        </button>
      </div>

      <div className="thin-scroll -mr-2 max-h-[430px] flex-1 space-y-4 overflow-y-auto pr-2">
        {groups.length === 0 && (
          <p className="py-8 text-center text-sm text-fog">
            No sessions yet — start the timer or add a manual entry.
          </p>
        )}
        {groups.map(([dateKey, sessions]) => (
          <div key={dateKey}>
            <div className="mb-1.5 flex items-baseline justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-pine-700">
                {labelFor(dateKey)}
              </div>
              <div className="tabular text-[11px] font-semibold text-fog">
                {fmtH(sessions.reduce((a, s) => a + s.hours, 0))}
              </div>
            </div>
            <ul className="space-y-1">
              {sessions.map((s) => (
                <li
                  key={s.id}
                  className="group flex items-center gap-3 rounded-lg border border-transparent bg-paper/70 px-3 py-2 transition hover:border-line hover:bg-card"
                >
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-md ${
                      s.source === "timer" ? "bg-pine-100 text-pine-700" : "bg-steel-100 text-steel-600"
                    }`}
                    title={s.source === "timer" ? "Recorded with the timer" : "Manual entry"}
                  >
                    {s.source === "timer" ? (
                      <IconTimer className="h-3.5 w-3.5" />
                    ) : (
                      <IconPen className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
                    {s.note || (s.source === "timer" ? "Timer session" : "Manual study")}
                  </span>
                  <Chip tone={s.source === "timer" ? "pine" : "steel"} className="tabular">
                    {fmtH(s.hours)}
                  </Chip>
                  <button
                    onClick={() => {
                      dispatch({ type: "delete-session", id: s.id });
                      toast("Session removed");
                    }}
                    aria-label="Delete session"
                    className="rounded-md p-1 text-fog/40 transition hover:bg-rust-500/10 hover:text-rust-600 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <IconTrash className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <p className="mt-3 border-t border-line pt-3 text-[11px] font-medium text-fog">
        {fmtLong(today)} — sessions recorded here count toward your streak and weekly actuals.
      </p>
    </Card>
  );
}

/* ---------------- manual entry modal ---------------- */

function ManualModal({ today, onClose }: { today: Date; onClose: () => void }) {
  const { dispatch, toast } = useStore();
  const [date, setDate] = useState(dayKey(today));
  const [hours, setHours] = useState("1");
  const [minutes, setMinutes] = useState("30");
  const [note, setNote] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const totalH =
    (parseFloat(hours) || 0) + (parseFloat(minutes) || 0) / 60;
  const valid = totalH > 0 && date.length > 0;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    dispatch({
      type: "add-session",
      session: {
        id: uid(),
        date,
        hours: Math.round(totalH * 100) / 100,
        source: "manual",
        note: note.trim() || undefined,
      },
    });
    toast(`Logged ${fmtH(totalH)} manually`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-pine-950/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Log study time manually"
    >
      <div
        className="fade-slide w-full max-w-md rounded-xl border border-line bg-card p-6 shadow-[var(--shadow-pop)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between">
          <div>
            <h3 className="font-display text-xl font-bold tracking-tight text-ink">
              Log study time
            </h3>
            <p className="mt-0.5 text-sm text-fog">For sessions you tracked off-app.</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1.5 text-fog transition hover:bg-paper hover:text-ink"
          >
            <IconX className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="m-date" className="mb-1 block text-xs font-bold uppercase tracking-wider text-fog">
              Date
            </label>
            <input
              id="m-date"
              type="date"
              value={date}
              max={dayKey(today)}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-line bg-white/70 px-3 py-2 text-sm font-semibold text-ink focus:border-pine-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="m-hours" className="mb-1 block text-xs font-bold uppercase tracking-wider text-fog">
                Hours
              </label>
              <input
                id="m-hours"
                type="number"
                min={0}
                max={16}
                step={0.25}
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="tabular w-full rounded-lg border border-line bg-white/70 px-3 py-2 text-sm font-semibold text-ink focus:border-pine-500"
              />
            </div>
            <div>
              <label htmlFor="m-minutes" className="mb-1 block text-xs font-bold uppercase tracking-wider text-fog">
                Minutes
              </label>
              <input
                id="m-minutes"
                type="number"
                min={0}
                max={59}
                step={5}
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                className="tabular w-full rounded-lg border border-line bg-white/70 px-3 py-2 text-sm font-semibold text-ink focus:border-pine-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="m-note" className="mb-1 block text-xs font-bold uppercase tracking-wider text-fog">
              Note <span className="font-medium normal-case text-fog/70">(optional)</span>
            </label>
            <input
              id="m-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Organic chemistry — reaction mechanisms"
              className="w-full rounded-lg border border-line bg-white/70 px-3 py-2 text-sm font-medium text-ink placeholder:text-fog/50 focus:border-pine-500"
            />
          </div>

          {valid && (
            <p className="rounded-lg bg-pine-50 px-3 py-2 text-xs font-semibold text-pine-800 ring-1 ring-pine-200">
              This adds {fmtH(totalH)} to {labelForModal(date, today)} — streak and weekly chart update instantly.
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-line bg-card px-4 py-2 text-sm font-semibold text-fog transition hover:bg-paper"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!valid}
              className="rounded-lg bg-pine-800 px-4 py-2 text-sm font-semibold text-pine-50 transition hover:bg-pine-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Save entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function labelForModal(key: string, today: Date): string {
  const diff = diffDays(parseKey(key), today);
  if (diff === 0) return "today";
  if (diff === -1) return "yesterday";
  return fmtMed(parseKey(key));
}

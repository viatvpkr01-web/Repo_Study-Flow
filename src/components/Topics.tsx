import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useStore } from "../lib/store";
import { topicStats } from "../lib/calc";
import { fmtH, trimNum } from "../lib/dates";
import type { Topic } from "../types";
import { Card, Chip, ProgressBar, Reveal, SectionHead } from "./bits";
import { IconBook, IconCheck, IconChevron, IconPlus, IconTrash } from "./Icons";

export function TopicsSection() {
  const { state, dispatch, toast } = useStore();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");

  const totals = useMemo(
    () => ({
      contents: state.topics.reduce((a, t) => a + t.contents.length, 0),
      done: state.topics.reduce((a, t) => a + t.contents.filter((c) => c.done).length, 0),
    }),
    [state.topics]
  );

  const submitTopic = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    dispatch({ type: "add-topic", name: trimmed });
    toast(`Topic "${trimmed}" added`);
    setName("");
    setAdding(false);
  };

  return (
    <section id="topics" className="scroll-mt-28">
      <SectionHead
        kicker="Curriculum"
        title="Topics & contents"
        right={
          <div className="flex items-center gap-2">
            <Chip tone="pine">
              <IconCheck className="h-3 w-3" strokeWidth={2.6} />
              {totals.done} done
            </Chip>
            <Chip>{totals.contents - totals.done} remaining</Chip>
          </div>
        }
      />

      <div className="space-y-4">
        {state.topics.map((t, i) => (
          <Reveal key={t.id} delay={Math.min(i * 70, 280)}>
            <TopicCard topic={t} defaultOpen={i === 0} />
          </Reveal>
        ))}

        {state.topics.length === 0 && (
          <Card className="p-10 text-center">
            <IconBook className="mx-auto h-8 w-8 text-pine-300" />
            <p className="mt-3 font-display text-lg font-bold text-ink">No topics yet</p>
            <p className="mt-1 text-sm text-fog">Add your first subject to start planning lectures.</p>
          </Card>
        )}

        {/* add topic */}
        <Reveal>
          {adding ? (
            <Card className="p-4">
              <form onSubmit={submitTopic} className="flex flex-wrap items-center gap-2.5">
                <input
                  autoFocus
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Topic name — e.g. Economics"
                  className="min-w-0 flex-1 rounded-lg border border-line bg-white/70 px-3.5 py-2 text-sm font-medium text-ink placeholder:text-fog/60 focus:border-pine-500"
                />
                <button
                  type="submit"
                  disabled={!name.trim()}
                  className="rounded-lg bg-pine-800 px-4 py-2 text-sm font-semibold text-pine-50 transition hover:bg-pine-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Add topic
                </button>
                <button
                  type="button"
                  onClick={() => setAdding(false)}
                  className="rounded-lg border border-line bg-card px-3.5 py-2 text-sm font-semibold text-fog transition hover:bg-paper"
                >
                  Cancel
                </button>
              </form>
            </Card>
          ) : (
            <button
              onClick={() => setAdding(true)}
              className="group flex w-full items-center justify-center gap-2 rounded-xl border-[1.5px] border-dashed border-linedark bg-transparent py-4 text-sm font-semibold text-fog transition hover:border-pine-400 hover:bg-pine-50/60 hover:text-pine-800"
            >
              <IconPlus className="h-4 w-4 transition group-hover:rotate-90" />
              Add a topic
            </button>
          )}
        </Reveal>
      </div>
    </section>
  );
}

/* ---------------- single topic ---------------- */

function TopicCard({ topic, defaultOpen }: { topic: Topic; defaultOpen: boolean }) {
  const { dispatch, toast } = useStore();
  const [open, setOpen] = useState(defaultOpen);
  const [title, setTitle] = useState("");
  const [hours, setHours] = useState("2");
  const s = topicStats(topic);

  const addContent = (e: FormEvent) => {
    e.preventDefault();
    const h = parseFloat(hours);
    if (!title.trim() || Number.isNaN(h) || h <= 0) return;
    dispatch({ type: "add-content", topicId: topic.id, title: title.trim(), hours: h });
    toast(`"${title.trim()}" added to ${topic.name}`);
    setTitle("");
    setHours("2");
  };

  return (
    <Card className="overflow-hidden transition hover:border-pine-200">
      {/* header */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3.5 px-5 py-4 text-left sm:px-6"
        aria-expanded={open}
      >
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg transition ${
            s.pct >= 100 ? "bg-pine-700 text-pine-50" : "bg-pine-100 text-pine-700"
          }`}
        >
          {s.pct >= 100 ? <IconCheck className="h-4.5 w-4.5" strokeWidth={2.4} /> : <IconBook className="h-4.5 w-4.5" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <span className="font-display text-lg font-bold tracking-tight text-ink">{topic.name}</span>
            <span className="tabular text-xs font-semibold text-fog">
              {fmtH(s.doneHours)} of {fmtH(s.totalHours)} · {trimNum(Math.round(s.pct))}%
            </span>
          </span>
          <span className="mt-2 block">
            <ProgressBar pct={s.pct} className="h-1.5" tone={s.pct >= 100 ? "bg-pine-500" : "bg-pine-700"} />
          </span>
        </span>
        <span className="hidden shrink-0 items-center gap-1.5 sm:flex">
          <Chip tone="pine">{s.done} done</Chip>
          <Chip>{s.total - s.done} remaining</Chip>
        </span>
        <IconChevron
          className={`h-4 w-4 shrink-0 text-fog transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {/* mobile chips */}
      <div className="flex gap-1.5 px-5 pb-3 sm:hidden">
        <Chip tone="pine">{s.done} done</Chip>
        <Chip>{s.total - s.done} remaining</Chip>
      </div>

      {/* contents */}
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <div className="border-t border-line bg-paper/50 px-5 py-4 sm:px-6">
            {topic.contents.length === 0 && (
              <p className="py-2 text-sm text-fog">No contents yet — add the first lecture below.</p>
            )}
            <ul className="space-y-1">
              {topic.contents.map((c) => (
                <li
                  key={c.id}
                  className="group flex items-center gap-3 rounded-lg px-2 py-2 transition hover:bg-card"
                >
                  <button
                    role="checkbox"
                    aria-checked={c.done}
                    aria-label={`Mark "${c.title}" as ${c.done ? "not completed" : "completed"}`}
                    onClick={() =>
                      dispatch({ type: "toggle-content", topicId: topic.id, contentId: c.id })
                    }
                    className={`is-tick grid h-[22px] w-[22px] shrink-0 place-items-center rounded-md border-[1.5px] transition-all duration-200 ${
                      c.done
                        ? "is-checked border-pine-700 bg-pine-700 shadow-sm"
                        : "border-linedark bg-card hover:border-pine-500 hover:bg-pine-50"
                    }`}
                  >
                    <svg viewBox="0 0 14 14" className="h-3 w-3">
                      <path
                        className="check-path"
                        d="M2.6 7.4l3 3 5.8-6.6"
                        fill="none"
                        stroke="white"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>

                  <span
                    className={`min-w-0 flex-1 text-sm font-medium transition ${
                      c.done ? "text-fog line-through decoration-pine-300 decoration-2" : "text-ink"
                    }`}
                  >
                    {c.title}
                  </span>

                  <span className="flex shrink-0 items-center gap-1">
                    <input
                      type="number"
                      min={0.25}
                      step={0.25}
                      value={c.hours}
                      aria-label={`Lecture hours for ${c.title}`}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        dispatch({
                          type: "set-content-hours",
                          topicId: topic.id,
                          contentId: c.id,
                          hours: Number.isNaN(v) ? 0 : v,
                        });
                      }}
                      className="tabular w-16 rounded-md border border-line bg-card px-2 py-1 text-right text-sm font-semibold text-ink transition hover:border-pine-300 focus:border-pine-500"
                    />
                    <span className="text-xs font-semibold text-fog">h</span>
                  </span>

                  <button
                    onClick={() => {
                      dispatch({ type: "delete-content", topicId: topic.id, contentId: c.id });
                      toast(`"${c.title}" removed`);
                    }}
                    aria-label={`Delete ${c.title}`}
                    className="shrink-0 rounded-md p-1.5 text-fog/50 transition hover:bg-rust-500/10 hover:text-rust-600 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <IconTrash className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>

            {/* add content */}
            <form onSubmit={addContent} className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3.5">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="New content — e.g. Chapter 5: Thermodynamics"
                className="min-w-0 flex-1 basis-52 rounded-lg border border-line bg-card px-3 py-1.5 text-sm font-medium text-ink placeholder:text-fog/60 focus:border-pine-500"
              />
              <span className="flex items-center gap-1">
                <input
                  type="number"
                  min={0.25}
                  step={0.25}
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  aria-label="Hours for new content"
                  className="tabular w-20 rounded-lg border border-line bg-card px-2.5 py-1.5 text-right text-sm font-semibold text-ink focus:border-pine-500"
                />
                <span className="text-xs font-semibold text-fog">h</span>
              </span>
              <button
                type="submit"
                disabled={!title.trim() || Number.isNaN(parseFloat(hours)) || parseFloat(hours) <= 0}
                className="inline-flex items-center gap-1.5 rounded-lg bg-pine-800 px-3.5 py-1.5 text-sm font-semibold text-pine-50 transition hover:bg-pine-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <IconPlus className="h-3.5 w-3.5" strokeWidth={2.4} />
                Add
              </button>
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: "delete-topic", topicId: topic.id });
                  toast(`Topic "${topic.name}" deleted`);
                }}
                className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-fog/70 transition hover:bg-rust-500/10 hover:text-rust-600"
              >
                <IconTrash className="h-3.5 w-3.5" />
                Delete topic
              </button>
            </form>
          </div>
        </div>
      </div>
    </Card>
  );
}

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import type { Dispatch, ReactNode } from "react";
import type { PlannerState, Session, Topic } from "../types";
import { addDays, dayKey } from "./dates";
import { IconCheck } from "../components/Icons";

const STORAGE_KEY = "pace.planner.v1";

export const uid = (): string =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3);

function seed(): PlannerState {
  const today = new Date();
  const K = (offset: number) => dayKey(addDays(today, offset));
  const c = (title: string, hours: number, done = false, doneOff = -1) => ({
    id: uid(),
    title,
    hours,
    done,
    doneOn: done ? K(doneOff) : null,
  });

  const topics: Topic[] = [
    {
      id: uid(),
      name: "Mathematics",
      contents: [
        c("Limits & continuity", 3, true, -9),
        c("Differentiation", 4, true, -7),
        c("Applications of derivatives", 3.5),
        c("Definite integrals", 5),
      ],
    },
    {
      id: uid(),
      name: "Physics",
      contents: [
        c("Kinematics", 3, true, -5),
        c("Newton's laws", 4),
        c("Work, energy & power", 3),
        c("Momentum & collisions", 2.5),
      ],
    },
    {
      id: uid(),
      name: "Chemistry",
      contents: [
        c("Atomic structure", 2.5),
        c("Periodic trends", 2),
        c("Chemical bonding", 3.5),
      ],
    },
    {
      id: uid(),
      name: "Biology",
      contents: [
        c("Cell structure", 3, true, -2),
        c("Genetics & inheritance", 4),
      ],
    },
  ];

  const s = (
    offset: number,
    hours: number,
    source: Session["source"],
    note?: string
  ): Session => ({ id: uid(), date: K(offset), hours, source, note });

  const sessions: Session[] = [
    s(0, 1.5, "timer", "Integrals — problem set 4"),
    s(-1, 2, "timer", "Newton's laws revision"),
    s(-2, 1, "manual", "Flashcards — cell structure"),
    s(-3, 2.5, "timer", "Kinematics past paper"),
    s(-5, 1.5, "timer"),
    s(-6, 2, "manual", "Bonding diagrams + notes"),
    s(-7, 1, "timer"),
    s(-8, 2, "timer", "Differentiation drill"),
    s(-9, 1.5, "manual"),
    s(-10, 2, "timer", "Limits worksheet"),
    s(-12, 1, "manual", "Syllabus mapping"),
  ];

  return {
    topics,
    sessions,
    completionDate: K(21),
    examDate: K(35),
  };
}

function load(): PlannerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PlannerState;
      if (Array.isArray(parsed.topics) && Array.isArray(parsed.sessions)) {
        return parsed;
      }
    }
  } catch {
    /* fall through to seed */
  }
  return seed();
}

export type Action =
  | { type: "toggle-content"; topicId: string; contentId: string }
  | { type: "set-content-hours"; topicId: string; contentId: string; hours: number }
  | { type: "add-content"; topicId: string; title: string; hours: number }
  | { type: "delete-content"; topicId: string; contentId: string }
  | { type: "add-topic"; name: string }
  | { type: "delete-topic"; topicId: string }
  | { type: "set-date"; field: "completionDate" | "examDate"; value: string }
  | { type: "add-session"; session: Session }
  | { type: "delete-session"; id: string };

function reducer(state: PlannerState, action: Action): PlannerState {
  switch (action.type) {
    case "toggle-content":
      return {
        ...state,
        topics: state.topics.map((t) =>
          t.id !== action.topicId
            ? t
            : {
                ...t,
                contents: t.contents.map((c) =>
                  c.id !== action.contentId
                    ? c
                    : {
                        ...c,
                        done: !c.done,
                        doneOn: !c.done ? dayKey(new Date()) : null,
                      }
                ),
              }
        ),
      };
    case "set-content-hours":
      return {
        ...state,
        topics: state.topics.map((t) =>
          t.id !== action.topicId
            ? t
            : {
                ...t,
                contents: t.contents.map((c) =>
                  c.id === action.contentId
                    ? { ...c, hours: Math.max(0, action.hours) }
                    : c
                ),
              }
        ),
      };
    case "add-content":
      return {
        ...state,
        topics: state.topics.map((t) =>
          t.id === action.topicId
            ? {
                ...t,
                contents: [
                  ...t.contents,
                  { id: uid(), title: action.title, hours: action.hours, done: false, doneOn: null },
                ],
              }
            : t
        ),
      };
    case "delete-content":
      return {
        ...state,
        topics: state.topics.map((t) =>
          t.id === action.topicId
            ? { ...t, contents: t.contents.filter((c) => c.id !== action.contentId) }
            : t
        ),
      };
    case "add-topic":
      return {
        ...state,
        topics: [
          ...state.topics,
          { id: uid(), name: action.name, contents: [] },
        ],
      };
    case "delete-topic":
      return { ...state, topics: state.topics.filter((t) => t.id !== action.topicId) };
    case "set-date":
      return { ...state, [action.field]: action.value };
    case "add-session":
      return { ...state, sessions: [action.session, ...state.sessions] };
    case "delete-session":
      return { ...state, sessions: state.sessions.filter((s) => s.id !== action.id) };
    default:
      return state;
  }
}

interface StoreValue {
  state: PlannerState;
  dispatch: Dispatch<Action>;
  toast: (msg: string) => void;
}

const StoreCtx = createContext<StoreValue | null>(null);

export function useStore(): StoreValue {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}

interface ToastItem {
  id: number;
  msg: string;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable — keep running in memory */
    }
  }, [state]);

  const toast = useCallback((msg: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, msg }]);
    window.setTimeout(
      () => setToasts((t) => t.filter((x) => x.id !== id)),
      2800
    );
  }, []);

  const value = useMemo(() => ({ state, dispatch, toast }), [state, toast]);

  return (
    <StoreCtx.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-[70] flex w-[calc(100%-2.5rem)] max-w-xs flex-col gap-2"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="toast-in pointer-events-auto flex items-center gap-2.5 rounded-lg bg-pine-900 px-4 py-3 text-sm font-medium text-pine-50 shadow-[var(--shadow-pop)]"
          >
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-pine-700 text-pine-100">
              <IconCheck className="h-3 w-3" strokeWidth={2.6} />
            </span>
            {t.msg}
          </div>
        ))}
      </div>
    </StoreCtx.Provider>
  );
}

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

/** Ticking clock — keeps "today" rolling over at midnight. */
export function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** Eases a number toward its target whenever it changes. */
export function useCountUp(target: number, duration = 750): number {
  const [val, setVal] = useState(target);
  const prev = useRef(target);
  useEffect(() => {
    const from = prev.current;
    prev.current = target;
    if (from === target) return;
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const e = 1 - Math.pow(1 - p, 3);
      setVal(from + (target - from) * e);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return val;
}

/** Scroll-reveal wrapper (adds .in once visible). */
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`reveal ${inView ? "in" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

/** Animated SVG progress ring. */
export function Ring({
  pct,
  size = 150,
  stroke = 11,
  children,
}: {
  pct: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.min(100, Math.max(0, pct));
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-pine-100"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className="stroke-pine-700 transition-[stroke-dashoffset] duration-1000 ease-out"
          style={{
            strokeDasharray: c,
            strokeDashoffset: c - (clamped / 100) * c,
          }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

/** Horizontal progress bar with width animation. */
export function ProgressBar({
  pct,
  className = "",
  tone = "bg-pine-700",
}: {
  pct: number;
  className?: string;
  tone?: string;
}) {
  const clamped = Math.min(100, Math.max(0, pct));
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-pine-100 ${className}`}>
      <div
        className={`width-grow h-full rounded-full ${tone} transition-[width] duration-700 ease-out`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function SectionHead({
  kicker,
  title,
  right,
}: {
  kicker: string;
  title: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-pine-600">
          {kicker}
        </p>
        <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-[1.7rem]">
          {title}
        </h2>
      </div>
      {right}
    </div>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-line bg-card shadow-[var(--shadow-lift)] ${className}`}
    >
      {children}
    </div>
  );
}

export function Chip({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: "neutral" | "pine" | "ember" | "steel";
  className?: string;
}) {
  const tones: Record<string, string> = {
    neutral: "bg-paper text-fog border-line",
    pine: "bg-pine-100 text-pine-800 border-pine-200",
    ember: "bg-ember-100 text-ember-700 border-ember-200",
    steel: "bg-steel-100 text-steel-700 border-steel-200",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

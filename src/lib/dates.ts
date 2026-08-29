export const dayKey = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const parseKey = (k: string): Date => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

export const isValidKey = (k: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(k);

export const startOfDay = (d: Date): Date =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

export const addDays = (d: Date, n: number): Date => {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
};

export const diffDays = (a: Date, b: Date): number =>
  Math.round((startOfDay(a).getTime() - startOfDay(b).getTime()) / 86_400_000);

/** Monday-based start of week */
export const startOfWeek = (d: Date): Date => {
  const s = startOfDay(d);
  return addDays(s, -((s.getDay() + 6) % 7));
};

export const fmtLong = (d: Date): string =>
  d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

export const fmtMed = (d: Date): string =>
  d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

export const fmtShort = (d: Date): string =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export const fmtRange = (a: Date, b: Date): string =>
  `${fmtShort(a)} – ${fmtShort(b)}`;

export const fmtClock = (d: Date): string =>
  d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export const trimNum = (n: number): string =>
  String(Math.round(n * 100) / 100);

export const fmtH = (h: number): string => {
  if (h <= 0) return "0 h";
  if (h < 1) return `${Math.round(h * 60)} m`;
  return `${trimNum(h)} h`;
};

export const fmtElapsed = (ms: number): string => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

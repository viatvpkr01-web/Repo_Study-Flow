export interface Content {
  id: string;
  title: string;
  hours: number;
  done: boolean;
  doneOn: string | null;
}

export interface Topic {
  id: string;
  name: string;
  contents: Content[];
}

export type SessionSource = "timer" | "manual";

export interface Session {
  id: string;
  date: string; // YYYY-MM-DD
  hours: number;
  source: SessionSource;
  note?: string;
}

export interface PlannerState {
  topics: Topic[];
  sessions: Session[];
  completionDate: string; // lecture completion date
  examDate: string; // optional exam date
}

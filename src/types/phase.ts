
export type PhaseId = "green" | "orange" | "red";

export interface Phase {
  id: PhaseId;
  number: number;
  title: string;
  description: string;
  signals: string[];
  helpingActions: string[];
  supportActions: string[];
  unhelpfulActions: string[];
  unhelpfulSupportActions: string[];
}

export type PhaseField =
  | "signals"
  | "helpingActions"
  | "supportActions"
  | "unhelpfulActions"
  | "unhelpfulSupportActions";
export type PhaseId =
  | "green"
  | "orange"
  | "red";

export type SignalCategory =
  | "physical"
  | "emotions"
  | "thoughts"
  | "behavior"
  | "other";

export type SignalGroups = Record<
  SignalCategory,
  string[]
>;

export interface Phase {
  id: PhaseId;
  number: number;
  title: string;
  description: string;

  signals: string[];
  signalGroups?: SignalGroups;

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
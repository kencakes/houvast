
import type { PhaseId } from "./phase";

export interface CheckIn {
  id: string;
  createdAt: string;
  phase: PhaseId | null;
  signals: string[];
  helpfulActions: string[];
  note: string;
}

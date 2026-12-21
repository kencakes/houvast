
export type CommunicationTone =
  | "urgent"
  | "calm"
  | "overwhelmed"
  | "connection"
  | "boundaries";

export interface CommunicationCard {
  id: string;
  title: string;
  message: string;
  tone: CommunicationTone;
  custom?: boolean;
}

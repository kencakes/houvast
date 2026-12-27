export const BACKUP_STORAGE_KEYS = [
  "houvast-language",
  "houvast-check-ins-v1",
  "houvast-communication-v1",
  "houvast-emergency-contacts-v1",
  "houvast-personal-support-v1",
  "houvast-personal-support-en-v1",
  "houvast-phase-plan-v1",
  "houvast-phase-plan-en-v1",
  "houvast-toolbox-v1",
] as const;

export type BackupStorageKey =
  (typeof BACKUP_STORAGE_KEYS)[number];

export type BackupData = Record<
  BackupStorageKey,
  string | null
>;

export interface HouvastBackup {
  app: "houvast";
  version: 1;
  exportedAt: string;
  data: BackupData;
}
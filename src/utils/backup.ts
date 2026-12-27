import {
  BACKUP_STORAGE_KEYS,
} from "../types/backup";

import type {
  BackupData,
  HouvastBackup,
} from "../types/backup";

import {
  isRecord,
  isValidStoredData,
} from "./backupValidation";

const MAX_BACKUP_SIZE = 25 * 1024 * 1024;

export function createBackup(): HouvastBackup {
  const data = Object.fromEntries(
    BACKUP_STORAGE_KEYS.map((key) => [
      key,
      localStorage.getItem(key),
    ])
  ) as BackupData;

  return {
    app: "houvast",
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
}

export function downloadBackup(
  backup: HouvastBackup = createBackup()
): void {
  const content = JSON.stringify(
    backup,
    null,
    2
  );

  const blob = new Blob([content], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);

  const date = backup.exportedAt.slice(0, 10);

  const link = document.createElement("a");

  link.href = url;
  link.download = `houvast-backup-${date}.json`;

  document.body.appendChild(link);

  link.click();
  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

export function validateBackup(
  value: unknown
): HouvastBackup {
  if (
    !isRecord(value) ||
    value.app !== "houvast" ||
    value.version !== 1
  ) {
    throw new Error("INVALID_BACKUP");
  }

  if (
    typeof value.exportedAt !== "string" ||
    Number.isNaN(Date.parse(value.exportedAt))
  ) {
    throw new Error("INVALID_DATE");
  }

  if (!isRecord(value.data)) {
    throw new Error("INVALID_DATA");
  }

  const data = {} as BackupData;

  for (const key of BACKUP_STORAGE_KEYS) {
    if (
      !Object.prototype.hasOwnProperty.call(
        value.data,
        key
      )
    ) {
      throw new Error("MISSING_DATA");
    }

    const stored = value.data[key];

    if (stored === null) {
      data[key] = null;
      continue;
    }

    if (
      typeof stored !== "string" ||
      !isValidStoredData(key, stored)
    ) {
      throw new Error("INVALID_DATA");
    }

    data[key] = stored;
  }

  return {
    app: "houvast",
    version: 1,
    exportedAt: value.exportedAt,
    data,
  };
}

export async function readBackup(
  file: File
): Promise<HouvastBackup> {
  if (!file.name.toLowerCase().endsWith(".json")) {
    throw new Error("INVALID_FILE_TYPE");
  }

  if (file.size > MAX_BACKUP_SIZE) {
    throw new Error("FILE_TOO_LARGE");
  }

  let parsed: unknown;

  try {
    const content = await file.text();

    parsed = JSON.parse(content);
  } catch {
    throw new Error("INVALID_JSON");
  }

  return validateBackup(parsed);
}

export function getBackupPreview(
  backup: HouvastBackup
) {
  const storedKeys = BACKUP_STORAGE_KEYS.filter(
    (key) => backup.data[key] !== null
  );

  const missingKeys = BACKUP_STORAGE_KEYS.filter(
    (key) => backup.data[key] === null
  );

  return {
    exportedAt: backup.exportedAt,
    storedKeys,
    missingKeys,
    language: backup.data["houvast-language"],
  };
}

function applyBackupData(
  data: BackupData
): void {
  const current = createBackup().data;

  // Remove changed values first to free storage.

  for (const key of BACKUP_STORAGE_KEYS) {
    if (
      current[key] !== null &&
      current[key] !== data[key]
    ) {
      localStorage.removeItem(key);
    }
  }

  // Restore the values contained in the backup.

  for (const key of BACKUP_STORAGE_KEYS) {
    const stored = data[key];

    if (
      stored !== null &&
      stored !== current[key]
    ) {
      localStorage.setItem(key, stored);
    }
  }
}

export function restoreBackup(
  backup: HouvastBackup
): void {
  // Always validate again before modifying data.

  const validated = validateBackup(backup);

  // Keep the existing data available for rollback.

  const previous = createBackup();

  try {
    applyBackupData(validated.data);
  } catch {
    try {
      applyBackupData(previous.data);
    } catch {
      throw new Error("ROLLBACK_FAILED");
    }

    throw new Error("RESTORE_FAILED");
  }
}
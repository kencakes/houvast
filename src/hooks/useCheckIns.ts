
import { useState } from "react";
import type { CheckIn } from "../types/checkIn";

const STORAGE_KEY = "houvast-check-ins-v1";

function loadCheckIns(): CheckIn[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return [];

    const parsed = JSON.parse(stored);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (entry) =>
        entry &&
        typeof entry.id === "string" &&
        typeof entry.createdAt === "string" &&
        !Number.isNaN(Date.parse(entry.createdAt)) &&
        [null, "green", "orange", "red"].includes(
          entry.phase
        ) &&
        typeof entry.note === "string" &&
        Array.isArray(entry.signals) &&
        Array.isArray(entry.helpfulActions)
    );
  } catch {
    return [];
  }
}

export function useCheckIns() {
  const [checkIns, setCheckIns] =
    useState<CheckIn[]>(loadCheckIns);

  function persist(entries: CheckIn[]): boolean {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(entries)
      );

      setCheckIns(entries);
      return true;
    } catch {
      return false;
    }
  }

  function addCheckIn(
    entry: Omit<CheckIn, "id" | "createdAt">
  ): boolean {
    const newEntry: CheckIn = {
      ...entry,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };

    return persist([newEntry, ...checkIns]);
  }

  function deleteCheckIn(id: string): boolean {
    return persist(
      checkIns.filter((entry) => entry.id !== id)
    );
  }

  function clearHistory(): boolean {
    try {
      localStorage.removeItem(STORAGE_KEY);
      setCheckIns([]);
      return true;
    } catch {
      return false;
    }
  }

  return {
    checkIns,
    addCheckIn,
    deleteCheckIn,
    clearHistory,
  };
}

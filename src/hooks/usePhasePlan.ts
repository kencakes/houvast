import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  phases as defaultPhases,
} from "../data/phases";

import {
  getEnglishPhase,
} from "../data/phaseTranslations";

import {
  isSignalGroups,
  flattenSignalGroups,
} from "../utils/signals";

import type {
  Phase,
  PhaseField,
} from "../types/phase";

const STORAGE_KEYS = {
  nl: "houvast-phase-plan-v1",
  en: "houvast-phase-plan-en-v1",
};

type PlanLanguage = "nl" | "en";

type StoredPhase = Record<string, unknown>;

const editableFields: PhaseField[] = [
  "signals",
  "helpingActions",
  "supportActions",
  "unhelpfulActions",
  "unhelpfulSupportActions",
];

function isStoredPhase(
  value: unknown
): value is StoredPhase {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

function isStringArray(
  value: unknown
): value is string[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item: unknown) => typeof item === "string"
    )
  );
}

/* Read saved phases */

function readSavedPlan(
  storageKey: string
): StoredPhase[] {
  try {
    const stored = localStorage.getItem(storageKey);

    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isStoredPhase);
  } catch {
    return [];
  }
}

/* Merge stored content with a phase */

function mergePhase(
  phase: Phase,
  stored?: StoredPhase
): Phase {
  if (!stored) return phase;

  const result = { ...phase };

  editableFields.forEach((field) => {
    const value = stored[field];

    if (isStringArray(value)) {
      result[field] = value;
    }
  });

  if (isSignalGroups(stored.signalGroups)) {
    result.signalGroups = stored.signalGroups;

    result.signals = flattenSignalGroups(
      stored.signalGroups
    );
  } else if (isStringArray(stored.signals)) {
    delete result.signalGroups;
  }

  return result;
}

/* Load original Dutch plan */

function loadDutchPlan(): Phase[] {
  const saved = readSavedPlan(STORAGE_KEYS.nl);

  return defaultPhases.map((phase) =>
    mergePhase(
      phase,
      saved.find((item) => item.id === phase.id)
    )
  );
}

/* Main hook */

export function usePhasePlan() {
  const { i18n } = useTranslation();

  const language: PlanLanguage =
    i18n.resolvedLanguage === "en"
      ? "en"
      : "nl";

  const [dutchPlan, setDutchPlan] =
    useState<Phase[]>(loadDutchPlan);

  const [englishOverrides, setEnglishOverrides] =
    useState<StoredPhase[]>(() =>
      readSavedPlan(STORAGE_KEYS.en)
    );

  /* Build English plan */

  const englishPlan = useMemo(() => {
    return dutchPlan.map((phase) => {
      const translatedPhase = getEnglishPhase(phase);

      const savedEnglishPhase = englishOverrides.find(
        (item) => item.id === phase.id
      );

      return mergePhase(
        translatedPhase,
        savedEnglishPhase
      );
    });
  }, [dutchPlan, englishOverrides]);

  const phases =
    language === "en"
      ? englishPlan
      : dutchPlan;

  /* Save phase */

  function savePhase(
    updatedPhase: Phase
  ): boolean {
    try {
      if (language === "en") {
        const updatedEnglishPlan = [
          ...englishOverrides.filter(
            (phase) => phase.id !== updatedPhase.id
          ),
          { ...updatedPhase },
        ];

        localStorage.setItem(
          STORAGE_KEYS.en,
          JSON.stringify(updatedEnglishPlan)
        );

        setEnglishOverrides(updatedEnglishPlan);
      } else {
        const updatedDutchPlan = dutchPlan.map(
          (phase) =>
            phase.id === updatedPhase.id
              ? updatedPhase
              : phase
        );

        localStorage.setItem(
          STORAGE_KEYS.nl,
          JSON.stringify(updatedDutchPlan)
        );

        setDutchPlan(updatedDutchPlan);
      }

      return true;
    } catch {
      return false;
    }
  }

  /* Reset current language only */

  function resetPlan(): boolean {
    try {
      localStorage.removeItem(
        STORAGE_KEYS[language]
      );

      if (language === "en") {
        setEnglishOverrides([]);
      } else {
        setDutchPlan(defaultPhases);
      }

      return true;
    } catch {
      return false;
    }
  }

  return {
    phases,
    language,
    savePhase,
    resetPlan,
  };
}
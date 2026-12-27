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

export type PlanLanguage = "nl" | "en";

export type PhaseTranslations = Partial<
  Record<PlanLanguage, Phase>
>;

export type SavePlanResult =
  | "saved"
  | "failed"
  | "rollbackFailed";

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
      (item: unknown) =>
        typeof item === "string"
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
    (i18n.resolvedLanguage ?? i18n.language)
      .startsWith("en")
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
      const translatedPhase =
        getEnglishPhase(phase);

      const savedEnglishPhase =
        englishOverrides.find(
          (item) => item.id === phase.id
        );

      return mergePhase(
        translatedPhase,
        savedEnglishPhase
      );
    });
  }, [dutchPlan, englishOverrides]);

  /* Both language versions */

  const plans: Record<PlanLanguage, Phase[]> = {
    nl: dutchPlan,
    en: englishPlan,
  };

  const phases = plans[language];

  /* Save one or both language versions */

  function savePhaseTranslations(
    updates: PhaseTranslations
  ): SavePlanResult {
    const dutchUpdate = updates.nl;
    const englishUpdate = updates.en;

    const updatedDutchPlan = dutchUpdate
      ? dutchPlan.map((phase) =>
          phase.id === dutchUpdate.id
            ? dutchUpdate
            : phase
        )
      : dutchPlan;

    const updatedEnglishOverrides = englishUpdate
      ? [
          ...englishOverrides.filter(
            (phase) =>
              phase.id !== englishUpdate.id
          ),
          { ...englishUpdate },
        ]
      : englishOverrides;

    const previousValues = new Map<
      PlanLanguage,
      string | null
    >();

    const written: PlanLanguage[] = [];

    try {
      const pending: {
        language: PlanLanguage;
        value: string;
      }[] = [];

      if (dutchUpdate) {
        pending.push({
          language: "nl",
          value: JSON.stringify(updatedDutchPlan),
        });
      }

      if (englishUpdate) {
        pending.push({
          language: "en",
          value: JSON.stringify(
            updatedEnglishOverrides
          ),
        });
      }

      /* Keep previous values before saving */

      for (const update of pending) {
        previousValues.set(
          update.language,
          localStorage.getItem(
            STORAGE_KEYS[update.language]
          )
        );
      }

      /* Save requested languages */

      for (const update of pending) {
        localStorage.setItem(
          STORAGE_KEYS[update.language],
          update.value
        );

        written.push(update.language);
      }
    } catch {
      /* Attempt to restore previous values */

      try {
        for (const target of written.reverse()) {
          const previous =
            previousValues.get(target) ?? null;

          if (previous === null) {
            localStorage.removeItem(
              STORAGE_KEYS[target]
            );
          } else {
            localStorage.setItem(
              STORAGE_KEYS[target],
              previous
            );
          }
        }
      } catch {
        setDutchPlan(loadDutchPlan());

        setEnglishOverrides(
          readSavedPlan(STORAGE_KEYS.en)
        );

        return "rollbackFailed";
      }

      return "failed";
    }

    if (dutchUpdate) {
      setDutchPlan(updatedDutchPlan);
    }

    if (englishUpdate) {
      setEnglishOverrides(
        updatedEnglishOverrides
      );
    }

    return "saved";
  }

  /* Save a single language */

  function savePhase(
    updatedPhase: Phase,
    targetLanguage: PlanLanguage = language
  ): boolean {
    return (
      savePhaseTranslations({
        [targetLanguage]: updatedPhase,
      }) === "saved"
    );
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
    plans,
    language,
    savePhase,
    savePhaseTranslations,
    resetPlan,
  };
}
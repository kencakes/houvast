import { useState } from "react";

import {
  phases as defaultPhases,
} from "../data/phases";

import {
  isSignalGroups,
  flattenSignalGroups,
} from "../utils/signals";

import type {
  Phase,
  PhaseField,
} from "../types/phase";

const STORAGE_KEY = "houvast-phase-plan-v1";

const editableFields: PhaseField[] = [
  "signals",
  "helpingActions",
  "supportActions",
  "unhelpfulActions",
  "unhelpfulSupportActions",
];

function loadPlan(): Phase[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return defaultPhases;
    }

    const saved = JSON.parse(stored);

    if (!Array.isArray(saved)) {
      return defaultPhases;
    }

    return defaultPhases.map((phase) => {
      const match = saved.find(
        (item) => item?.id === phase.id
      );

      if (!match) {
        return phase;
      }

      const result = { ...phase };

      editableFields.forEach((field) => {
        if (
          Array.isArray(match[field]) &&
          match[field].every(
            (value: unknown) =>
              typeof value === "string"
          )
        ) {
          result[field] = match[field];
        }
      });

      if (isSignalGroups(match.signalGroups)) {
        result.signalGroups = match.signalGroups;

        result.signals = flattenSignalGroups(
          match.signalGroups
        );
      }

      return result;
    });
  } catch {
    return defaultPhases;
  }
}

export function usePhasePlan() {
  const [phases, setPhases] =
    useState<Phase[]>(loadPlan);

  function savePhase(
    updatedPhase: Phase
  ): boolean {
    const updatedPlan = phases.map((phase) =>
      phase.id === updatedPhase.id
        ? updatedPhase
        : phase
    );

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedPlan)
      );

      setPhases(updatedPlan);
      return true;
    } catch {
      return false;
    }
  }

  function resetPlan(): boolean {
    try {
      localStorage.removeItem(STORAGE_KEY);

      setPhases(defaultPhases);
      return true;
    } catch {
      return false;
    }
  }

  return {
    phases,
    savePhase,
    resetPlan,
  };
}
import { useState } from "react";

export interface PersonalSupportData {
  boundaries: string;
  triggers: string;
  needs: string;
  avoid: string;
}

const STORAGE_KEY = "houvast-personal-support-v1";

const initialData: PersonalSupportData = {
  boundaries: "",
  triggers: "",
  needs: "",
  avoid: "",
};

function loadPersonalSupport(): PersonalSupportData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return initialData;

    const parsed = JSON.parse(stored);

    return {
      boundaries:
        typeof parsed?.boundaries === "string"
          ? parsed.boundaries
          : "",
      triggers:
        typeof parsed?.triggers === "string"
          ? parsed.triggers
          : "",
      needs:
        typeof parsed?.needs === "string"
          ? parsed.needs
          : "",
      avoid:
        typeof parsed?.avoid === "string"
          ? parsed.avoid
          : "",
    };
  } catch {
    return initialData;
  }
}

export function usePersonalSupport() {
  const [support, setSupport] =
    useState<PersonalSupportData>(loadPersonalSupport);

  function saveSupport(
    updated: PersonalSupportData
  ): boolean {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updated)
      );

      setSupport(updated);
      return true;
    } catch {
      return false;
    }
  }

  return {
    support,
    saveSupport,
  };
}
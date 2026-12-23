import { useState } from "react";
import { useTranslation } from "react-i18next";

export interface PersonalSupportData {
  boundaries: string;
  triggers: string;
  needs: string;
  avoid: string;
}

const STORAGE_KEYS = {
  nl: "houvast-personal-support-v1",
  en: "houvast-personal-support-en-v1",
};

const initialData: PersonalSupportData = {
  boundaries: "",
  triggers: "",
  needs: "",
  avoid: "",
};

const fields: (keyof PersonalSupportData)[] = [
  "boundaries",
  "triggers",
  "needs",
  "avoid",
];

function readSupport(
  storageKey: string
): Partial<PersonalSupportData> {
  try {
    const stored = localStorage.getItem(storageKey);

    if (!stored) return {};

    const parsed = JSON.parse(stored);

    const result: Partial<PersonalSupportData> = {};

    fields.forEach((field) => {
      if (typeof parsed?.[field] === "string") {
        result[field] = parsed[field];
      }
    });

    return result;
  } catch {
    return {};
  }
}

function loadDutchSupport(): PersonalSupportData {
  return {
    ...initialData,
    ...readSupport(STORAGE_KEYS.nl),
  };
}

export function usePersonalSupport() {
  const { i18n } = useTranslation();

  const language: "nl" | "en" =
   i18n.resolvedLanguage === "en" ? "en" : "nl";

  const [dutchSupport, setDutchSupport] =
    useState<PersonalSupportData>(loadDutchSupport);

  const [englishOverrides, setEnglishOverrides] =
    useState<Partial<PersonalSupportData>>(
      () => readSupport(STORAGE_KEYS.en)
    );

  const englishSupport: PersonalSupportData = {
    ...dutchSupport,
    ...englishOverrides,
  };

  const support =
    language === "en"
      ? englishSupport
      : dutchSupport;

  function saveSupport(
    updated: PersonalSupportData
  ): boolean {
    try {
      if (language === "en") {
        const updatedEnglish = {
          ...englishOverrides,
        };

        fields.forEach((field) => {
          if (updated[field] !== support[field]) {
            updatedEnglish[field] = updated[field];
          }
        });

        localStorage.setItem(
          STORAGE_KEYS.en,
          JSON.stringify(updatedEnglish)
        );

        setEnglishOverrides(updatedEnglish);
      } else {
        localStorage.setItem(
          STORAGE_KEYS.nl,
          JSON.stringify(updated)
        );

        setDutchSupport(updated);
      }

      return true;
    } catch {
      return false;
    }
  }

  return {
    support,
    language,
    saveSupport,
  };
}
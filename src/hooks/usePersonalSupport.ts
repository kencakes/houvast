import { useState } from "react";
import { useTranslation } from "react-i18next";

export interface PersonalSupportData {
  boundaries: string;
  triggers: string;
  needs: string;
  avoid: string;
}

export type SupportLanguage = "nl" | "en";

export type SupportTranslations = Partial<
  Record<
    SupportLanguage,
    Partial<PersonalSupportData>
  >
>;

export type SaveSupportResult =
  | "saved"
  | "failed"
  | "rollbackFailed";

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

  const language: SupportLanguage =
    (i18n.resolvedLanguage ?? i18n.language)
      .startsWith("en")
      ? "en"
      : "nl";

  const [dutchSupport, setDutchSupport] =
    useState<PersonalSupportData>(
      loadDutchSupport
    );

  const [englishOverrides, setEnglishOverrides] =
    useState<Partial<PersonalSupportData>>(
      () => readSupport(STORAGE_KEYS.en)
    );

  const englishSupport: PersonalSupportData = {
    ...dutchSupport,
    ...englishOverrides,
  };

  const supports: Record<
    SupportLanguage,
    PersonalSupportData
  > = {
    nl: dutchSupport,
    en: englishSupport,
  };

  const support = supports[language];

  /* Save one or both language versions */

  function saveSupportTranslations(
    updates: SupportTranslations
  ): SaveSupportResult {
    const dutchUpdate = updates.nl;
    const englishUpdate = updates.en;

    const updatedDutch = {
      ...dutchSupport,
      ...dutchUpdate,
    };

    const updatedEnglish = {
      ...englishOverrides,
      ...englishUpdate,
    };

    const previousValues = new Map<
      SupportLanguage,
      string | null
    >();

    const written: SupportLanguage[] = [];

    try {
      const pending: {
        language: SupportLanguage;
        value: string;
      }[] = [];

      if (
        dutchUpdate &&
        Object.keys(dutchUpdate).length > 0
      ) {
        pending.push({
          language: "nl",
          value: JSON.stringify(updatedDutch),
        });
      }

      if (
        englishUpdate &&
        Object.keys(englishUpdate).length > 0
      ) {
        pending.push({
          language: "en",
          value: JSON.stringify(updatedEnglish),
        });
      }

      for (const update of pending) {
        previousValues.set(
          update.language,
          localStorage.getItem(
            STORAGE_KEYS[update.language]
          )
        );
      }

      for (const update of pending) {
        localStorage.setItem(
          STORAGE_KEYS[update.language],
          update.value
        );

        written.push(update.language);
      }
    } catch {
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
        setDutchSupport(loadDutchSupport());

        setEnglishOverrides(
          readSupport(STORAGE_KEYS.en)
        );

        return "rollbackFailed";
      }

      return "failed";
    }

    if (dutchUpdate) {
      setDutchSupport(updatedDutch);
    }

    if (englishUpdate) {
      setEnglishOverrides(updatedEnglish);
    }

    return "saved";
  }

  /* Save a single language */

  function saveSupport(
    updated: PersonalSupportData,
    targetLanguage: SupportLanguage = language
  ): boolean {
    const changes: Partial<PersonalSupportData> = {};

    fields.forEach((field) => {
      if (
        updated[field] !==
        supports[targetLanguage][field]
      ) {
        changes[field] = updated[field];
      }
    });

    return (
      saveSupportTranslations({
        [targetLanguage]: changes,
      }) === "saved"
    );
  }

  return {
    support,
    supports,
    language,
    saveSupport,
    saveSupportTranslations,
  };
}
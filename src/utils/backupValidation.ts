import {
  TOOLBOX_CATEGORIES,
} from "../types/toolbox";

import type {
  BackupStorageKey,
} from "../types/backup";

export function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isStringArray(
  value: unknown
): value is string[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) => typeof item === "string"
    )
  );
}

/* Check-ins */

function isCheckIn(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.createdAt === "string" &&
    !Number.isNaN(Date.parse(value.createdAt)) &&
    [null, "green", "orange", "red"].includes(
      value.phase as string | null
    ) &&
    typeof value.note === "string" &&
    isStringArray(value.signals) &&
    isStringArray(value.helpfulActions)
  );
}

/* Communication cards */

function isCommunicationCard(
  value: unknown
): boolean {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.message === "string" &&
    typeof value.tone === "string" &&
    [
      "urgent",
      "calm",
      "overwhelmed",
      "connection",
      "boundaries",
    ].includes(value.tone)
  );
}

/* Emergency contacts */

function isEmergencyContact(
  value: unknown
): boolean {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.role === "string" &&
    typeof value.phone === "string"
  );
}

/* Personal boundaries and needs */

function isPersonalSupport(
  value: unknown,
  allowPartial = false
): boolean {
  if (!isRecord(value)) {
    return false;
  }

  return [
    "boundaries",
    "triggers",
    "needs",
    "avoid",
  ].every((field) => {
    if (
      allowPartial &&
      !Object.prototype.hasOwnProperty.call(
        value,
        field
      )
    ) {
      return true;
    }

    return typeof value[field] === "string";
  });
}

/* Signal categories */

function isSignalGroups(
  value: unknown
): boolean {
  return (
    isRecord(value) &&
    [
      "physical",
      "emotions",
      "thoughts",
      "behavior",
      "other",
    ].every((key) =>
      isStringArray(value[key])
    )
  );
}

/* Signalling phases */

function isPhase(value: unknown): boolean {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    !["green", "orange", "red"].includes(value.id)
  ) {
    return false;
  }

  return (
    isStringArray(value.signals) &&
    isStringArray(value.helpingActions) &&
    isStringArray(value.supportActions) &&
    (
      value.unhelpfulActions === undefined ||
      isStringArray(value.unhelpfulActions)
    ) &&
    (
      value.unhelpfulSupportActions === undefined ||
      isStringArray(value.unhelpfulSupportActions)
    ) &&
    (
      value.signalGroups === undefined ||
      isSignalGroups(value.signalGroups)
    )
  );
}

/* Dutch and English plans */

function isPhasePlan(
  value: unknown,
  allowPartial = false
): boolean {
  if (
    !Array.isArray(value) ||
    value.length > 3 ||
    !value.every(isPhase)
  ) {
    return false;
  }

  const ids = value.map((phase) => phase.id);

  if (new Set(ids).size !== ids.length) {
    return false;
  }

  if (allowPartial) {
    return true;
  }

  return (
    value.length === 3 &&
    ["green", "orange", "red"].every(
      (id) => ids.includes(id)
    )
  );
}

/* Toolbox translations */

function isToolboxText(
  value: unknown
): boolean {
  return (
    isRecord(value) &&
    typeof value.title === "string" &&
    typeof value.description === "string"
  );
}

/* Toolbox cards */

function isToolboxItem(
  value: unknown
): boolean {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.title !== "string" ||
    typeof value.description !== "string" ||
    !TOOLBOX_CATEGORIES.some(
      (category) => category === value.category
    )
  ) {
    return false;
  }

  if (
    value.image !== undefined &&
    typeof value.image !== "string"
  ) {
    return false;
  }

  if (value.texts !== undefined) {
    if (!isRecord(value.texts)) {
      return false;
    }

    if (
      value.texts.nl !== undefined &&
      !isToolboxText(value.texts.nl)
    ) {
      return false;
    }

    if (
      value.texts.en !== undefined &&
      !isToolboxText(value.texts.en)
    ) {
      return false;
    }
  }

  return true;
}

/* Complete toolbox */

function isToolboxState(
  value: unknown
): boolean {
  return (
    isRecord(value) &&
    Array.isArray(value.customItems) &&
    value.customItems.every(isToolboxItem) &&
    isStringArray(value.favorites) &&
    (
      value.order === undefined ||
      isStringArray(value.order)
    )
  );
}

/* Validate stored data */

export function isValidStoredData(
  key: BackupStorageKey,
  stored: string
): boolean {
  if (key === "houvast-language") {
    return stored === "nl" || stored === "en";
  }

  try {
    const value: unknown = JSON.parse(stored);

    switch (key) {
      case "houvast-check-ins-v1":
        return (
          Array.isArray(value) &&
          value.every(isCheckIn)
        );

      case "houvast-communication-v1":
        return (
          Array.isArray(value) &&
          value.every(isCommunicationCard)
        );

      case "houvast-emergency-contacts-v1":
        return (
          Array.isArray(value) &&
          value.every(isEmergencyContact)
        );

      case "houvast-personal-support-v1":
        return isPersonalSupport(value);

      case "houvast-personal-support-en-v1":
        return isPersonalSupport(value, true);

      case "houvast-phase-plan-v1":
        return isPhasePlan(value);

      case "houvast-phase-plan-en-v1":
        return isPhasePlan(value, true);

      case "houvast-toolbox-v1":
        return isToolboxState(value);

      default:
        return false;
    }
  } catch {
    return false;
  }
}
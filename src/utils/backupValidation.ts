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

function isPersonalSupport(
  value: unknown
): boolean {
  return (
    isRecord(value) &&
    typeof value.boundaries === "string" &&
    typeof value.triggers === "string" &&
    typeof value.needs === "string" &&
    typeof value.avoid === "string"
  );
}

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

function isPhasePlan(value: unknown): boolean {
  if (
    !Array.isArray(value) ||
    value.length !== 3 ||
    !value.every(isPhase)
  ) {
    return false;
  }

  const ids = value.map((phase) => phase.id);

  return ["green", "orange", "red"].every(
    (id) => ids.includes(id)
  );
}

function isToolboxText(
  value: unknown
): boolean {
  return (
    isRecord(value) &&
    typeof value.title === "string" &&
    typeof value.description === "string"
  );
}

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
      case "houvast-personal-support-en-v1":
        return isPersonalSupport(value);

      case "houvast-phase-plan-v1":
      case "houvast-phase-plan-en-v1":
        return isPhasePlan(value);

      case "houvast-toolbox-v1":
        return isToolboxState(value);

      default:
        return false;
    }
  } catch {
    return false;
  }
}
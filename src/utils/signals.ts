import type {
  Phase,
  SignalCategory,
  SignalGroups,
} from "../types/phase";

export const signalCategories: {
  id: SignalCategory;
  title: string;
  description: string;
}[] = [
  {
    id: "physical",
    title: "Lichamelijk",
    description: "Wat merk ik in mijn lichaam?",
  },
  {
    id: "emotions",
    title: "Gevoelens",
    description: "Welke emoties ervaar ik?",
  },
  {
    id: "thoughts",
    title: "Gedachten",
    description: "Wat gaat er door mijn hoofd?",
  },
  {
    id: "behavior",
    title: "Gedrag",
    description: "Wat doe ik anders dan gewoonlijk?",
  },
  {
    id: "other",
    title: "Nog te verdelen",
    description: "Mijn eerder ingevulde signalen.",
  },
];

export function createEmptySignalGroups(): SignalGroups {
  return {
    physical: [],
    emotions: [],
    thoughts: [],
    behavior: [],
    other: [],
  };
}

export function isSignalGroups(
  value: unknown
): value is SignalGroups {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return false;
  }

  const groups = value as Record<string, unknown>;

  return signalCategories.every(({ id }) => {
    const items = groups[id];

    return (
      Array.isArray(items) &&
      items.every(
        (item: unknown) =>
          typeof item === "string"
      )
    );
  });
}

export function getSignalGroups(
  phase: Phase
): SignalGroups {
  if (isSignalGroups(phase.signalGroups)) {
    return {
      physical: [...phase.signalGroups.physical],
      emotions: [...phase.signalGroups.emotions],
      thoughts: [...phase.signalGroups.thoughts],
      behavior: [...phase.signalGroups.behavior],
      other: [...phase.signalGroups.other],
    };
  }

  return {
    ...createEmptySignalGroups(),
    other: [...phase.signals],
  };
}

export function flattenSignalGroups(
  groups: SignalGroups
): string[] {
  return signalCategories.flatMap(
    ({ id }) => groups[id]
  );
}
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type {
  ToolboxItem,
  ToolboxDraft,
  ToolboxLanguage,
} from "../types/toolbox";

const STORAGE_KEY = "houvast-toolbox-v1";

interface ToolboxState {
  customItems: ToolboxItem[];
  favorites: string[];
  order: string[];
}

const initialState: ToolboxState = {
  customItems: [],
  favorites: [],
  order: [],
};

function loadToolbox(): ToolboxState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return initialState;
    }

    const parsed = JSON.parse(stored);

    const customItems: ToolboxItem[] =
      Array.isArray(parsed?.customItems)
        ? parsed.customItems
        : [];

    const validIds = new Set(
      customItems.map((item) => item.id)
    );

    const favorites: string[] =
      Array.isArray(parsed?.favorites)
        ? parsed.favorites.filter(
            (id: string) => validIds.has(id)
          )
        : [];

    const order: string[] =
      Array.isArray(parsed?.order)
        ? parsed.order.filter(
            (id: string) => validIds.has(id)
          )
        : [];

    return {
      customItems,
      favorites,
      order,
    };
  } catch {
    return initialState;
  }
}

export function useToolbox() {
  const { i18n } = useTranslation();

  const language: ToolboxLanguage =
    (i18n.resolvedLanguage ?? i18n.language)
      .startsWith("en")
      ? "en"
      : "nl";

  const fallbackLanguage: ToolboxLanguage =
    language === "en" ? "nl" : "en";

  const [state, setState] =
    useState<ToolboxState>(loadToolbox);

  const items = state.customItems.map((item) => {
    const preferred = item.texts?.[language];
    const fallback = item.texts?.[fallbackLanguage];

    const text = preferred?.title.trim()
      ? preferred
      : fallback?.title.trim()
        ? fallback
        : item;

    return {
      ...item,
      title: text.title,
      description: text.description,
    };
  });

  const orderedIds = [
    ...new Set([
      ...state.order,
      ...items.map((item) => item.id),
    ]),
  ];

  const orderedItems = [...items].sort(
    (a, b) =>
      orderedIds.indexOf(a.id) -
      orderedIds.indexOf(b.id)
  );

  function saveState(
    nextState: ToolboxState
  ): boolean {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(nextState)
      );

      setState(nextState);

      return true;
    } catch {
      return false;
    }
  }

  function toggleFavorite(id: string): boolean {
    if (!state.customItems.some((item) => item.id === id)) {
      return false;
    }

    const favorites = state.favorites.includes(id)
      ? state.favorites.filter(
          (favorite) => favorite !== id
        )
      : [...state.favorites, id];

    return saveState({
      ...state,
      favorites,
    });
  }

  function getEditableItem(
    id: string
  ): ToolboxDraft | null {
    const item = state.customItems.find(
      (item) => item.id === id
    );

    if (!item) {
      return null;
    }

    const legacyText = {
      title: item.title,
      description: item.description,
    };

    return {
      id: item.id,
      category: item.category,
      image: item.image,

      texts: {
        nl: item.texts
          ? {
              title: item.texts.nl?.title ?? "",
              description:
                item.texts.nl?.description ?? "",
            }
          : { ...legacyText },

        en: item.texts
          ? {
              title: item.texts.en?.title ?? "",
              description:
                item.texts.en?.description ?? "",
            }
          : { ...legacyText },
      },
    };
  }

  function saveItem(draft: ToolboxDraft): boolean {
    const texts = {
      nl: {
        title: draft.texts.nl.title.trim(),
        description:
          draft.texts.nl.description.trim(),
      },

      en: {
        title: draft.texts.en.title.trim(),
        description:
          draft.texts.en.description.trim(),
      },
    };

    if (!texts.nl.title && !texts.en.title) {
      return false;
    }

    if (
      (!texts.nl.title && texts.nl.description) ||
      (!texts.en.title && texts.en.description)
    ) {
      return false;
    }

    const primaryText = texts.nl.title
      ? texts.nl
      : texts.en;

    const item: ToolboxItem = {
      id: draft.id,
      title: primaryText.title,
      description: primaryText.description,
      category: draft.category,
      image: draft.image,
      texts,
    };

    const exists = state.customItems.some(
      (existing) => existing.id === item.id
    );

    const customItems = exists
      ? state.customItems.map((existing) =>
          existing.id === item.id
            ? item
            : existing
        )
      : [...state.customItems, item];

    const order = exists
      ? orderedIds
      : [...orderedIds, item.id];

    return saveState({
      ...state,
      customItems,
      order,
    });
  }

  function removeItem(id: string): boolean {
    return saveState({
      customItems: state.customItems.filter(
        (item) => item.id !== id
      ),

      favorites: state.favorites.filter(
        (favorite) => favorite !== id
      ),

      order: state.order.filter(
        (itemId) => itemId !== id
      ),
    });
  }

  function moveItem(
    id: string,
    direction: -1 | 1
  ): boolean {
    const order = orderedItems.map(
      (item) => item.id
    );

    const currentIndex = order.indexOf(id);
    const newIndex = currentIndex + direction;

    if (
      currentIndex === -1 ||
      newIndex < 0 ||
      newIndex >= order.length
    ) {
      return false;
    }

    [order[currentIndex], order[newIndex]] = [
      order[newIndex],
      order[currentIndex],
    ];

    return saveState({
      ...state,
      order,
    });
  }

  return {
    items: orderedItems,
    favorites: state.favorites,
    toggleFavorite,
    getEditableItem,
    saveItem,
    removeItem,
    moveItem,
  };
}
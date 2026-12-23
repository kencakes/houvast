
import { useState } from "react";
import { defaultToolboxItems } from "../data/toolbox";
import type { ToolboxItem } from "../types/toolbox";
import { useTranslation } from "react-i18next";

const STORAGE_KEY = "houvast-toolbox-v1";

interface ToolboxState {
  customItems: ToolboxItem[];
  favorites: string[];
}

const initialState: ToolboxState = {
  customItems: [],
  favorites: [],
};

function loadToolbox(): ToolboxState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return initialState;
    }

    const parsed = JSON.parse(stored);

    return {
      customItems: Array.isArray(parsed.customItems)
        ? parsed.customItems
        : [],
      favorites: Array.isArray(parsed.favorites)
        ? parsed.favorites
        : [],
    };
  } catch {
    return initialState;
  }
}

export function useToolbox() {
  const { t } = useTranslation();

  const [state, setState] =
    useState<ToolboxState>(loadToolbox);

  const items = [
    ...defaultToolboxItems.map((item) => ({
      ...item,

      title: t(`toolbox.items.${item.id}.title`, {
        defaultValue: item.title,
      }),

      description: t(
        `toolbox.items.${item.id}.description`,
        {
          defaultValue: item.description,
        }
      ),
    })),

    ...state.customItems,
  ];

  function saveState(nextState: ToolboxState): boolean {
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
    const favorites = state.favorites.includes(id)
      ? state.favorites.filter((item) => item !== id)
      : [...state.favorites, id];

    return saveState({
      ...state,
      favorites,
    });
  }

  function addItem(item: ToolboxItem): boolean {
    return saveState({
      ...state,
      customItems: [
        ...state.customItems,
        { ...item, custom: true },
      ],
    });
  }

  function removeItem(id: string): boolean {
    return saveState({
      customItems: state.customItems.filter(
        (item) => item.id !== id
      ),
      favorites: state.favorites.filter(
        (item) => item !== id
      ),
    });
  }

  return {
    items,
    favorites: state.favorites,
    toggleFavorite,
    addItem,
    removeItem,
  };
}


import { useState } from "react";
import { defaultCommunicationCards } from "../data/communication";
import type { CommunicationCard } from "../types/communication";
import { useTranslation } from "react-i18next";

const STORAGE_KEY = "houvast-communication-v1";

function loadCustomCards(): CommunicationCard[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return [];

    const parsed = JSON.parse(stored);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (card) =>
        card &&
        typeof card.id === "string" &&
        typeof card.title === "string" &&
        typeof card.message === "string" &&
        [
          "urgent",
          "calm",
          "overwhelmed",
          "connection",
          "boundaries",
        ].includes(card.tone)
    );
  } catch {
    return [];
  }
}

export function useCommunicationCards() {
  const { t } = useTranslation();

  const [customCards, setCustomCards] =
    useState<CommunicationCard[]>(loadCustomCards);

  const cards = [
    ...defaultCommunicationCards.map((card) => ({
      ...card,

      title: t(
        `communication.cards.${card.id}.title`,
        {
          defaultValue: card.title,
        }
      ),

      message: t(
        `communication.cards.${card.id}.message`,
        {
          defaultValue: card.message,
        }
      ),
    })),

    ...customCards,
  ];

  function persist(nextCards: CommunicationCard[]): boolean {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(nextCards)
      );

      setCustomCards(nextCards);
      return true;
    } catch {
      return false;
    }
  }

  function saveCard(card: CommunicationCard): boolean {
    const exists = customCards.some(
      (item) => item.id === card.id
    );

    const updatedCard = {
      ...card,
      custom: true,
    };

    const nextCards = exists
      ? customCards.map((item) =>
          item.id === card.id ? updatedCard : item
        )
      : [...customCards, updatedCard];

    return persist(nextCards);
  }

  function deleteCard(id: string): boolean {
    return persist(
      customCards.filter((card) => card.id !== id)
    );
  }

  return {
    cards,
    saveCard,
    deleteCard,
  };
}

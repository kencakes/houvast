import { useState } from "react";

import type {
  EmergencyContact,
} from "../types/emergencyContact";

const STORAGE_KEY = "houvast-emergency-contacts-v1";

function loadContacts(): EmergencyContact[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return [];

    const parsed = JSON.parse(stored);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (contact) =>
        contact &&
        typeof contact.id === "string" &&
        typeof contact.name === "string" &&
        typeof contact.role === "string" &&
        typeof contact.phone === "string"
    );
  } catch {
    return [];
  }
}

export function useEmergencyContacts() {
  const [contacts, setContacts] =
    useState<EmergencyContact[]>(loadContacts);

  function persist(
    nextContacts: EmergencyContact[]
  ): boolean {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(nextContacts)
      );

      setContacts(nextContacts);

      return true;
    } catch {
      return false;
    }
  }

  function saveContact(
    contact: EmergencyContact
  ): boolean {
    const exists = contacts.some(
      (item) => item.id === contact.id
    );

    const nextContacts = exists
      ? contacts.map((item) =>
          item.id === contact.id ? contact : item
        )
      : [...contacts, contact];

    return persist(nextContacts);
  }

  function deleteContact(id: string): boolean {
    return persist(
      contacts.filter((contact) => contact.id !== id)
    );
  }

  return {
    contacts,
    saveContact,
    deleteContact,
  };
}
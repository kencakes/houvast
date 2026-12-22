import { useState } from "react";
import type { FormEvent } from "react";

import {
  HeartHandshake,
  Phone,
  Plus,
  Pencil,
  Trash2,
  Users,
} from "lucide-react";

import {
  useEmergencyContacts,
} from "../../../hooks/useEmergencyContacts";

import type {
  EmergencyContact,
} from "../../../types/emergencyContact";

import styles from "./EmergencyContacts.module.css";

export default function EmergencyContacts() {
  const {
    contacts,
    saveContact,
    deleteContact,
  } = useEmergencyContacts();

  const [draft, setDraft] =
    useState<EmergencyContact | null>(null);

  const [feedback, setFeedback] = useState("");

  function createContact() {
    setFeedback("");

    setDraft({
      id: crypto.randomUUID(),
      name: "",
      role: "",
      phone: "",
    });
  }

  function handleSave(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!draft) return;

    const name = draft.name.trim();
    const role = draft.role.trim();

    const phone = draft.phone
      .trim()
      .replace(/[\s().-]/g, "");

    if (!name || !/^\+?\d{3,15}$/.test(phone)) {
      setFeedback("Vul een geldig telefoonnummer en naam in.");
      return;
    }

    if (saveContact({ ...draft, name, role, phone })) {
      setDraft(null);
      setFeedback("Je contactpersoon is opgeslagen.");
    } else {
      setFeedback("Opslaan is niet gelukt.");
    }
  }

  function handleDelete(id: string) {
    if (
      !window.confirm(
        "Wil je deze contactpersoon verwijderen?"
      )
    ) {
      return;
    }

    if (deleteContact(id)) {
      setFeedback("Contactpersoon verwijderd.");
    } else {
      setFeedback("Verwijderen is niet gelukt.");
    }
  }

  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <div>
          <h2>Mijn noodcontacten</h2>

          <p>
            Mensen bij wie ik terechtkan wanneer
            ik ondersteuning nodig heb.
          </p>
        </div>

        <div className={styles.headerIcon}>
          <Users size={24} />
        </div>
      </header>

      {contacts.length === 0 && !draft && (
        <div className={styles.empty}>
          <HeartHandshake size={30} />

          <h3>Wie kan mij helpen?</h3>

          <p>
            Voeg bijvoorbeeld de verpleging,
            je huisarts of een vertrouwenspersoon toe.
          </p>
        </div>
      )}

      <div className={styles.contacts}>
        {contacts.map((contact) => (
          <article
            key={contact.id}
            className={styles.contact}
          >
            <div className={styles.contactIcon}>
              <HeartHandshake size={23} />
            </div>

            <div className={styles.contactInfo}>
              <h3>{contact.name}</h3>

              {contact.role && (
                <p>{contact.role}</p>
              )}

              <span>{contact.phone}</span>
            </div>

            <a
              className={styles.callButton}
              href={`tel:${contact.phone}`}
              aria-label={`Bel ${contact.name}`}
            >
              <Phone size={18} />
              Bel
            </a>

            <div className={styles.contactActions}>
              <button
                type="button"
                onClick={() => setDraft({ ...contact })}
                aria-label={`Bewerk ${contact.name}`}
              >
                <Pencil size={17} />
              </button>

              <button
                type="button"
                onClick={() => handleDelete(contact.id)}
                aria-label={`Verwijder ${contact.name}`}
              >
                <Trash2 size={17} />
              </button>
            </div>
          </article>
        ))}
      </div>

      {draft && (
        <form
          className={styles.form}
          onSubmit={handleSave}
        >
          <h3>Mijn contactpersoon</h3>

          <label>
            Naam

            <input
              value={draft.name}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  name: event.target.value,
                })
              }
              placeholder="Naam"
              maxLength={100}
              required
            />
          </label>

          <label>
            Wie is deze persoon?

            <input
              value={draft.role}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  role: event.target.value,
                })
              }
              placeholder="Bijvoorbeeld: vertrouwenspersoon"
              maxLength={100}
            />
          </label>

          <label>
            Telefoonnummer

            <input
              type="tel"
              value={draft.phone}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  phone: event.target.value,
                })
              }
              placeholder="+32 ..."
              maxLength={30}
              required
            />
          </label>

          <div className={styles.formActions}>
            <button
              type="submit"
              className={styles.saveButton}
            >
              Opslaan
            </button>

            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => setDraft(null)}
            >
              Annuleren
            </button>
          </div>
        </form>
      )}

      {!draft && (
        <button
          className={styles.addButton}
          onClick={createContact}
        >
          <Plus size={19} />
          Nieuw contact
        </button>
      )}

      {feedback && (
        <p className={styles.feedback} role="status">
          {feedback}
        </p>
      )}

      <p className={styles.privacy}>
        Je contacten worden enkel in deze browser
        bewaard. Er wordt niemand automatisch gebeld
        of verwittigd.
      </p>
    </section>
  );
}
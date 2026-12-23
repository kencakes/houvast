import { useState } from "react";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";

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
  const { t } = useTranslation();

  const {
    contacts,
    saveContact,
    deleteContact,
  } = useEmergencyContacts();

  const [draft, setDraft] =
    useState<EmergencyContact | null>(null);

  const [feedback, setFeedback] = useState("");

  /* Create contact */

  function createContact() {
    setFeedback("");

    setDraft({
      id: crypto.randomUUID(),
      name: "",
      role: "",
      phone: "",
    });
  }

  /* Save contact */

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
      setFeedback(
        "emergencyContacts.feedback.invalid"
      );

      return;
    }

    if (
      saveContact({
        ...draft,
        name,
        role,
        phone,
      })
    ) {
      setDraft(null);

      setFeedback(
        "emergencyContacts.feedback.saved"
      );
    } else {
      setFeedback(
        "emergencyContacts.feedback.saveFailed"
      );
    }
  }

  /* Delete contact */

  function handleDelete(id: string) {
    if (
      !window.confirm(
        t("emergencyContacts.confirm.delete")
      )
    ) {
      return;
    }

    if (deleteContact(id)) {
      setFeedback(
        "emergencyContacts.feedback.deleted"
      );
    } else {
      setFeedback(
        "emergencyContacts.feedback.deleteFailed"
      );
    }
  }

  return (
    <section className={styles.card}>
      {/* Header */}

      <header className={styles.header}>
        <div>
          <h2>
            {t("emergencyContacts.title")}
          </h2>

          <p>
            {t("emergencyContacts.description")}
          </p>
        </div>

        <div className={styles.headerIcon}>
          <Users size={24} />
        </div>
      </header>

      {/* Empty state */}

      {contacts.length === 0 && !draft && (
        <div className={styles.empty}>
          <HeartHandshake size={30} />

          <h3>
            {t("emergencyContacts.empty.title")}
          </h3>

          <p>
            {t("emergencyContacts.empty.description")}
          </p>
        </div>
      )}

      {/* Contact list */}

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

            {/* Call button */}

            <a
              className={styles.callButton}
              href={`tel:${contact.phone}`}
              aria-label={t(
                "emergencyContacts.actions.callLabel",
                {
                  name: contact.name,
                }
              )}
            >
              <Phone size={18} />

              {t("emergencyContacts.actions.call")}
            </a>

            {/* Contact controls */}

            <div className={styles.contactActions}>
              <button
                type="button"
                onClick={() => {
                  setDraft({ ...contact });
                  setFeedback("");
                }}
                aria-label={t(
                  "emergencyContacts.actions.editLabel",
                  {
                    name: contact.name,
                  }
                )}
              >
                <Pencil size={17} />
              </button>

              <button
                type="button"
                onClick={() =>
                  handleDelete(contact.id)
                }
                aria-label={t(
                  "emergencyContacts.actions.deleteLabel",
                  {
                    name: contact.name,
                  }
                )}
              >
                <Trash2 size={17} />
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Contact editor */}

      {draft && (
        <form
          className={styles.form}
          onSubmit={handleSave}
        >
          <h3>
            {t("emergencyContacts.form.title")}
          </h3>

          {/* Name */}

          <label>
            {t("emergencyContacts.form.name")}

            <input
              value={draft.name}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  name: event.target.value,
                })
              }
              placeholder={t(
                "emergencyContacts.form.namePlaceholder"
              )}
              maxLength={100}
              required
            />
          </label>

          {/* Contact role */}

          <label>
            {t("emergencyContacts.form.role")}

            <input
              value={draft.role}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  role: event.target.value,
                })
              }
              placeholder={t(
                "emergencyContacts.form.rolePlaceholder"
              )}
              maxLength={100}
            />
          </label>

          {/* Phone number */}

          <label>
            {t("emergencyContacts.form.phone")}

            <input
              type="tel"
              value={draft.phone}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  phone: event.target.value,
                })
              }
              placeholder={t(
                "emergencyContacts.form.phonePlaceholder"
              )}
              maxLength={30}
              required
            />
          </label>

          {/* Form controls */}

          <div className={styles.formActions}>
            <button
              type="submit"
              className={styles.saveButton}
            >
              {t("emergencyContacts.form.save")}
            </button>

            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => setDraft(null)}
            >
              {t("emergencyContacts.form.cancel")}
            </button>
          </div>
        </form>
      )}

      {/* Add contact */}

      {!draft && (
        <button
          className={styles.addButton}
          onClick={createContact}
        >
          <Plus size={19} />

          {t("emergencyContacts.actions.add")}
        </button>
      )}

      {/* Feedback */}

      {feedback && (
        <p
          className={styles.feedback}
          role="status"
        >
          {t(feedback)}
        </p>
      )}

      {/* Privacy */}

      <p className={styles.privacy}>
        {t("emergencyContacts.privacy")}
      </p>
    </section>
  );
}
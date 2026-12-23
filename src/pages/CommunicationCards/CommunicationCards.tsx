import { useState } from "react";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";

import {
  HeartHandshake,
  MessageSquareText,
  Cloud,
  Users,
  Shield,
  Plus,
  Pencil,
  Trash2,
} from "lucide-react";

import { tones } from "../../data/communication";

import {
  useCommunicationCards,
} from "../../hooks/useCommunicationCards";

import {
  MessageDialog,
} from "../../components/communication/MessageDisplay/MessageDisplay";

import type {
  CommunicationCard,
  CommunicationTone,
} from "../../types/communication";

import styles from "./CommunicationCards.module.css";

const toneIcons = {
  urgent: HeartHandshake,
  calm: MessageSquareText,
  overwhelmed: Cloud,
  connection: Users,
  boundaries: Shield,
};

export default function CommunicationCards() {
  const { t } = useTranslation();

  const { cards, saveCard, deleteCard } =
    useCommunicationCards();

  const [activeCard, setActiveCard] =
    useState<CommunicationCard | null>(null);

  const [draft, setDraft] =
    useState<CommunicationCard | null>(null);

  const [feedback, setFeedback] = useState("");

  /* Create card */

  function createCard() {
    setFeedback("");

    setDraft({
      id: crypto.randomUUID(),
      title: "",
      message: "",
      tone: "calm",
      custom: true,
    });
  }

  /* Save card */

  function handleSave(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!draft) return;

    const title = draft.title.trim();
    const message = draft.message.trim();

    if (!title || !message) return;

    if (saveCard({ ...draft, title, message })) {
      setDraft(null);
      setFeedback("communication.feedback.saved");
    } else {
      setFeedback("communication.feedback.saveFailed");
    }
  }

  /* Delete card */

  function handleDelete(id: string) {
    if (
      !window.confirm(t("communication.confirm.delete"))
    ) {
      return;
    }

    if (deleteCard(id)) {
      setFeedback("communication.feedback.deleted");
    } else {
      setFeedback("communication.feedback.deleteFailed");
    }
  }

  return (
    <div className={styles.page}>
      {/* Heading */}

      <header className={styles.header}>
        <div>
          <h1>
            {t("communication.title")}
            <span>.</span>
          </h1>

          <p>
            {t("communication.description")}
          </p>
        </div>

        <button
          className={styles.primaryButton}
          onClick={createCard}
          disabled={draft !== null}
        >
          <Plus size={19} />

          {t("communication.newCard")}
        </button>
      </header>

      {/* Personal card editor */}

      {draft && (
        <form
          className={styles.form}
          onSubmit={handleSave}
        >
          <h2>
            {t("communication.form.heading")}
          </h2>

          {/* Title */}

          <label>
            {t("communication.form.title")}

            <input
              value={draft.title}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  title: event.target.value,
                })
              }
              placeholder={t(
                "communication.form.titlePlaceholder"
              )}
              maxLength={100}
              required
            />
          </label>

          {/* Message */}

          <label>
            {t("communication.form.message")}

            <textarea
              value={draft.message}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  message: event.target.value,
                })
              }
              rows={5}
              maxLength={600}
              placeholder={t(
                "communication.form.messagePlaceholder"
              )}
              required
            />
          </label>

          {/* Category */}

          <label>
            {t("communication.form.category")}

            <select
              value={draft.tone}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  tone: event.target.value as CommunicationTone,
                })
              }
            >
              {Object.keys(tones).map((id) => (
                <option key={id} value={id}>
                  {t(`communication.tones.${id}`)}
                </option>
              ))}
            </select>
          </label>

          {/* Form controls */}

          <div className={styles.actions}>
            <button
              type="submit"
              className={styles.primaryButton}
            >
              {t("communication.form.save")}
            </button>

            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => setDraft(null)}
            >
              {t("communication.form.cancel")}
            </button>
          </div>
        </form>
      )}

      {/* Card collection */}

      <section className={styles.grid}>
        {cards.map((card) => {
          const Icon = toneIcons[card.tone];

          return (
            <article
              key={card.id}
              className={styles.card}
              data-tone={card.tone}
            >
              <div className={styles.cardIcon}>
                <Icon size={26} strokeWidth={1.6} />
              </div>

              <span className={styles.category}>
                {t(`communication.tones.${card.tone}`)}
              </span>

              <h3>{card.title}</h3>
              <p>{card.message}</p>

              <button
                className={styles.showButton}
                onClick={() => setActiveCard(card)}
              >
                {t("communication.actions.show")}
              </button>

              {/* Custom card actions */}

              {card.custom && (
                <div className={styles.cardActions}>
                  <button
                    onClick={() => {
                      setFeedback("");
                      setDraft({ ...card });

                      window.scrollTo({
                        top: 0,
                        behavior: "smooth",
                      });
                    }}
                    disabled={draft !== null}
                    aria-label={t(
                      "communication.actions.editLabel",
                      {
                        title: card.title,
                      }
                    )}
                  >
                    <Pencil size={16} />

                    {t("communication.actions.edit")}
                  </button>

                  <button
                    onClick={() =>
                      handleDelete(card.id)
                    }
                    disabled={draft !== null}
                    aria-label={t(
                      "communication.actions.deleteLabel",
                      {
                        title: card.title,
                      }
                    )}
                  >
                    <Trash2 size={16} />

                    {t("communication.actions.delete")}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {/* Feedback */}

      {feedback && (
        <p
          className={styles.feedback}
          role="status"
        >
          {t(feedback)}
        </p>
      )}

      {/* Full-screen communication card */}

      {activeCard && (
        <MessageDialog
          key={activeCard.id}
          card={activeCard}
          onClose={() => setActiveCard(null)}
        />
      )}
    </div>
  );
}
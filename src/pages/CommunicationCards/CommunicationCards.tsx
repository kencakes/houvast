
import { useState } from "react";
import type { FormEvent } from "react";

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
import { useCommunicationCards } from "../../hooks/useCommunicationCards";

import { MessageDialog } from "../../components/communication/MessageDisplay/MessageDisplay";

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
  const { cards, saveCard, deleteCard } =
    useCommunicationCards();

  const [activeCard, setActiveCard] =
    useState<CommunicationCard | null>(null);

  const [draft, setDraft] =
    useState<CommunicationCard | null>(null);

  const [feedback, setFeedback] = useState("");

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

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!draft) return;

    const title = draft.title.trim();
    const message = draft.message.trim();

    if (!title || !message) return;

    if (saveCard({ ...draft, title, message })) {
      setDraft(null);
      setFeedback("Je kaartje is opgeslagen.");
    } else {
      setFeedback("Het opslaan is niet gelukt.");
    }
  }

  function handleDelete(id: string) {
    if (!window.confirm("Wil je dit kaartje verwijderen?")) {
      return;
    }

    if (deleteCard(id)) {
      setFeedback("Je kaartje is verwijderd.");
    } else {
      setFeedback("Het verwijderen is niet gelukt.");
    }
  }

  return (
    <div className={styles.page}>
      {/* Heading */}

      <header className={styles.header}>
        <div>
          <h1>Als praten moeilijk is<span>.</span></h1>

          <p>
            Soms is het makkelijker om te laten zien
            wat ik nodig heb.
          </p>
        </div>

        <button
          className={styles.primaryButton}
          onClick={createCard}
          disabled={draft !== null}
        >
          <Plus size={19} />
          Nieuw kaartje
        </button>
      </header>

      {/* Personal card editor */}

      {draft && (
        <form
          className={styles.form}
          onSubmit={handleSave}
        >
          <h2>Mijn communicatiekaartje</h2>

          <label>
            Titel
            <input
              value={draft.title}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  title: event.target.value,
                })
              }
              placeholder="Wat wil ik duidelijk maken?"
              maxLength={100}
              required
            />
          </label>

          <label>
            Mijn boodschap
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
              placeholder="Schrijf hier wat je wil zeggen..."
              required
            />
          </label>

          <label>
            Categorie
            <select
              value={draft.tone}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  tone: event.target.value as CommunicationTone,
                })
              }
            >
              {Object.entries(tones).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <div className={styles.actions}>
            <button
              type="submit"
              className={styles.primaryButton}
            >
              Kaartje opslaan
            </button>

            <button
              type="button"
              className={styles.secondaryButton}
              onClick={() => setDraft(null)}
            >
              Annuleren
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
                {tones[card.tone]}
              </span>

              <h3>{card.title}</h3>
              <p>{card.message}</p>

              <button
                className={styles.showButton}
                onClick={() => setActiveCard(card)}
              >
                Toon kaartje
              </button>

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
                    aria-label={`Bewerk ${card.title}`}
                  >
                    <Pencil size={16} />
                    Bewerken
                  </button>

                  <button
                    onClick={() => handleDelete(card.id)}
                    disabled={draft !== null}
                    aria-label={`Verwijder ${card.title}`}
                  >
                    <Trash2 size={16} />
                    Verwijderen
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </section>

      {feedback && (
        <p className={styles.feedback} role="status">
          {feedback}
        </p>
      )}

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

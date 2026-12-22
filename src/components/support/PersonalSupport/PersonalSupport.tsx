import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Shield,
  Pencil,
  Save,
  Maximize,
  X,
} from "lucide-react";

import {
  usePersonalSupport,
} from "../../../hooks/usePersonalSupport";

import type {
  PersonalSupportData,
} from "../../../hooks/usePersonalSupport";

import {
  MessageDialog,
} from "../../communication/MessageDisplay/MessageDisplay";

import styles from "./PersonalSupport.module.css";

interface PersonalSupportProps {
  quickMode?: boolean;
}

const fields: {
  key: keyof PersonalSupportData;
  title: string;
  placeholder: string;
}[] = [
  {
    key: "boundaries",
    title: "Mijn grenzen",
    placeholder: "Wat moeten anderen respecteren?",
  },
  {
    key: "triggers",
    title: "Wat spanning kan veroorzaken",
    placeholder: "Welke situaties kunnen mij ontregelen?",
  },
  {
    key: "needs",
    title: "Wat ik nodig heb",
    placeholder: "Wat helpt wanneer praten moeilijk wordt?",
  },
  {
    key: "avoid",
    title: "Wat anderen beter niet doen",
    placeholder: "Welke reacties maken het moeilijker?",
  },
];

export default function PersonalSupport({
  quickMode = false,
}: PersonalSupportProps) {
  const { support, saveSupport } =
    usePersonalSupport();

  const [draft, setDraft] =
    useState<PersonalSupportData | null>(null);

  const [showCard, setShowCard] = useState(false);

  const [feedback, setFeedback] = useState("");

  const hasContent = fields.some(
    ({ key }) => support[key].trim().length > 0
  );

  const message = fields
    .filter(({ key }) => support[key].trim())
    .map(
      ({ key, title }) =>
        `${title}:\n${support[key]}`
    )
    .join("\n\n");

  function handleSave() {
    if (!draft) return;

    if (saveSupport(draft)) {
      setDraft(null);
      setFeedback("Je gegevens zijn opgeslagen.");
    } else {
      setFeedback("Opslaan is niet gelukt.");
    }
  }

  return (
    <section className={styles.card}>
      <header className={styles.header}>
        <div className={styles.icon}>
          <Shield size={24} />
        </div>

        <div>
          <h2>Mijn grenzen en behoeften.</h2>

          <p>
            Wat anderen over mij mogen weten.
          </p>
        </div>
      </header>

      {!quickMode && (
        <div className={styles.fields}>
          {fields.map((field) => (
            <article
              key={field.key}
              className={styles.field}
            >
              <h3>{field.title}</h3>

              {draft ? (
                <textarea
                  aria-label={field.title}
                  value={draft[field.key]}
                  placeholder={field.placeholder}
                  rows={4}
                  onChange={(event) =>
                    setDraft({
                      ...draft,
                      [field.key]: event.target.value,
                    })
                  }
                />
              ) : (
                <p className={styles.text}>
                  {support[field.key].trim() ||
                    "Nog niet ingevuld."}
                </p>
              )}
            </article>
          ))}
        </div>
      )}

      {draft ? (
        <div className={styles.actions}>
          <button
            className={styles.primaryButton}
            onClick={handleSave}
          >
            <Save size={18} />
            Opslaan
          </button>

          <button
            className={styles.secondaryButton}
            onClick={() => setDraft(null)}
          >
            <X size={18} />
            Annuleren
          </button>
        </div>
      ) : (
        <div className={styles.actions}>
          {!quickMode && (
            <button
              className={styles.secondaryButton}
              onClick={() => {
                setDraft({ ...support });
                setFeedback("");
              }}
            >
              <Pencil size={18} />
              Bewerken
            </button>
          )}

          {hasContent && (
            <button
              className={styles.primaryButton}
              onClick={() => setShowCard(true)}
            >
              <Maximize size={18} />
              Toon mijn behoeften
            </button>
          )}

          {quickMode && !hasContent && (
            <Link
              to="/plan"
              className={styles.secondaryButton}
            >
              Mijn behoeften invullen
            </Link>
          )}
        </div>
      )}

      {feedback && (
        <p role="status" className={styles.feedback}>
          {feedback}
        </p>
      )}

      {showCard && (
        <MessageDialog
          card={{
            id: "personal-support",
            title: "Wat ik nodig heb",
            message,
            tone: "boundaries",
          }}
          onClose={() => setShowCard(false)}
        />
      )}
    </section>
  );
}
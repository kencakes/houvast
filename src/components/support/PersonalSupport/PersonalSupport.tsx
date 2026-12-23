import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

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
}[] = [
  { key: "boundaries" },
  { key: "triggers" },
  { key: "needs" },
  { key: "avoid" },
];

export default function PersonalSupport({
  quickMode = false,
}: PersonalSupportProps) {
  const { t } = useTranslation();

  const { support, saveSupport } =
    usePersonalSupport();

  const [draft, setDraft] =
    useState<PersonalSupportData | null>(null);

  const [showCard, setShowCard] = useState(false);

  const [feedback, setFeedback] = useState("");

  const hasContent = fields.some(
    ({ key }) => support[key].trim().length > 0
  );

  /* Create communication card message */

  const message = fields
    .filter(({ key }) => support[key].trim())
    .map(({ key }) => {
      const title = t(
        `personalSupport.fields.${key}.title`
      );

      return `${title}:\n${support[key]}`;
    })
    .join("\n\n");

  /* Save personal support information */

  function handleSave() {
    if (!draft) return;

    if (saveSupport(draft)) {
      setDraft(null);
      setFeedback("personalSupport.feedback.saved");
    } else {
      setFeedback("personalSupport.feedback.saveFailed");
    }
  }

  return (
    <section className={styles.card}>
      {/* Header */}

      <header className={styles.header}>
        <div className={styles.icon}>
          <Shield size={24} />
        </div>

        <div>
          <h2>
            {t("personalSupport.title")}.
          </h2>

          <p>
            {t("personalSupport.description")}
          </p>
        </div>
      </header>

      {/* Personal support fields */}

      {!quickMode && (
        <div className={styles.fields}>
          {fields.map((field) => {
            const title = t(
              `personalSupport.fields.${field.key}.title`
            );

            const placeholder = t(
              `personalSupport.fields.${field.key}.placeholder`
            );

            return (
              <article
                key={field.key}
                className={styles.field}
              >
                <h3>{title}</h3>

                {draft ? (
                  <textarea
                    aria-label={title}
                    value={draft[field.key]}
                    placeholder={placeholder}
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
                      t("personalSupport.empty")}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Editing actions */}

      {draft ? (
        <div className={styles.actions}>
          <button
            className={styles.primaryButton}
            onClick={handleSave}
          >
            <Save size={18} />

            {t("personalSupport.actions.save")}
          </button>

          <button
            className={styles.secondaryButton}
            onClick={() => setDraft(null)}
          >
            <X size={18} />

            {t("personalSupport.actions.cancel")}
          </button>
        </div>
      ) : (
        <div className={styles.actions}>
          {/* Edit button */}

          {!quickMode && (
            <button
              className={styles.secondaryButton}
              onClick={() => {
                setDraft({ ...support });
                setFeedback("");
              }}
            >
              <Pencil size={18} />

              {t("personalSupport.actions.edit")}
            </button>
          )}

          {/* Show communication card */}

          {hasContent && (
            <button
              className={styles.primaryButton}
              onClick={() => setShowCard(true)}
            >
              <Maximize size={18} />

              {t("personalSupport.actions.show")}
            </button>
          )}

          {/* Empty quick mode */}

          {quickMode && !hasContent && (
            <Link
              to="/plan"
              className={styles.secondaryButton}
            >
              {t("personalSupport.actions.fillIn")}
            </Link>
          )}
        </div>
      )}

      {/* Feedback */}

      {feedback && (
        <p
          role="status"
          className={styles.feedback}
        >
          {t(feedback)}
        </p>
      )}

      {/* Communication card */}

      {showCard && (
        <MessageDialog
          card={{
            id: "personal-support",
            title: t("personalSupport.messageTitle"),
            message,
            tone: "boundaries",
          }}
          onClose={() => setShowCard(false)}
        />
      )}
    </section>
  );
}
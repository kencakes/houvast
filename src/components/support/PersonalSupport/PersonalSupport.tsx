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
  SupportLanguage,
  SupportTranslations,
} from "../../../hooks/usePersonalSupport";

import {
  MessageDialog,
} from "../../communication/MessageDisplay/MessageDisplay";

import styles from "./PersonalSupport.module.css";

interface PersonalSupportProps {
  quickMode?: boolean;
}

interface SupportEditor {
  language: SupportLanguage;
  originals: Record<
    SupportLanguage,
    PersonalSupportData
  >;
  drafts: Record<
    SupportLanguage,
    PersonalSupportData
  >;
}

const fields: {
  key: keyof PersonalSupportData;
}[] = [
  { key: "boundaries" },
  { key: "triggers" },
  { key: "needs" },
  { key: "avoid" },
];

const languages: SupportLanguage[] = [
  "nl",
  "en",
];

/* Find changed fields only */

function getChanges(
  editor: SupportEditor
): SupportTranslations {
  const changes: SupportTranslations = {};

  for (const language of languages) {
    const updated: Partial<PersonalSupportData> = {};

    fields.forEach(({ key }) => {
      if (
        editor.drafts[language][key] !==
        editor.originals[language][key]
      ) {
        updated[key] =
          editor.drafts[language][key];
      }
    });

    if (Object.keys(updated).length > 0) {
      changes[language] = updated;
    }
  }

  return changes;
}

export default function PersonalSupport({
  quickMode = false,
}: PersonalSupportProps) {
  const { t } = useTranslation();

  const {
    support,
    supports,
    language,
    saveSupportTranslations,
  } = usePersonalSupport();

  const [editor, setEditor] =
    useState<SupportEditor | null>(null);

  const [showCard, setShowCard] =
    useState(false);

  const [feedback, setFeedback] =
    useState("");

  const [saveBlocked, setSaveBlocked] =
    useState(false);

  /* Editing state */

  const editingDraft =
    !quickMode && editor
      ? editor.drafts[editor.language]
      : null;

  const hasContent = fields.some(
    ({ key }) =>
      support[key].trim().length > 0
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

  /* Start editing */

  function startEditing() {
    if (quickMode || saveBlocked) return;

    setEditor({
      language,

      originals: {
        nl: { ...supports.nl },
        en: { ...supports.en },
      },

      drafts: {
        nl: { ...supports.nl },
        en: { ...supports.en },
      },
    });

    setFeedback("");
  }

  /* Switch editor language */

  function selectLanguage(
    target: SupportLanguage
  ) {
    setEditor((previous) =>
      previous
        ? {
            ...previous,
            language: target,
          }
        : previous
    );
  }

  /* Update active language */

  function updateField(
    key: keyof PersonalSupportData,
    value: string
  ) {
    setEditor((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        drafts: {
          ...previous.drafts,
          [previous.language]: {
            ...previous.drafts[previous.language],
            [key]: value,
          },
        },
      };
    });
  }

  /* Cancel editing */

  function cancelEditing() {
    if (
      editor &&
      Object.keys(getChanges(editor)).length > 0 &&
      !window.confirm(t("plan.confirm.unsaved"))
    ) {
      return;
    }

    setEditor(null);

    if (!saveBlocked) {
      setFeedback("");
    }
  }

  /* Save changed fields in both languages */

  function handleSave() {
    if (!editor || saveBlocked) return;

    const changes = getChanges(editor);

    if (Object.keys(changes).length === 0) {
      setEditor(null);
      setFeedback("");
      return;
    }

    const result =
      saveSupportTranslations(changes);

    if (result === "saved") {
      setEditor(null);

      setFeedback(
        "personalSupport.feedback.saved"
      );
    } else if (result === "rollbackFailed") {
      setSaveBlocked(true);

      setFeedback(
        "personalSupport.feedback.rollbackFailed"
      );
    } else {
      setFeedback(
        "personalSupport.feedback.saveFailed"
      );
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

      {/* Editor language */}

      {!quickMode && editor && (
        <div className={styles.languageEditor}>
          <div className={styles.languageEditorText}>
            <h3>
              {t("personalSupport.editor.language")}
            </h3>

            <p>
              {t(
                "personalSupport.editor.languageHint"
              )}
            </p>
          </div>

          <div
            className={styles.languageTabs}
            role="group"
            aria-label={t(
              "personalSupport.editor.language"
            )}
          >
            <button
              type="button"
              lang="nl"
              aria-pressed={
                editor.language === "nl"
              }
              onClick={() =>
                selectLanguage("nl")
              }
            >
              Nederlands
            </button>

            <button
              type="button"
              lang="en"
              aria-pressed={
                editor.language === "en"
              }
              onClick={() =>
                selectLanguage("en")
              }
            >
              English
            </button>
          </div>
        </div>
      )}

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

                {editingDraft ? (
                  <textarea
                    aria-label={title}
                    lang={editor?.language}
                    value={editingDraft[field.key]}
                    placeholder={placeholder}
                    rows={4}
                    onChange={(event) =>
                      updateField(
                        field.key,
                        event.target.value
                      )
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

      {editingDraft ? (
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={handleSave}
            disabled={saveBlocked}
          >
            <Save size={18} />

            {t("personalSupport.actions.save")}
          </button>

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={cancelEditing}
          >
            <X size={18} />

            {t("personalSupport.actions.cancel")}
          </button>
        </div>
      ) : (
        <div className={styles.actions}>
          {!quickMode && (
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={startEditing}
              disabled={saveBlocked}
            >
              <Pencil size={18} />

              {t("personalSupport.actions.edit")}
            </button>
          )}

          {hasContent && (
            <button
              type="button"
              className={styles.primaryButton}
              onClick={() => setShowCard(true)}
            >
              <Maximize size={18} />

              {t("personalSupport.actions.show")}
            </button>
          )}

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
          role={saveBlocked ? "alert" : "status"}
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
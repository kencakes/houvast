import { useRef, useState } from "react";

import type {
  ChangeEvent,
  FormEvent,
} from "react";

import { useTranslation } from "react-i18next";

import {
  ImagePlus,
  Image,
  Trash2,
  Save,
  X,
} from "lucide-react";

import {
  TOOLBOX_CATEGORIES,
} from "../../../types/toolbox";

import type {
  ToolboxDraft,
  ToolboxLanguage,
  ToolboxCategory,
  ToolboxText,
} from "../../../types/toolbox";

import styles from "./ToolboxCardEditor.module.css";

interface ToolboxCardEditorProps {
  initialDraft: ToolboxDraft;
  mode: "create" | "edit";
  onSave: (draft: ToolboxDraft) => boolean;
  onCancel: () => void;
}

const languages: ToolboxLanguage[] = ["nl", "en"];

const acceptedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const maxImageSize = 1024 * 1024;

function readImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () =>
      resolve(String(reader.result));

    reader.onerror = () =>
      reject(new Error("Unable to read image"));

    reader.readAsDataURL(file);
  });
}

export default function ToolboxCardEditor({
  initialDraft,
  mode,
  onSave,
  onCancel,
}: ToolboxCardEditorProps) {
  const { t, i18n } = useTranslation();

  const [draft, setDraft] =
    useState<ToolboxDraft>(initialDraft);

  const [editorLanguage, setEditorLanguage] =
    useState<ToolboxLanguage>(
      i18n.resolvedLanguage === "en"
        ? "en"
        : "nl"
    );

  const [readingImage, setReadingImage] =
    useState(false);

  const [feedback, setFeedback] =
    useState("");

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const currentText =
    draft.texts[editorLanguage];

  /* Update translated text */

  function updateText(
    field: keyof ToolboxText,
    value: string
  ) {
    setDraft((previous) => ({
      ...previous,

      texts: {
        ...previous.texts,

        [editorLanguage]: {
          ...previous.texts[editorLanguage],
          [field]: value,
        },
      },
    }));
  }

  /* Select or replace photo */

  async function handlePhoto(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file =
      event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    setFeedback("");

    if (!acceptedImageTypes.includes(file.type)) {
      setFeedback(
        "toolbox.feedback.invalidImage"
      );

      return;
    }

    if (file.size > maxImageSize) {
      setFeedback(
        "toolbox.feedback.imageTooLarge"
      );

      return;
    }

    setReadingImage(true);

    try {
      const image = await readImage(file);

      setDraft((previous) => ({
        ...previous,
        image,
      }));
    } catch {
      setFeedback(
        "toolbox.feedback.imageFailed"
      );
    } finally {
      setReadingImage(false);
    }
  }

  /* Remove photo */

  function removePhoto() {
    setDraft((previous) => ({
      ...previous,
      image: undefined,
    }));

    setFeedback("");
  }

  /* Save card */

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (readingImage) return;

    if (
      !draft.texts.nl.title.trim() &&
      !draft.texts.en.title.trim()
    ) {
      setFeedback(
        "toolbox.editor.missingTitle"
      );

      return;
    }

    const incompleteLanguage = languages.find(
      (language) =>
        draft.texts[language].description.trim() &&
        !draft.texts[language].title.trim()
    );

    if (incompleteLanguage) {
      setEditorLanguage(incompleteLanguage);

      setFeedback(
        "toolbox.editor.descriptionWithoutTitle"
      );

      return;
    }

    if (!onSave(draft)) {
      setFeedback(
        "toolbox.feedback.saveFailed"
      );
    }
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit}
    >
      {/* Header */}

      <header className={styles.header}>
        <h2>
          {t(
            mode === "create"
              ? "toolbox.editor.create"
              : "toolbox.editor.edit"
          )}
        </h2>

        <button
          type="button"
          className={styles.closeButton}
          onClick={onCancel}
          aria-label={t("toolbox.form.close")}
          disabled={readingImage}
        >
          <X size={21} />
        </button>
      </header>

      {/* Language selector */}

      <div
        className={styles.languages}
        role="group"
        aria-label={t(
          "toolbox.editor.language"
        )}
      >
        {languages.map((language) => (
          <button
            key={language}
            type="button"
            aria-pressed={
              editorLanguage === language
            }
            className={`${styles.languageButton} ${
              editorLanguage === language
                ? styles.activeLanguage
                : ""
            }`}
            onClick={() =>
              setEditorLanguage(language)
            }
          >
            {language === "nl"
              ? "Nederlands"
              : "English"}
          </button>
        ))}
      </div>

      {/* Title */}

      <label className={styles.field}>
        {t("toolbox.form.title")}

        <input
          value={currentText.title}
          onChange={(event) =>
            updateText(
              "title",
              event.target.value
            )
          }
          placeholder={t(
            "toolbox.form.titlePlaceholder",
            {
              lng: editorLanguage,
            }
          )}
          maxLength={100}
        />
      </label>

      {/* Description */}

      <label className={styles.field}>
        {t("toolbox.form.description")}

        <textarea
          value={currentText.description}
          onChange={(event) =>
            updateText(
              "description",
              event.target.value
            )
          }
          placeholder={t(
            "toolbox.form.descriptionPlaceholder",
            {
              lng: editorLanguage,
            }
          )}
          rows={4}
          maxLength={600}
        />
      </label>

      <p className={styles.hint}>
        {t("toolbox.editor.languageHint")}
      </p>

      {/* Category */}

      <label className={styles.field}>
        {t("toolbox.form.category")}

        <select
          value={draft.category}
          onChange={(event) =>
            setDraft((previous) => ({
              ...previous,
              category:
                event.target.value as ToolboxCategory,
            }))
          }
        >
          {TOOLBOX_CATEGORIES.map(
            (category) => (
              <option
                key={category}
                value={category}
              >
                {t(
                  `toolbox.categories.${category}`
                )}
              </option>
            )
          )}
        </select>
      </label>

      {/* Photo */}

      <div className={styles.photoSection}>
        <span className={styles.fieldLabel}>
          {t("toolbox.form.photo")}
        </span>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handlePhoto}
          hidden
        />

        {draft.image ? (
          <div className={styles.photoPreview}>
            <img
              src={draft.image}
              alt={t(
                "toolbox.editor.photoPreview"
              )}
            />

            <div className={styles.photoActions}>
              <button
                type="button"
                className={styles.secondaryButton}
                onClick={() =>
                  fileInputRef.current?.click()
                }
                disabled={readingImage}
              >
                <Image size={17} />

                {t(
                  "toolbox.editor.replacePhoto"
                )}
              </button>

              <button
                type="button"
                className={styles.removePhotoButton}
                onClick={removePhoto}
                disabled={readingImage}
              >
                <Trash2 size={17} />

                {t(
                  "toolbox.editor.removePhoto"
                )}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className={styles.uploadArea}
            onClick={() =>
              fileInputRef.current?.click()
            }
            disabled={readingImage}
          >
            <ImagePlus
              size={32}
              strokeWidth={1.5}
            />

            <span>
              {readingImage
                ? t(
                    "toolbox.editor.readingPhoto"
                  )
                : t(
                    "toolbox.editor.addPhoto"
                  )}
            </span>
          </button>
        )}

        <small className={styles.hint}>
          {t("toolbox.form.photoHint")}
        </small>
      </div>

      {/* Feedback */}

      {feedback && (
        <p
          className={styles.feedback}
          role="alert"
        >
          {t(feedback)}
        </p>
      )}

      {/* Form controls */}

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={onCancel}
          disabled={readingImage}
        >
          {t("toolbox.form.cancel")}
        </button>

        <button
          type="submit"
          className={styles.primaryButton}
          disabled={readingImage}
        >
          <Save size={18} />

          {t("toolbox.editor.save")}
        </button>
      </div>
    </form>
  );
}
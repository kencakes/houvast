import { useRef, useState } from "react";
import type { ChangeEvent } from "react";

import {
  Download,
  Upload,
  FileJson,
  ShieldCheck,
  AlertTriangle,
  Check,
  X,
} from "lucide-react";

import { useTranslation } from "react-i18next";

import {
  downloadBackup,
  readBackup,
  getBackupPreview,
  restoreBackup,
} from "../../../utils/backup";

import {
  BACKUP_STORAGE_KEYS,
} from "../../../types/backup";

import type {
  BackupStorageKey,
  HouvastBackup,
} from "../../../types/backup";

import styles from "./DataBackup.module.css";

const sectionLabels: Record<
  BackupStorageKey,
  string
> = {
  "houvast-language": "language",
  "houvast-check-ins-v1": "checkIns",
  "houvast-communication-v1": "communication",
  "houvast-emergency-contacts-v1": "contacts",
  "houvast-personal-support-v1": "supportNl",
  "houvast-personal-support-en-v1": "supportEn",
  "houvast-phase-plan-v1": "planNl",
  "houvast-phase-plan-en-v1": "planEn",
  "houvast-toolbox-v1": "toolbox",
};

export default function DataBackup() {
  const { t, i18n } = useTranslation();

  const fileInput =
    useRef<HTMLInputElement>(null);

  const [backup, setBackup] =
    useState<HouvastBackup | null>(null);

  const [fileName, setFileName] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [restoreBlocked, setRestoreBlocked] =
    useState(false);

  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const preview = backup
    ? getBackupPreview(backup)
    : null;

  const locale = i18n.language.startsWith("en")
    ? "en-GB"
    : "nl-BE";

  function handleExport() {
    setFeedback("");
    setError("");

    try {
      downloadBackup();
      setFeedback("downloadStarted");
    } catch {
      setError("EXPORT_FAILED");
    }
  }

  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.currentTarget.files?.[0];

    event.currentTarget.value = "";

    if (!file || restoreBlocked) return;

    setBackup(null);
    setFileName("");
    setConfirmed(false);
    setFeedback("");
    setError("");
    setIsReading(true);

    try {
      const result = await readBackup(file);

      setBackup(result);
      setFileName(file.name);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "UNKNOWN"
      );
    } finally {
      setIsReading(false);
    }
  }

  function cancelImport() {
    setBackup(null);
    setFileName("");
    setConfirmed(false);
    setFeedback("");
    setError("");
  }

  function handleRestore() {
    if (
      !backup ||
      !confirmed ||
      restoreBlocked
    ) {
      return;
    }

    setError("");
    setFeedback("");

    try {
      restoreBackup(backup);

      window.location.reload();
    } catch (error) {
      const code =
        error instanceof Error
          ? error.message
          : "UNKNOWN";

      setError(code);
      setConfirmed(false);

      if (code === "ROLLBACK_FAILED") {
        setRestoreBlocked(true);
      }
    }
  }

  return (
    <section className={styles.section}>
      <div className={styles.grid}>
        {/* Export */}

        <article className={styles.card}>
          <div className={styles.exportIcon}>
            <Download size={26} strokeWidth={1.7} />
          </div>

          <h2>{t("settings.backup.exportTitle")}</h2>

          <p>
            {t("settings.backup.exportDescription")}
          </p>

          <button
            type="button"
            className={styles.primaryButton}
            onClick={handleExport}
            disabled={restoreBlocked}
          >
            <Download size={18} />
            {t("settings.backup.exportButton")}
          </button>
        </article>

        {/* Import */}

        <article className={styles.card}>
          <div className={styles.importIcon}>
            <Upload size={26} strokeWidth={1.7} />
          </div>

          <h2>{t("settings.backup.importTitle")}</h2>

          <p>
            {t("settings.backup.importDescription")}
          </p>

          <input
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            hidden
          />

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() =>
              fileInput.current?.click()
            }
            disabled={isReading || restoreBlocked}
          >
            <FileJson size={18} />

            {isReading
              ? t("settings.backup.reading")
              : t("settings.backup.selectFile")}
          </button>
        </article>
      </div>

      {/* Backup preview */}

      {backup && preview && (
        <article className={styles.preview}>
          <header className={styles.previewHeader}>
            <div className={styles.exportIcon}>
              <FileJson size={25} />
            </div>

            <div className={styles.fileInfo}>
              <h2>
                {t("settings.backup.previewTitle")}
              </h2>

              <p>{fileName}</p>

              <p>
                {t("settings.backup.exportedAt", {
                  date: new Date(
                    preview.exportedAt
                  ).toLocaleString(locale, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  }),
                })}
              </p>
            </div>

            <span className={styles.validBadge}>
              <Check size={15} />

              {t("settings.backup.valid")}
            </span>
          </header>

          <h3>
            {t("settings.backup.contents")}
          </h3>

          <ul className={styles.contents}>
            {BACKUP_STORAGE_KEYS.map((key) => {
              const included =
                backup.data[key] !== null;

              return (
                <li key={key}>
                  <span>
                    {t(
                      `settings.backup.sections.${sectionLabels[key]}`
                    )}
                  </span>

                  <span
                    className={
                      included
                        ? styles.included
                        : styles.notIncluded
                    }
                  >
                    {included ? (
                      <Check size={17} />
                    ) : (
                      <X size={17} />
                    )}

                    {t(
                      included
                        ? "settings.backup.included"
                        : "settings.backup.notIncluded"
                    )}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className={styles.warning}>
            <AlertTriangle size={22} />

            <div>
              <strong>
                {t("settings.backup.warningTitle")}
              </strong>

              <p>
                {t("settings.backup.warning")}
              </p>
            </div>
          </div>

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={handleExport}
            disabled={restoreBlocked}
          >
            <Download size={18} />

            {t(
              "settings.backup.saveCurrentBackup"
            )}
          </button>

          <label className={styles.confirmation}>
            <input
              type="checkbox"
              checked={confirmed}
              disabled={restoreBlocked}
              onChange={(event) =>
                setConfirmed(event.target.checked)
              }
            />

            <span>
              {t("settings.backup.confirm")}
            </span>
          </label>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.primaryButton}
              disabled={
                !confirmed || restoreBlocked
              }
              onClick={handleRestore}
            >
              <Upload size={18} />

              {t("settings.backup.restoreButton")}
            </button>

            <button
              type="button"
              className={styles.secondaryButton}
              onClick={cancelImport}
              disabled={restoreBlocked}
            >
              {t("settings.backup.cancel")}
            </button>
          </div>
        </article>
      )}

      {/* Feedback */}

      {feedback && (
        <p
          className={styles.feedback}
          role="status"
        >
          <Check size={18} />

          {t(`settings.backup.feedback.${feedback}`)}
        </p>
      )}

      {error && (
        <p
          className={styles.error}
          role="alert"
        >
          <AlertTriangle size={18} />

          {t(`settings.backup.errors.${error}`, {
            defaultValue: t(
              "settings.backup.errors.UNKNOWN"
            ),
          })}
        </p>
      )}

      {/* Privacy */}

      <div className={styles.privacy}>
        <ShieldCheck size={23} strokeWidth={1.7} />

        <div>
          <strong>
            {t("settings.backup.privacyTitle")}
          </strong>

          <p>
            {t("settings.backup.privacyDescription")}
          </p>
        </div>
      </div>
    </section>
  );
}
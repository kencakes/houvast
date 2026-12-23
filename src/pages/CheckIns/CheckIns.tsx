import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  Activity,
  Sprout,
  NotebookPen,
  HeartHandshake,
  CalendarDays,
  Trash2,
  Save,
} from "lucide-react";

import PhaseCard from "../../components/phases/PhaseCard/PhaseCard";
import { usePhasePlan } from "../../hooks/usePhasePlan";
import { useCheckIns } from "../../hooks/useCheckIns";

import type { PhaseId } from "../../types/phase";
import styles from "./CheckIns.module.css";

export default function CheckIns() {
  const { t, i18n } = useTranslation();

  const { phases } = usePhasePlan();

  const {
    checkIns,
    addCheckIn,
    deleteCheckIn,
    clearHistory,
  } = useCheckIns();

  const locale =
    i18n.resolvedLanguage === "en"
      ? "en-GB"
      : "nl-BE";

  const [selectedPhase, setSelectedPhase] =
    useState<PhaseId | null>(null);

  const [signals, setSignals] =
    useState<string[]>([]);

  const [helpfulActions, setHelpfulActions] =
    useState<string[]>([]);

  const [note, setNote] = useState("");
  const [feedback, setFeedback] = useState("");

  const currentPhase = phases.find(
    (phase) => phase.id === selectedPhase
  );

  /* Preserve selected options when changing language */

  const availableSignals = Array.from(
    new Set([
      ...(currentPhase?.signals ?? []),
      ...signals,
    ])
  );

  const availableActions = Array.from(
    new Set([
      ...(currentPhase?.helpingActions ?? []),
      ...helpfulActions,
    ])
  );

  const canSave =
    selectedPhase !== null ||
    signals.length > 0 ||
    helpfulActions.length > 0 ||
    note.trim().length > 0;

  /* Select phase */

  function selectPhase(id: PhaseId | null) {
    if (selectedPhase === id) return;

    setSelectedPhase(id);
    setSignals([]);
    setHelpfulActions([]);
    setFeedback("");
  }

  /* Toggle signals */

  function toggleSignal(signal: string) {
    setSignals((previous) =>
      previous.includes(signal)
        ? previous.filter((item) => item !== signal)
        : [...previous, signal]
    );
  }

  /* Toggle helpful actions */

  function toggleHelpfulAction(action: string) {
    setHelpfulActions((previous) =>
      previous.includes(action)
        ? previous.filter((item) => item !== action)
        : [...previous, action]
    );
  }

  /* Save check-in */

  function handleSave() {
    if (!canSave) return;

    const success = addCheckIn({
      phase: selectedPhase,
      signals,
      helpfulActions,
      note: note.trim(),
    });

    if (success) {
      setSelectedPhase(null);
      setSignals([]);
      setHelpfulActions([]);
      setNote("");
      setFeedback("checkIns.feedback.saved");
    } else {
      setFeedback("checkIns.feedback.saveFailed");
    }
  }

  /* Delete check-in */

  function handleDelete(id: string) {
    if (
      !window.confirm(t("checkIns.confirm.delete"))
    ) {
      return;
    }

    if (deleteCheckIn(id)) {
      setFeedback("checkIns.feedback.deleted");
    } else {
      setFeedback("checkIns.feedback.deleteFailed");
    }
  }

  /* Clear history */

  function handleClearHistory() {
    const confirmed = window.confirm(
      t("checkIns.confirm.clear")
    );

    if (!confirmed) return;

    if (clearHistory()) {
      setFeedback("checkIns.feedback.cleared");
    } else {
      setFeedback("checkIns.feedback.deleteFailed");
    }
  }

  return (
    <div className={styles.page}>
      {/* Heading */}

      <header className={styles.header}>
        <h1>
          {t("checkIns.title")}
          <span>.</span>
        </h1>

        <p>
          {t("checkIns.description")}
        </p>
      </header>

      {/* Phase selection */}

      <section>
        <div className={styles.sectionHeader}>
          <div>
            <h2>
              {t("checkIns.phase.title")}
            </h2>

            <p>
              {t("checkIns.phase.description")}
            </p>
          </div>

          {selectedPhase && (
            <button
              className={styles.textButton}
              onClick={() => selectPhase(null)}
            >
              {t("checkIns.phase.none")}
            </button>
          )}
        </div>

        <div className={styles.phaseGrid}>
          {phases.map((phase) => (
            <PhaseCard
              key={phase.id}
              phase={phase}
              isSelected={phase.id === selectedPhase}
              onSelect={() => selectPhase(phase.id)}
            />
          ))}
        </div>
      </section>

      {/* Access to help */}

      {selectedPhase === "red" && (
        <div className={styles.supportBanner}>
          <HeartHandshake size={26} />

          <div>
            <strong>
              {t("checkIns.support.title")}
            </strong>

            <p>
              {t("checkIns.support.description")}
            </p>
          </div>

          <Link
            to="/help"
            className={styles.supportButton}
          >
            {t("navigation.help")}
          </Link>
        </div>
      )}

      {/* Recognised signals and helpful actions */}

      {currentPhase && (
        <div className={styles.reflectionGrid}>
          {/* Signals */}

          <section className={styles.reflectionCard}>
            <div className={styles.cardIcon}>
              <Activity
                size={23}
                strokeWidth={1.7}
              />
            </div>

            <h2>
              {t("checkIns.signals.title")}
            </h2>

            <p>
              {t("checkIns.signals.description")}
            </p>

            <div className={styles.options}>
              {availableSignals.map((signal, index) => (
                <label
                  key={`signal-${index}`}
                  className={styles.option}
                >
                  <input
                    type="checkbox"
                    checked={signals.includes(signal)}
                    onChange={() => toggleSignal(signal)}
                  />

                  <span>{signal}</span>
                </label>
              ))}

              {availableSignals.length === 0 && (
                <p>
                  {t("checkIns.signals.empty")}
                </p>
              )}
            </div>
          </section>

          {/* Helpful actions */}

          <section className={styles.reflectionCard}>
            <div className={styles.cardIcon}>
              <Sprout
                size={23}
                strokeWidth={1.7}
              />
            </div>

            <h2>
              {t("checkIns.actions.title")}
            </h2>

            <p>
              {t("checkIns.actions.description")}
            </p>

            <div className={styles.options}>
              {availableActions.map((action, index) => (
                <label
                  key={`action-${index}`}
                  className={styles.option}
                >
                  <input
                    type="checkbox"
                    checked={helpfulActions.includes(action)}
                    onChange={() =>
                      toggleHelpfulAction(action)
                    }
                  />

                  <span>{action}</span>
                </label>
              ))}

              {availableActions.length === 0 && (
                <p>
                  {t("checkIns.actions.empty")}
                </p>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Personal notes */}

      <section className={styles.reflectionCard}>
        <div className={styles.cardIcon}>
          <NotebookPen
            size={23}
            strokeWidth={1.7}
          />
        </div>

        <h2>
          {t("checkIns.notes.title")}
        </h2>

        <p>
          {t("checkIns.notes.description")}
        </p>

        <textarea
          className={styles.textarea}
          aria-label={t("checkIns.notes.title")}
          value={note}
          onChange={(event) =>
            setNote(event.target.value)
          }
          placeholder={t("checkIns.notes.placeholder")}
          maxLength={5000}
          rows={5}
        />

        <button
          className={styles.saveButton}
          onClick={handleSave}
          disabled={!canSave}
        >
          <Save size={18} />

          {t("checkIns.save")}
        </button>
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

      {/* Check-in history */}

      <section className={styles.history}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>
              {t("checkIns.history.title")}
            </h2>

            <p>
              {t("checkIns.history.description")}
            </p>
          </div>

          {checkIns.length > 0 && (
            <button
              className={styles.clearButton}
              onClick={handleClearHistory}
            >
              {t("checkIns.history.clear")}
            </button>
          )}
        </div>

        {checkIns.length === 0 ? (
          <div className={styles.emptyState}>
            <CalendarDays
              size={34}
              strokeWidth={1.4}
            />

            <h3>
              {t("checkIns.history.emptyTitle")}
            </h3>

            <p>
              {t("checkIns.history.emptyDescription")}
            </p>
          </div>
        ) : (
          <div className={styles.historyList}>
            {checkIns.map((entry) => (
              <article
                key={entry.id}
                className={styles.historyCard}
                data-phase={entry.phase ?? "none"}
              >
                <div className={styles.historyHeader}>
                  <div>
                    <time
                      dateTime={entry.createdAt}
                      className={styles.date}
                    >
                      {new Date(
                        entry.createdAt
                      ).toLocaleString(locale, {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>

                    <span className={styles.phaseBadge}>
                      {entry.phase
                        ? t(`phases.${entry.phase}.title`)
                        : t("checkIns.phase.noneSelected")}
                    </span>
                  </div>

                  <button
                    className={styles.deleteButton}
                    onClick={() => handleDelete(entry.id)}
                    aria-label={t("checkIns.history.delete")}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                {/* Saved signals */}

                {entry.signals.length > 0 && (
                  <div className={styles.historySection}>
                    <h4>
                      {t("checkIns.signals.historyTitle")}
                    </h4>

                    <ul>
                      {entry.signals.map((signal, index) => (
                        <li key={index}>{signal}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Saved actions */}

                {entry.helpfulActions.length > 0 && (
                  <div className={styles.historySection}>
                    <h4>
                      {t("checkIns.actions.title")}
                    </h4>

                    <ul>
                      {entry.helpfulActions.map(
                        (action, index) => (
                          <li key={index}>{action}</li>
                        )
                      )}
                    </ul>
                  </div>
                )}

                {/* Saved note */}

                {entry.note && (
                  <div className={styles.historySection}>
                    <h4>
                      {t("checkIns.notes.historyTitle")}
                    </h4>

                    <p className={styles.savedNote}>
                      {entry.note}
                    </p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Privacy */}

      <p className={styles.privacyNote}>
        {t("checkIns.privacy")}
      </p>
    </div>
  );
}
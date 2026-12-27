import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  Sprout,
  Users,
  CircleMinus,
  HandHeart,
  Pencil,
  Save,
  X,
  RotateCcw,
  HeartHandshake,
  Printer,
  FileHeart,
} from "lucide-react";

import PhaseCard from "../../components/phases/PhaseCard/PhaseCard";
import SignalCategories from "../../components/phases/SignalCategories/SignalCategories";
import PersonalSupport from "../../components/support/PersonalSupport/PersonalSupport";

import { usePhasePlan } from "../../hooks/usePhasePlan";

import type {
  PlanLanguage,
  PhaseTranslations,
} from "../../hooks/usePhasePlan";

import {
  getSignalGroups,
  flattenSignalGroups,
  signalCategories,
} from "../../utils/signals";

import type {
  Phase,
  PhaseId,
  PhaseField,
  SignalCategory,
} from "../../types/phase";

import styles from "./SignalingPlan.module.css";

const sections = [
  {
    field: "helpingActions" as PhaseField,
    icon: Sprout,
    tone: "helpful",
  },
  {
    field: "supportActions" as PhaseField,
    icon: Users,
    tone: "helpful",
  },
  {
    field: "unhelpfulActions" as PhaseField,
    icon: CircleMinus,
    tone: "unhelpful",
  },
  {
    field: "unhelpfulSupportActions" as PhaseField,
    icon: HandHeart,
    tone: "unhelpful",
  },
];

const actionGroups = [
  {
    tone: "helpful",
  },
  {
    tone: "unhelpful",
  },
];

interface EditorState {
  phaseId: PhaseId;
  language: PlanLanguage;
  drafts: Record<PlanLanguage, Phase>;
  changedLanguages: PlanLanguage[];
}

function createDraft(phase: Phase): Phase {
  return {
    ...phase,
    signalGroups: getSignalGroups(phase),
  };
}

function preparePhase(draft: Phase): Phase {
  const updatedPhase = { ...draft };

  sections.forEach(({ field }) => {
    updatedPhase[field] = draft[field]
      .map((item) => item.trim())
      .filter(Boolean);
  });

  const groups = getSignalGroups(draft);

  signalCategories.forEach(({ id }) => {
    groups[id] = groups[id]
      .map((item) => item.trim())
      .filter(Boolean);
  });

  updatedPhase.signalGroups = groups;
  updatedPhase.signals = flattenSignalGroups(groups);

  return updatedPhase;
}

export default function SignalingPlan() {
  const { t } = useTranslation();

  const {
    phases,
    plans,
    language,
    savePhaseTranslations,
    resetPlan,
  } = usePhasePlan();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [editor, setEditor] =
    useState<EditorState | null>(null);

  const [feedback, setFeedback] = useState("");
  const [saveBlocked, setSaveBlocked] = useState(false);

  /* Selected phase */

  const queryPhase = searchParams.get("fase");

  const selectedId: PhaseId =
    queryPhase === "orange" || queryPhase === "red"
      ? queryPhase
      : "green";

  const selectedPhase =
    phases.find((phase) => phase.id === selectedId) ??
    phases[0];

  /* Editing state */

  const editing =
    editor?.phaseId === selectedId
      ? editor
      : null;

  const isEditing = editing !== null;

  const draft = editing
    ? editing.drafts[editing.language]
    : null;

  function canDiscardDraft(): boolean {
    return (
      !editor?.changedLanguages.length ||
      window.confirm(t("plan.confirm.unsaved"))
    );
  }

  /* Select a phase */

  function selectPhase(id: PhaseId) {
    if (id === selectedId) return;

    if (!canDiscardDraft()) return;

    setEditor(null);

    if (!saveBlocked) {
      setFeedback("");
    }

    setSearchParams(
      { fase: id },
      { replace: true }
    );
  }

  /* Start editing both language versions */

  function startEditing() {
    if (saveBlocked || !canDiscardDraft()) return;

    const dutchPhase = plans.nl.find(
      (phase) => phase.id === selectedId
    );

    const englishPhase = plans.en.find(
      (phase) => phase.id === selectedId
    );

    if (!dutchPhase || !englishPhase) return;

    setEditor({
      phaseId: selectedId,
      language,
      drafts: {
        nl: createDraft(dutchPhase),
        en: createDraft(englishPhase),
      },
      changedLanguages: [],
    });

    setFeedback("");
  }

  /* Switch only the editor language */

  function selectEditorLanguage(
    targetLanguage: PlanLanguage
  ) {
    setEditor((previous) => {
      if (!previous || previous.phaseId !== selectedId) {
        return previous;
      }

      return {
        ...previous,
        language: targetLanguage,
      };
    });
  }

  /* Cancel editing */

  function cancelEditing() {
    if (!canDiscardDraft()) return;

    setEditor(null);

    if (!saveBlocked) {
      setFeedback("");
    }
  }

  /* Update the active language draft */

  function updateDraft(
    updater: (phase: Phase) => Phase
  ) {
    setEditor((previous) => {
      if (!previous || previous.phaseId !== selectedId) {
        return previous;
      }

      const target = previous.language;

      return {
        ...previous,
        drafts: {
          ...previous.drafts,
          [target]: updater(previous.drafts[target]),
        },
        changedLanguages:
          previous.changedLanguages.includes(target)
            ? previous.changedLanguages
            : [...previous.changedLanguages, target],
      };
    });
  }

  /* Update action fields */

  function updateField(
    field: PhaseField,
    value: string
  ) {
    updateDraft((previous) => ({
      ...previous,
      [field]: value.split("\n"),
    }));
  }

  /* Update signal categories */

  function updateSignalGroup(
    category: SignalCategory,
    value: string
  ) {
    updateDraft((previous) => {
      const groups = getSignalGroups(previous);

      groups[category] = value.split("\n");

      return {
        ...previous,
        signalGroups: groups,
      };
    });
  }

  /* Save only edited language versions */

  function handleSave() {
    if (!editing || saveBlocked) return;

    if (editing.changedLanguages.length === 0) {
      setEditor(null);
      setFeedback("");
      return;
    }

    const updates: PhaseTranslations = {};

    for (const target of editing.changedLanguages) {
      updates[target] = preparePhase(
        editing.drafts[target]
      );
    }

    const result = savePhaseTranslations(updates);

    if (result === "saved") {
      setEditor(null);
      setFeedback("plan.feedback.saved");
    } else if (result === "rollbackFailed") {
      setSaveBlocked(true);
      setFeedback("plan.feedback.rollbackFailed");
    } else {
      setFeedback("plan.feedback.saveFailed");
    }
  }

  /* Reset current website language only */

  function handleReset() {
    if (saveBlocked || !canDiscardDraft()) return;

    const confirmed = window.confirm(
      t("plan.confirm.reset")
    );

    if (!confirmed) return;

    if (resetPlan()) {
      setEditor(null);
      setFeedback("plan.feedback.resetSuccess");
    } else {
      setFeedback("plan.feedback.resetFailed");
    }
  }

  return (
    <div className={styles.page}>
      {/* Page heading */}

      <header className={styles.header}>
        <div>
          <h1>
            {t("plan.title")}
            <span>.</span>
          </h1>

          <p>
            {t("plan.description")}
          </p>
        </div>

        {!isEditing && (
          <div className={styles.headerActions}>
            <Link
              to="/plan/print"
              className={styles.secondaryButton}
            >
              <Printer size={17} />

              {t("plan.print")}
            </Link>

            <Link
              to="/support/print"
              className={styles.secondaryButton}
            >
              <FileHeart size={17} />

              {t("plan.supportVersion")}
            </Link>

            <button
              type="button"
              onClick={startEditing}
              disabled={saveBlocked}
              className={styles.secondaryButton}
            >
              <Pencil size={17} />

              {t("plan.edit")}
            </button>
          </div>
        )}
      </header>

      {/* Phase selection */}

      <div className={styles.phaseGrid}>
        {phases.map((phase) => (
          <PhaseCard
            key={phase.id}
            phase={phase}
            isSelected={phase.id === selectedId}
            onSelect={() => selectPhase(phase.id)}
          />
        ))}
      </div>

      {/* Current phase */}

      <div
        className={styles.phaseHeading}
        data-phase={selectedId}
      >
        <span className={styles.phaseDot} />

        <h2>
          {t(`phases.${selectedPhase.id}.title`)}
        </h2>

        {isEditing && (
          <span className={styles.editingLabel}>
            {t("plan.editing")}
          </span>
        )}
      </div>

      {/* Immediate access to support */}

      {selectedId === "red" && (
        <div className={styles.supportBanner}>
          <HeartHandshake size={26} />

          <div>
            <strong>
              {t("plan.support.title")}
            </strong>

            <p>
              {t("plan.support.description")}
            </p>
          </div>

          <Link
            to="/help"
            className={styles.supportButton}
          >
            {t("plan.support.button")}
          </Link>
        </div>
      )}

      {/* Editor language */}

      {editing && (
        <section
          className={styles.languageEditor}
          aria-label={t("plan.editor.language")}
        >
          <div className={styles.languageEditorText}>
            <h3>{t("plan.editor.language")}</h3>
            <p>{t("plan.editor.languageHint")}</p>
          </div>

          <div
            className={styles.languageTabs}
            role="group"
            aria-label={t("plan.editor.language")}
          >
            <button
              type="button"
              lang="nl"
              aria-pressed={editing.language === "nl"}
              onClick={() => selectEditorLanguage("nl")}
            >
              Nederlands
            </button>

            <button
              type="button"
              lang="en"
              aria-pressed={editing.language === "en"}
              onClick={() => selectEditorLanguage("en")}
            >
              English
            </button>
          </div>
        </section>
      )}

      {/* Signal categories */}

      <SignalCategories
        groups={getSignalGroups(
          isEditing && draft
            ? draft
            : selectedPhase
        )}
        isEditing={isEditing}
        onChange={updateSignalGroup}
      />

      {/* Action cards */}

      {actionGroups.map((group) => (
        <section
          key={group.tone}
          className={styles.actionSection}
        >
          <h2>
            {t(`plan.groups.${group.tone}`)}
          </h2>

          <div
            className={`${styles.detailsGrid} ${styles.actionGrid}`}
          >
            {sections
              .filter(
                (section) => section.tone === group.tone
              )
              .map((section) => {
                const Icon = section.icon;

                const sectionTitle = t(
                  `plan.sections.${section.field}.title`
                );

                const sectionDescription = t(
                  `plan.sections.${section.field}.description`
                );

                return (
                  <article
                    key={section.field}
                    className={styles.detailCard}
                    data-tone={section.tone}
                  >
                    <div className={styles.cardIcon}>
                      <Icon
                        size={24}
                        strokeWidth={1.7}
                      />
                    </div>

                    <h3>{sectionTitle}</h3>

                    <p>{sectionDescription}</p>

                    {isEditing && draft ? (
                      <textarea
                        aria-label={sectionTitle}
                        lang={editing?.language}
                        value={draft[
                          section.field
                        ].join("\n")}
                        onChange={(event) =>
                          updateField(
                            section.field,
                            event.target.value
                          )
                        }
                        placeholder={t(
                          "plan.placeholder"
                        )}
                        rows={6}
                        className={styles.textarea}
                      />
                    ) : selectedPhase[
                        section.field
                      ].length > 0 ? (
                      <ul className={styles.itemList}>
                        {selectedPhase[
                          section.field
                        ].map((item, index) => (
                          <li
                            key={`${section.field}-${index}`}
                          >
                            {item}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className={styles.emptyState}>
                        {t("plan.empty")}
                      </p>
                    )}
                  </article>
                );
              })}
          </div>
        </section>
      ))}

      {/* Editing controls */}

      {isEditing && (
        <div className={styles.editActions}>
          <button
            type="button"
            onClick={handleSave}
            disabled={saveBlocked}
            className={styles.primaryButton}
          >
            <Save size={18} />

            {t("plan.save")}
          </button>

          <button
            type="button"
            onClick={cancelEditing}
            className={styles.secondaryButton}
          >
            <X size={18} />

            {t("plan.cancel")}
          </button>
        </div>
      )}

      {/* Feedback */}

      {feedback && (
        <p
          className={styles.feedback}
          role={saveBlocked ? "alert" : "status"}
        >
          {t(feedback)}
        </p>
      )}

      {/* Personal boundaries and needs */}

      <PersonalSupport />

      {/* Privacy and reset */}

      <footer className={styles.privacyFooter}>
        <p>
          {t("plan.privacy")}
        </p>

        {!isEditing && (
          <button
            type="button"
            className={styles.resetButton}
            onClick={handleReset}
            disabled={saveBlocked}
          >
            <RotateCcw size={15} />

            {t("plan.reset")}
          </button>
        )}
      </footer>
    </div>
  );
}

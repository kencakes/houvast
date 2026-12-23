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

export default function SignalingPlan() {
  const { t } = useTranslation();

  const {
    phases,
    language,
    savePhase,
    resetPlan,
  } = usePhasePlan();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [draft, setDraft] =
    useState<Phase | null>(null);

  const [draftLanguage, setDraftLanguage] =
    useState<"nl" | "en" | null>(null);

  const [feedback, setFeedback] = useState("");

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

  const isEditing =
    draft?.id === selectedId &&
    draftLanguage === language;

  /* Select a phase */

  function selectPhase(id: PhaseId) {
    if (id === selectedId) return;

    if (
      draft &&
      !window.confirm(t("plan.confirm.unsaved"))
    ) {
      return;
    }

    setDraft(null);
    setDraftLanguage(null);
    setFeedback("");

    setSearchParams(
      { fase: id },
      { replace: true }
    );
  }

  /* Start editing */

  function startEditing() {
    if (
      draft &&
      draftLanguage !== language &&
      !window.confirm(t("plan.confirm.unsaved"))
    ) {
      return;
    }

    setDraftLanguage(language);

    setDraft({
      ...selectedPhase,
      signalGroups: getSignalGroups(selectedPhase),
    });

    setFeedback("");
  }

  /* Cancel editing */

  function cancelEditing() {
    setDraft(null);
    setDraftLanguage(null);
    setFeedback("");
  }

  /* Update action fields */

  function updateField(
    field: PhaseField,
    value: string
  ) {
    setDraft((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        [field]: value.split("\n"),
      };
    });
  }

  /* Update signal categories */

  function updateSignalGroup(
    category: SignalCategory,
    value: string
  ) {
    setDraft((previous) => {
      if (!previous) return previous;

      const groups = getSignalGroups(previous);

      groups[category] = value.split("\n");

      return {
        ...previous,
        signalGroups: groups,
      };
    });
  }

  /* Save phase */

  function handleSave() {
    if (!draft || !isEditing) return;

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

    updatedPhase.signals =
      flattenSignalGroups(groups);

    if (savePhase(updatedPhase)) {
      setDraft(null);
      setDraftLanguage(null);
      setFeedback("plan.feedback.saved");
    } else {
      setFeedback("plan.feedback.saveFailed");
    }
  }

  /* Reset current language */

  function handleReset() {
    const confirmed = window.confirm(
      t("plan.confirm.reset")
    );

    if (!confirmed) return;

    if (resetPlan()) {
      if (draftLanguage === language) {
        setDraft(null);
        setDraftLanguage(null);
      }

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
              onClick={startEditing}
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
            onClick={handleSave}
            className={styles.primaryButton}
          >
            <Save size={18} />

            {t("plan.save")}
          </button>

          <button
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
          role="status"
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

        <button
          className={styles.resetButton}
          onClick={handleReset}
        >
          <RotateCcw size={15} />

          {t("plan.reset")}
        </button>
      </footer>
    </div>
  );
}
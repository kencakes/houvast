import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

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
    title: "Helpende acties",
    description: "Wat kan ik zelf doen?",
    icon: Sprout,
    tone: "helpful",
  },
  {
    field: "supportActions" as PhaseField,
    title: "Mijn omgeving",
    description: "Wat kunnen anderen voor mij doen?",
    icon: Users,
    tone: "helpful",
  },
  {
    field: "unhelpfulActions" as PhaseField,
    title: "Niet-helpende acties",
    description: "Wat helpt mij juist niet?",
    icon: CircleMinus,
    tone: "unhelpful",
  },
  {
    field: "unhelpfulSupportActions" as PhaseField,
    title: "Wat mijn omgeving beter niet doet",
    description: "Wat maakt het moeilijker voor mij?",
    icon: HandHeart,
    tone: "unhelpful",
  },
];

export default function SignalingPlan() {
  const { phases, savePhase, resetPlan } =
    usePhasePlan();

  const [searchParams, setSearchParams] =
    useSearchParams();

  const [draft, setDraft] =
    useState<Phase | null>(null);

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

  const isEditing = draft?.id === selectedId;

  /* Select a phase */

  function selectPhase(id: PhaseId) {
    if (id === selectedId) return;

    if (
      draft &&
      !window.confirm(
        "Je hebt onopgeslagen wijzigingen. Wil je deze verlaten?"
      )
    ) {
      return;
    }

    setDraft(null);
    setFeedback("");

    setSearchParams(
      { fase: id },
      { replace: true }
    );
  }

  /* Editing */

  function startEditing() {
    setDraft({
      ...selectedPhase,
      signalGroups: getSignalGroups(selectedPhase),
    });

    setFeedback("");
  }

  function cancelEditing() {
    setDraft(null);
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
    if (!draft || draft.id !== selectedId) return;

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

      setFeedback(
        "Je wijzigingen zijn opgeslagen."
      );
    } else {
      setFeedback(
        "Opslaan is niet gelukt. Je wijzigingen zijn nog niet bewaard."
      );
    }
  }

  /* Reset phase plan */

  function handleReset() {
    const confirmed = window.confirm(
      "Wil je je persoonlijke wijzigingen in alle drie de fases verwijderen en het voorbeeldplan herstellen?"
    );

    if (!confirmed) return;

    if (resetPlan()) {
      setDraft(null);

      setFeedback(
        "Het voorbeeldplan is hersteld."
      );
    } else {
      setFeedback(
        "Het herstellen is niet gelukt."
      );
    }
  }

  return (
    <div className={styles.page}>
      {/* Page heading */}

      <header className={styles.header}>
        <div>
          <h1>
            Mijn drie fases<span>.</span>
          </h1>

          <p>
            Leer mijn signalen herkennen en ontdek
            welke ondersteuning ik nodig heb.
          </p>
        </div>

        {!isEditing && (
          <div className={styles.headerActions}>
            <Link
              to="/plan/print"
              className={styles.secondaryButton}
            >
              <Printer size={17} />
              Afdrukken
            </Link>

            <Link
              to="/support/print"
              className={styles.secondaryButton}
            >
              <FileHeart size={17} />
              Hulpverlenersversie
            </Link>

            <button
              onClick={startEditing}
              className={styles.secondaryButton}
            >
              <Pencil size={17} />
              Bewerk fase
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

        <h2>{selectedPhase.title}</h2>

        {isEditing && (
          <span className={styles.editingLabel}>
            Bewerken
          </span>
        )}
      </div>

      {/* Immediate access to support */}

      {selectedId === "red" && (
        <div className={styles.supportBanner}>
          <HeartHandshake size={26} />

          <div>
            <strong>
              Ik hoef dit niet alleen te doen.
            </strong>

            <p>
              Als ik mij niet veilig voel,
              vraag ik nu hulp.
            </p>
          </div>

          <Link
            to="/help"
            className={styles.supportButton}
          >
            Toon hulpkaartje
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

      {[
        {
          title: "Wat helpt mij?",
          tone: "helpful",
        },
        {
          title: "Wat helpt mij niet?",
          tone: "unhelpful",
        },
      ].map((group) => (
        <section
          key={group.tone}
          className={styles.actionSection}
        >
          <h2>{group.title}</h2>

          <div
            className={`${styles.detailsGrid} ${styles.actionGrid}`}
          >
            {sections
              .filter(
                (section) => section.tone === group.tone
              )
              .map((section) => {
                const Icon = section.icon;

                return (
                  <article
                    key={section.field}
                    className={styles.detailCard}
                    data-tone={section.tone}
                  >
                    <div className={styles.cardIcon}>
                      <Icon size={24} strokeWidth={1.7} />
                    </div>

                    <h3>{section.title}</h3>

                    <p>{section.description}</p>

                    {isEditing && draft ? (
                      <textarea
                        aria-label={section.title}
                        value={draft[section.field].join("\n")}
                        onChange={(event) =>
                          updateField(
                            section.field,
                            event.target.value
                          )
                        }
                        placeholder="Schrijf één punt per regel..."
                        rows={6}
                        className={styles.textarea}
                      />
                    ) : selectedPhase[section.field].length >
                      0 ? (
                      <ul className={styles.itemList}>
                        {selectedPhase[section.field].map(
                          (item, index) => (
                            <li
                              key={`${section.field}-${index}`}
                            >
                              {item}
                            </li>
                          )
                        )}
                      </ul>
                    ) : (
                      <p className={styles.emptyState}>
                        Nog niet ingevuld.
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
            Wijzigingen opslaan
          </button>

          <button
            onClick={cancelEditing}
            className={styles.secondaryButton}
          >
            <X size={18} />
            Annuleren
          </button>
        </div>
      )}

      {/* Feedback */}

      {feedback && (
        <p
          className={styles.feedback}
          role="status"
        >
          {feedback}
        </p>
      )}

      {/* Personal boundaries and needs */}

      <PersonalSupport />

      {/* Privacy and reset */}

      <footer className={styles.privacyFooter}>
        <p>
          Je wijzigingen worden alleen opgeslagen
          in deze browser.
        </p>

        <button
          className={styles.resetButton}
          onClick={handleReset}
        >
          <RotateCcw size={15} />
          Herstel voorbeeldplan
        </button>
      </footer>
    </div>
  );
}
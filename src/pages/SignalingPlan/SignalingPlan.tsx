
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
  Activity,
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
import PersonalSupport from "../../components/support/PersonalSupport/PersonalSupport";
import { usePhasePlan } from "../../hooks/usePhasePlan";

import type {
  Phase,
  PhaseId,
  PhaseField,
} from "../../types/phase";

import styles from "./SignalingPlan.module.css";

const sections = [
  {
    field: "signals" as PhaseField,
    title: "Mijn signalen",
    description: "Hoe herken ik deze fase bij mezelf?",
    icon: Activity,
    tone: "neutral",
  },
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
    title: "Niet helpende acties",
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
  const { phases, savePhase, resetPlan } = usePhasePlan();

  const [searchParams, setSearchParams] = useSearchParams();
  const [draft, setDraft] = useState<Phase | null>(null);
  const [feedback, setFeedback] = useState("");

  const queryPhase = searchParams.get("fase");

  const selectedId: PhaseId =
    queryPhase === "orange" || queryPhase === "red"
      ? queryPhase
      : "green";

  const selectedPhase =
    phases.find((phase) => phase.id === selectedId) ??
    phases[0];

  const isEditing = draft?.id === selectedId;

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
    setSearchParams({ fase: id }, { replace: true });
  }

  function startEditing() {
    setDraft({ ...selectedPhase });
    setFeedback("");
  }

  function cancelEditing() {
    setDraft(null);
    setFeedback("");
  }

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

  function handleSave() {
    if (!draft || draft.id !== selectedId) return;

    const updatedPhase = { ...draft };

    sections.forEach(({ field }) => {
      updatedPhase[field] = draft[field]
        .map((item) => item.trim())
        .filter(Boolean);
    });

    if (savePhase(updatedPhase)) {
      setDraft(null);
      setFeedback("Je wijzigingen zijn opgeslagen.");
    } else {
      setFeedback(
        "Opslaan is niet gelukt. Je wijzigingen zijn nog niet bewaard."
      );
    }
  }

  function handleReset() {
    const confirmed = window.confirm(
      "Wil je al je persoonlijke wijzigingen op dit toestel verwijderen?"
    );

    if (!confirmed) return;

    if (resetPlan()) {
      setDraft(null);
      setFeedback("Het voorbeeldplan is hersteld.");
    } else {
      setFeedback("Het herstellen is niet gelukt.");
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

      {/* Information cards */}

      <section className={styles.detailsGrid}>
        {sections.map((section) => {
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
              ) : selectedPhase[section.field].length > 0 ? (
                <ul className={styles.itemList}>
                  {selectedPhase[section.field].map(
                    (item, index) => (
                      <li key={`${section.field}-${index}`}>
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
      </section>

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
        <p className={styles.feedback} role="status">
          {feedback}
        </p>
      )}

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

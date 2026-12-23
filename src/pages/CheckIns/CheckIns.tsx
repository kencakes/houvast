
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Activity,
  Sprout,
  NotebookPen,
  HeartHandshake,
  CalendarDays,
  Trash2,
  Save,
} from "lucide-react";

import {
  getSignalGroups,
  createEmptySignalGroups,
  signalCategories,
} from "../../utils/signals";

import PhaseCard from "../../components/phases/PhaseCard/PhaseCard";
import { usePhasePlan } from "../../hooks/usePhasePlan";
import { useCheckIns } from "../../hooks/useCheckIns";

import type { PhaseId } from "../../types/phase";

import styles from "./CheckIns.module.css";

const phaseLabels = {
  green: "Stabiel",
  orange: "Ontregeld",
  red: "Meer ontregeld",
};

export default function CheckIns() {
  const { phases } = usePhasePlan();

  const {
    checkIns,
    addCheckIn,
    deleteCheckIn,
    clearHistory,
  } = useCheckIns();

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

  const signalGroups = currentPhase
  ? getSignalGroups(currentPhase)
  : createEmptySignalGroups();

  const visibleSignalCategories =
    signalCategories.filter(
      ({ id }) => signalGroups[id].length > 0
    );

  const canSave =
    selectedPhase !== null ||
    signals.length > 0 ||
    helpfulActions.length > 0 ||
    note.trim().length > 0;

  function selectPhase(id: PhaseId | null) {
    if (selectedPhase === id) return;

    setSelectedPhase(id);
    setSignals([]);
    setHelpfulActions([]);
    setFeedback("");
  }

  function toggleSignal(signal: string) {
    setSignals((previous) =>
      previous.includes(signal)
        ? previous.filter((item) => item !== signal)
        : [...previous, signal]
    );
  }

  function toggleHelpfulAction(action: string) {
    setHelpfulActions((previous) =>
      previous.includes(action)
        ? previous.filter((item) => item !== action)
        : [...previous, action]
    );
  }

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
      setFeedback("Je check-in is opgeslagen.");
    } else {
      setFeedback("Het opslaan is niet gelukt.");
    }
  }

  function handleDelete(id: string) {
    if (!window.confirm("Wil je deze check-in verwijderen?")) {
      return;
    }

    if (deleteCheckIn(id)) {
      setFeedback("Je check-in is verwijderd.");
    } else {
      setFeedback("Het verwijderen is niet gelukt.");
    }
  }

  function handleClearHistory() {
    const confirmed = window.confirm(
      "Wil je je volledige check-in geschiedenis verwijderen?"
    );

    if (!confirmed) return;

    if (clearHistory()) {
      setFeedback("Je geschiedenis is verwijderd.");
    } else {
      setFeedback("Het verwijderen is niet gelukt.");
    }
  }

  return (
    <div className={styles.page}>
      {/* Heading */}

      <header className={styles.header}>
        <h1>Even inchecken<span>.</span></h1>

        <p>
          Een moment om stil te staan bij hoe het
          met mij gaat, zonder verwachtingen.
        </p>
      </header>

      {/* Phase selection */}

      <section>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Hoe gaat het met mij?</h2>

            <p>
              Welke fase herken ik op dit moment?
            </p>
          </div>

          {selectedPhase && (
            <button
              className={styles.textButton}
              onClick={() => selectPhase(null)}
            >
              Geen fase kiezen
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
            <strong>Ik hoef dit niet alleen te doen.</strong>

            <p>
              Als ik mij niet veilig voel, vraag ik
              meteen hulp. Ik hoef mijn check-in
              niet eerst af te werken.
            </p>
          </div>

          <Link to="/help" className={styles.supportButton}>
            Ik heb hulp nodig
          </Link>
        </div>
      )}

      {/* Recognised signals and helpful actions */}

      {currentPhase && (
        <div className={styles.reflectionGrid}>
          <section className={styles.reflectionCard}>
            <div className={styles.cardIcon}>
              <Activity size={23} strokeWidth={1.7} />
            </div>

            <h2>Wat merk ik bij mezelf?</h2>

            <p>Welke signalen herken ik?</p>

            <div className={styles.signalGroups}>
              {visibleSignalCategories.map((category) => (
                <div
                  key={category.id}
                  className={styles.signalGroup}
                  data-category={category.id}
                >
                  <h3>{category.title}</h3>

                  <div className={styles.options}>
                    {signalGroups[category.id].map(
                      (signal, index) => (
                        <label
                          key={`${category.id}-${index}`}
                          className={styles.option}
                        >
                          <input
                            type="checkbox"
                            checked={signals.includes(signal)}
                            onChange={() => toggleSignal(signal)}
                          />

                          <span>{signal}</span>
                        </label>
                      )
                    )}
                  </div>
                </div>
              ))}

              {visibleSignalCategories.length === 0 && (
                <p>Ik heb nog geen signalen toegevoegd.</p>
              )}
            </div>
          </section>

          <section className={styles.reflectionCard}>
            <div className={styles.cardIcon}>
              <Sprout size={23} strokeWidth={1.7} />
            </div>

            <h2>Wat heeft mij geholpen?</h2>

            <p>Vul alleen in wat bij dit moment past.</p>

            <div className={styles.options}>
              {currentPhase.helpingActions.map(
                (action, index) => (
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
                )
              )}

              {currentPhase.helpingActions.length === 0 && (
                <p>Ik heb nog geen acties toegevoegd.</p>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Personal notes */}

      <section className={styles.reflectionCard}>
        <div className={styles.cardIcon}>
          <NotebookPen size={23} strokeWidth={1.7} />
        </div>

        <h2>Mijn persoonlijke notities</h2>

        <p>
          Wat wil ik onthouden of later bespreken?
          Dit mag ik ook leeg laten.
        </p>

        <textarea
          className={styles.textarea}
          aria-label="Mijn persoonlijke notities"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Vandaag merk ik..."
          maxLength={5000}
          rows={5}
        />

        <button
          className={styles.saveButton}
          onClick={handleSave}
          disabled={!canSave}
        >
          <Save size={18} />
          Check-in opslaan
        </button>
      </section>

      {feedback && (
        <p className={styles.feedback} role="status">
          {feedback}
        </p>
      )}

      {/* Check-in history */}

      <section className={styles.history}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Mijn eerdere check-ins</h2>

            <p>
              Een overzicht van momenten waarop ik
              heb stilgestaan bij mezelf.
            </p>
          </div>

          {checkIns.length > 0 && (
            <button
              className={styles.clearButton}
              onClick={handleClearHistory}
            >
              Geschiedenis wissen
            </button>
          )}
        </div>

        {checkIns.length === 0 ? (
          <div className={styles.emptyState}>
            <CalendarDays size={34} strokeWidth={1.4} />

            <h3>Nog geen check-ins</h3>

            <p>
              Ik kan hier iets bijhouden wanneer
              ik daar behoefte aan heb.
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
                      ).toLocaleString("nl-BE", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>

                    <span className={styles.phaseBadge}>
                      {entry.phase
                        ? phaseLabels[entry.phase]
                        : "Geen fase gekozen"}
                    </span>
                  </div>

                  <button
                    className={styles.deleteButton}
                    onClick={() => handleDelete(entry.id)}
                    aria-label="Verwijder deze check-in"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                {entry.signals.length > 0 && (
                  <div className={styles.historySection}>
                    <h4>Signalen</h4>

                    <ul>
                      {entry.signals.map((signal, index) => (
                        <li key={index}>{signal}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {entry.helpfulActions.length > 0 && (
                  <div className={styles.historySection}>
                    <h4>Wat heeft mij geholpen?</h4>

                    <ul>
                      {entry.helpfulActions.map(
                        (action, index) => (
                          <li key={index}>{action}</li>
                        )
                      )}
                    </ul>
                  </div>
                )}

                {entry.note && (
                  <div className={styles.historySection}>
                    <h4>Mijn notitie</h4>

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

      <p className={styles.privacyNote}>
        Mijn check-ins worden alleen opgeslagen
        in deze browser en worden niet automatisch
        met iemand gedeeld.
      </p>
    </div>
  );
}

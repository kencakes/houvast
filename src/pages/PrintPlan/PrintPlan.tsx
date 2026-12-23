
import { useState } from "react";
import { Link } from "react-router-dom";
import { Printer, ArrowLeft, Sparkles } from "lucide-react";

import { usePhasePlan } from "../../hooks/usePhasePlan";
import type { PhaseField } from "../../types/phase";
import PrintableSignals from "../../components/phases/PrintableSignals/PrintableSignals";

import styles from "./PrintPlan.module.css";

const sections: {
  field: PhaseField;
  title: string;
}[] = [
  {
    field: "signals",
    title: "Mijn signalen",
  },
  {
    field: "helpingActions",
    title: "Helpende acties — ik",
  },
  {
    field: "supportActions",
    title: "Helpende acties — mijn omgeving",
  },
  {
    field: "unhelpfulActions",
    title: "Niet helpende acties — ik",
  },
  {
    field: "unhelpfulSupportActions",
    title: "Niet helpende acties — mijn omgeving",
  },
];

export default function PrintPlan() {
  const { phases } = usePhasePlan();

  const [name, setName] = useState("");

  const date = new Date().toLocaleDateString("nl-BE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  function printPlan() {
    window.print();
  }

  return (
    <div className={styles.page}>
      {/* Preview controls */}

      <header className={styles.controls}>
        <Link to="/plan" className={styles.backLink}>
          <ArrowLeft size={18} />
          Terug naar mijn plan
        </Link>

        <div className={styles.controlHeader}>
          <div>
            <h1>Mijn plan op papier<span>.</span></h1>

            <p>
              Druk mijn signaleringsplan af of bewaar
              het als PDF.
            </p>
          </div>

          <button
            onClick={printPlan}
            className={styles.printButton}
          >
            <Printer size={19} />
            Afdrukken / PDF
          </button>
        </div>

        <label className={styles.nameField}>
          Naam op het document (optioneel)

          <input
            type="text"
            value={name}
            onChange={(event) =>
              setName(event.target.value)
            }
            placeholder="Mijn naam"
            maxLength={100}
          />
        </label>
      </header>

      {/* Print document */}

      <div className={styles.document}>
        {phases.map((phase) => (
          <section
            key={phase.id}
            className={styles.sheet}
            data-phase={phase.id}
          >
            <header className={styles.documentHeader}>
              <div className={styles.brand}>
                <Sparkles size={24} />

                <span>
                  houvast<span>.</span>
                </span>
              </div>

              <span className={styles.documentLabel}>
                Persoonlijk signaleringsplan
              </span>
            </header>

            <div className={styles.metadata}>
              {name.trim() && (
                <p>
                  <strong>Naam:</strong> {name.trim()}
                </p>
              )}

              <p>
                <strong>Afgedrukt op:</strong> {date}
              </p>
            </div>

            <div className={styles.phaseBanner}>
              <span className={styles.phaseNumber}>
                Fase {phase.number}
              </span>

              <h2>{phase.title}</h2>

              <p>{phase.description}</p>
            </div>

            {phase.id === "red" && (
              <div className={styles.supportNote}>
                Als ik mij niet veilig voel,
                vraag ik onmiddellijk hulp.
              </div>
            )}

            <div className={styles.sections}>
              {sections.map((section) => (
                <article
                  className={styles.section}
                  key={section.field}
                >
                  <h3>{section.title}</h3>

                  {section.field === "signals" ? (
                    <PrintableSignals phase={phase} />
                  ) : phase[section.field].length > 0 ? (
                    <ul>
                      {phase[section.field].map(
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
                    <p className={styles.empty}>
                      Nog niet ingevuld.
                    </p>
                  )}
                </article>
              ))}
            </div>

            <footer className={styles.documentFooter}>
              <span>Mijn signaleringsplan · Houvast</span>

              <span>
                Fase {phase.number} van {phases.length}
              </span>
            </footer>
          </section>
        ))}
      </div>
    </div>
  );
}

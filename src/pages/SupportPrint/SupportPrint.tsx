import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Printer,
  ArrowLeft,
  HeartHandshake,
} from "lucide-react";

import { usePhasePlan } from "../../hooks/usePhasePlan";
import { usePersonalSupport } from "../../hooks/usePersonalSupport";

import styles from "./SupportPrint.module.css";

export default function SupportPrint() {
  const { phases } = usePhasePlan();
  const { support } = usePersonalSupport();

  const [name, setName] = useState("");
  const [includeTriggers, setIncludeTriggers] =
    useState(false);

  const [includeGreen, setIncludeGreen] =
    useState(false);

  const visiblePhases = [...phases]
    .reverse()
    .filter(
      (phase) => includeGreen || phase.id !== "green"
    );

  const date = new Date().toLocaleDateString("nl-BE");

  return (
    <div className={styles.page}>
      {/* Preview controls */}

      <header className={styles.controls}>
        <Link to="/plan" className={styles.backLink}>
          <ArrowLeft size={18} />
          Terug naar mijn plan
        </Link>

        <h1>
          Voor mijn hulpverleners<span>.</span>
        </h1>

        <p>
          Een overzicht van mijn signalen en de
          ondersteuning die ik nodig heb.
        </p>

        <div className={styles.options}>
          <label className={styles.nameField}>
            Mijn naam (optioneel)

            <input
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="Mijn naam"
            />
          </label>

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={includeTriggers}
              onChange={(event) =>
                setIncludeTriggers(event.target.checked)
              }
            />
            Mijn persoonlijke triggers opnemen
          </label>

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={includeGreen}
              onChange={(event) =>
                setIncludeGreen(event.target.checked)
              }
            />
            Ook mijn groene fase opnemen
          </label>

          <button
            className={styles.printButton}
            onClick={() => window.print()}
          >
            <Printer size={19} />
            Afdrukken / opslaan als PDF
          </button>

          <p className={styles.privacy}>
            Controleer de inhoud voordat je dit
            overzicht deelt. Jij bepaalt welke
            persoonlijke informatie je wil tonen.
          </p>
        </div>
      </header>

      {/* Printable document */}

      <article className={styles.document}>
        <header className={styles.documentHeader}>
          <div className={styles.brand}>
            <HeartHandshake size={26} />
            houvast<span>.</span>
          </div>

          <span>Persoonlijk ondersteuningsoverzicht</span>
        </header>

        <div className={styles.metadata}>
          {name.trim() && (
            <p>
              <strong>Naam:</strong> {name.trim()}
            </p>
          )}

          <p>
            <strong>Datum:</strong> {date}
          </p>
        </div>

        <h2>Hoe kan je mij helpen?</h2>

        <div className={styles.emergencyNote}>
          Wanneer ik mij niet veilig voel, heb ik
          onmiddellijke ondersteuning nodig.
          Blijf bij mij en schakel professionele
          hulp in.
        </div>

        {/* Signalling phases */}

        <div className={styles.phases}>
          {visiblePhases.map((phase) => (
            <section
              className={styles.phase}
              key={phase.id}
              data-phase={phase.id}
            >
              <h3>
                Fase {phase.number} — {phase.title}
              </h3>

              <div className={styles.phaseContent}>
                <div>
                  <h4>Mijn signalen</h4>

                  {phase.signals.length ? (
                    <ul>
                      {phase.signals.map((signal, i) => (
                        <li key={i}>{signal}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>Nog niet ingevuld.</p>
                  )}
                </div>

                <div>
                  <h4>Wat anderen kunnen doen</h4>

                  {phase.supportActions.length ? (
                    <ul>
                      {phase.supportActions.map((action, i) => (
                        <li key={i}>{action}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>Nog niet ingevuld.</p>
                  )}
                </div>

                {!!phase.unhelpfulSupportActions.length && (
                  <div>
                    <h4>Wat anderen beter niet doen</h4>

                    <ul>
                      {phase.unhelpfulSupportActions.map(
                        (action, i) => (
                          <li key={i}>{action}</li>
                        )
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>

        {/* Personal support */}

        <section className={styles.personalSection}>
          <h3>Mijn grenzen en behoeften</h3>

          {support.boundaries.trim() && (
            <div className={styles.personalItem}>
              <h4>Mijn grenzen</h4>
              <p>{support.boundaries}</p>
            </div>
          )}

          {support.needs.trim() && (
            <div className={styles.personalItem}>
              <h4>Wat ik nodig heb</h4>
              <p>{support.needs}</p>
            </div>
          )}

          {support.avoid.trim() && (
            <div className={styles.personalItem}>
              <h4>Wat mij niet helpt</h4>
              <p>{support.avoid}</p>
            </div>
          )}

          {includeTriggers && support.triggers.trim() && (
            <div className={styles.personalItem}>
              <h4>Mijn triggers</h4>
              <p>{support.triggers}</p>
            </div>
          )}

          {!support.boundaries.trim() &&
            !support.needs.trim() &&
            !support.avoid.trim() &&
            !(includeTriggers && support.triggers.trim()) && (
              <p>Geen persoonlijke behoeften ingevuld.</p>
            )}
        </section>

        <footer className={styles.footer}>
          Houvast · Mijn persoonlijk signaleringsplan
        </footer>
      </article>
    </div>
  );
}
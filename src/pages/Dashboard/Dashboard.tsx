
import { useState } from "react";
import { Link } from "react-router-dom";

import {
  Sprout,
  Palette,
  Music2,
  PawPrint,
  Flower2,
  HeartHandshake,
} from "lucide-react";

import {
  getSignalGroups,
  signalCategories,
} from "../../utils/signals";

import PhaseCard from "../../components/phases/PhaseCard/PhaseCard";
import SmallMoments from "../../components/toolbox/SmallMoments/SmallMoments";

import { usePhasePlan } from "../../hooks/usePhasePlan";
import type { PhaseId } from "../../types/phase";

import styles from "./Dashboard.module.css";

const toolboxPreview = [
  { icon: Sprout, label: "Natuur" },
  { icon: Music2, label: "Muziek" },
  { icon: Palette, label: "Creativiteit" },
  { icon: PawPrint, label: "Dieren" },
];

export default function Dashboard() {
  const { phases } = usePhasePlan();

  const [selectedId, setSelectedId] =
    useState<PhaseId>("green");

  const selectedPhase =
    phases.find((phase) => phase.id === selectedId) ??
    phases[0];

  const signalGroups = getSignalGroups(selectedPhase);

  const visibleSignalCategories =
    signalCategories.filter(
      ({ id }) => signalGroups[id].length > 0
    );

  return (
    <div className={styles.dashboard}>
      {/* Hero banner */}

      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.heroLabel}>
            <span className={styles.heroDot} />
            Mijn veilige plek
          </span>

          <h1>
            Even stilstaan
            <br />
            bij mezelf<span>.</span>
          </h1>

          <p>
            Een plek om mijn signalen te herkennen,
            te ontdekken wat ik nodig heb en hulp
            te vragen als het lastig wordt.
          </p>

          <Link
            to="/plan"
            className={styles.primaryButton}
          >
            Bekijk mijn plan
          </Link>
        </div>

        <div
          className={styles.heroImage}
          role="img"
          aria-label="Een ijsvogel bij een rustig meer"
        />
      </section>

      {/* Phase selection */}

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>Mijn drie fases</h2>

            <p>
              Bekijk de fase die je wil leren herkennen.
            </p>
          </div>

          <Link
            to="/plan"
            className={styles.textLink}
          >
            Volledig plan
          </Link>
        </div>

        <div className={styles.phaseGrid}>
          {phases.map((phase) => (
            <PhaseCard
              key={phase.id}
              phase={phase}
              isSelected={phase.id === selectedId}
              onSelect={() => setSelectedId(phase.id)}
            />
          ))}
        </div>
      </section>

      {/* Signals and toolbox */}

      <div className={styles.bottomGrid}>
        {/* Selected phase overview */}

        <section
          className={styles.focusCard}
          data-phase={selectedPhase.id}
          aria-live="polite"
        >
          <span className={styles.cardLabel}>
            {selectedPhase.title}
          </span>

          {selectedId === "red" ? (
            <>
              <h2>Ik heb hulp nodig</h2>

              <p>
                Ik hoef dit niet alleen op te lossen.
                Als ik mij niet veilig voel, vraag ik
                onmiddellijk hulp.
              </p>

              <Link
                to="/help"
                className={styles.helpButton}
              >
                <HeartHandshake size={18} />
                Toon mijn hulpkaartje
              </Link>
            </>
          ) : (
            <>
              <h2>Wat merk ik bij mezelf?</h2>

              {visibleSignalCategories.length > 0 ? (
                <div className={styles.signalGroups}>
                  {visibleSignalCategories.map((category) => (
                    <div
                      key={category.id}
                      className={styles.signalGroup}
                      data-category={category.id}
                    >
                      <h3>{category.title}</h3>

                      <ul className={styles.signalList}>
                        {signalGroups[category.id]
                          .slice(0, 2)
                          .map((signal, index) => (
                            <li key={index}>{signal}</li>
                          ))}
                      </ul>

                      {signalGroups[category.id].length > 2 && (
                        <span className={styles.moreSignals}>
                          + {signalGroups[category.id].length - 2}
                          {" "}meer in mijn plan
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p>Nog geen signalen toegevoegd.</p>
              )}

              <Link
                to={`/plan?fase=${selectedId}`}
                className={styles.textLink}
              >
                Mijn signalen en acties
              </Link>
            </>
          )}
        </section>

        {/* Toolbox preview */}

        <section className={styles.toolboxCard}>
          <span className={styles.cardLabel}>
            <Flower2 size={18} />
            Mijn toolbox
          </span>

          <h2>Wat geeft me houvast?</h2>

          <p>
            Kleine dingen die ik kan proberen
            wanneer ik daar ruimte voor heb.
          </p>

          <div className={styles.toolboxGrid}>
            {toolboxPreview.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className={styles.toolboxItem}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </div>

          <Link
            to="/toolbox"
            className={styles.textLink}
          >
            Bekijk mijn toolbox
          </Link>
        </section>
      </div>

      {/* Personal moments gallery */}

      <SmallMoments />
    </div>
  );
}

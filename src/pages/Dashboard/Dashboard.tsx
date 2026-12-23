import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  Sprout,
  Palette,
  Music2,
  PawPrint,
  Flower2,
  HeartHandshake,
} from "lucide-react";

import PhaseCard from "../../components/phases/PhaseCard/PhaseCard";
import SmallMoments from "../../components/toolbox/SmallMoments/SmallMoments";

import { usePhasePlan } from "../../hooks/usePhasePlan";
import type { PhaseId } from "../../types/phase";

import styles from "./Dashboard.module.css";

const toolboxPreview = [
  { icon: Sprout, key: "nature" },
  { icon: Music2, key: "music" },
  { icon: Palette, key: "creativity" },
  { icon: PawPrint, key: "animals" },
];

export default function Dashboard() {
  const { t } = useTranslation();

  const { phases } = usePhasePlan();

  const [selectedId, setSelectedId] =
    useState<PhaseId>("green");

  const selectedPhase =
    phases.find((phase) => phase.id === selectedId) ??
    phases[0];

  return (
    <div className={styles.dashboard}>
      {/* Hero banner */}

      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.heroLabel}>
            <span className={styles.heroDot} />

            {t("dashboard.hero.label")}
          </span>

          <h1>
            {t("dashboard.hero.titleFirst")}
            <br />
            {t("dashboard.hero.titleSecond")}
            <span>.</span>
          </h1>

          <p>
            {t("dashboard.hero.description")}
          </p>

          <Link
            to="/plan"
            className={styles.primaryButton}
          >
            {t("dashboard.hero.button")}
          </Link>
        </div>

        <div
          className={styles.heroImage}
          role="img"
          aria-label={t("dashboard.hero.imageAlt")}
        />
      </section>

      {/* Phase selection */}

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <h2>
              {t("dashboard.phases.title")}
            </h2>

            <p>
              {t("dashboard.phases.description")}
            </p>
          </div>

          <Link
            to="/plan"
            className={styles.textLink}
          >
            {t("dashboard.phases.fullPlan")}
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
            {t(`phases.${selectedPhase.id}.title`)}
          </span>

          {selectedId === "red" ? (
            <>
              <h2>
                {t("dashboard.focus.helpTitle")}
              </h2>

              <p>
                {t("dashboard.focus.helpDescription")}
              </p>

              <Link
                to="/help"
                className={styles.helpButton}
              >
                <HeartHandshake size={18} />

                {t("dashboard.focus.helpButton")}
              </Link>
            </>
          ) : (
            <>
              <h2>
                {t("dashboard.focus.title")}
              </h2>

              {selectedPhase.signals.length > 0 ? (
                <ul className={styles.signalList}>
                  {selectedPhase.signals.map(
                    (signal, index) => (
                      <li key={`${signal}-${index}`}>
                        {signal}
                      </li>
                    )
                  )}
                </ul>
              ) : (
                <p>
                  {t("dashboard.focus.empty")}
                </p>
              )}

              <Link
                to={`/plan?fase=${selectedId}`}
                className={styles.textLink}
              >
                {t("dashboard.focus.button")}
              </Link>
            </>
          )}
        </section>

        {/* Toolbox preview */}

        <section className={styles.toolboxCard}>
          <span className={styles.cardLabel}>
            <Flower2 size={18} />

            {t("navigation.toolbox")}
          </span>

          <h2>
            {t("dashboard.toolbox.title")}
          </h2>

          <p>
            {t("dashboard.toolbox.description")}
          </p>

          <div className={styles.toolboxGrid}>
            {toolboxPreview.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.key}
                  className={styles.toolboxItem}
                >
                  <Icon size={19} />

                  <span>
                    {t(`dashboard.toolbox.${item.key}`)}
                  </span>
                </div>
              );
            })}
          </div>

          <Link
            to="/toolbox"
            className={styles.textLink}
          >
            {t("dashboard.toolbox.button")}
          </Link>
        </section>
      </div>

      {/* Personal moments gallery */}

      <SmallMoments />
    </div>
  );
}
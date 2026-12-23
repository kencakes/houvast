import {
  Sun,
  CloudSun,
  HeartHandshake,
} from "lucide-react";

import { useTranslation } from "react-i18next";

import type { Phase } from "../../../types/phase";
import styles from "./PhaseCard.module.css";

interface PhaseCardProps {
  phase: Phase;
  isSelected: boolean;
  onSelect: () => void;
}

const phaseIcons = {
  green: Sun,
  orange: CloudSun,
  red: HeartHandshake,
};

export default function PhaseCard({
  phase,
  isSelected,
  onSelect,
}: PhaseCardProps) {
  const { t } = useTranslation();

  const Icon = phaseIcons[phase.id];

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={onSelect}
      className={`${styles.card} ${styles[phase.id]} ${
        isSelected ? styles.selected : ""
      }`}
    >
      <div className={styles.cardHeader}>
        <div className={styles.icon}>
          <Icon size={24} strokeWidth={1.7} />
        </div>

        <span className={styles.phaseLabel}>
          <span className={styles.dot} />

          {t("phases.label", {
            number: phase.number,
          })}
        </span>
      </div>

      <div className={styles.cardContent}>
        <h3>
          {t(`phases.${phase.id}.title`)}
        </h3>

        <p>
          {t(`phases.${phase.id}.description`)}
        </p>
      </div>
    </button>
  );
}
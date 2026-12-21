
import { Sun, CloudSun, HeartHandshake } from "lucide-react";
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
          Fase {phase.number}
        </span>
      </div>

      <div className={styles.cardContent}>
        <h3>{phase.title}</h3>
        <p>{phase.description}</p>
      </div>
    </button>
  );
}

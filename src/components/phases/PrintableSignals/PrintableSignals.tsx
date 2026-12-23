import {
  getSignalGroups,
  signalCategories,
} from "../../../utils/signals";

import type { Phase } from "../../../types/phase";

import styles from "./PrintableSignals.module.css";

interface PrintableSignalsProps {
  phase: Phase;
}

export default function PrintableSignals({
  phase,
}: PrintableSignalsProps) {
  const groups = getSignalGroups(phase);

  const visibleCategories =
    signalCategories.filter(
      ({ id }) => groups[id].length > 0
    );

  if (visibleCategories.length === 0) {
    return (
      <p className={styles.empty}>
        Nog niet ingevuld.
      </p>
    );
  }

  return (
    <div className={styles.groups}>
      {visibleCategories.map((category) => (
        <div
          key={category.id}
          className={styles.group}
          data-category={category.id}
        >
          <h4>{category.title}</h4>

          <ul className={styles.list}>
            {groups[category.id].map(
              (signal, index) => (
                <li key={index}>{signal}</li>
              )
            )}
          </ul>
        </div>
      ))}
    </div>
  );
}
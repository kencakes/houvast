import {
  HeartPulse,
  Heart,
  Brain,
  UserRound,
  List,
} from "lucide-react";

import {
  signalCategories,
} from "../../../utils/signals";

import type {
  SignalCategory,
  SignalGroups,
} from "../../../types/phase";

import styles from "./SignalCategories.module.css";

const icons = {
  physical: HeartPulse,
  emotions: Heart,
  thoughts: Brain,
  behavior: UserRound,
  other: List,
};

interface SignalCategoriesProps {
  groups: SignalGroups;
  isEditing: boolean;
  onChange: (
    category: SignalCategory,
    value: string
  ) => void;
}

export default function SignalCategories({
  groups,
  isEditing,
  onChange,
}: SignalCategoriesProps) {
  const visibleCategories =
    signalCategories.filter(
      ({ id }) =>
        id !== "other" ||
        groups.other.length > 0
    );

  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <h2>Mijn signalen</h2>

        <p>Hoe herken ik deze fase bij mezelf?</p>
      </header>

      <div className={styles.grid}>
        {visibleCategories.map((category) => {
          const Icon = icons[category.id];
          const signals = groups[category.id];

          return (
            <article
              key={category.id}
              className={styles.card}
              data-category={category.id}
            >
              <div className={styles.icon}>
                <Icon size={25} strokeWidth={1.7} />
              </div>

              <h3>{category.title}</h3>
              <p>{category.description}</p>

              {isEditing ? (
                <textarea
                  aria-label={category.title}
                  value={signals.join("\n")}
                  onChange={(event) =>
                    onChange(
                      category.id,
                      event.target.value
                    )
                  }
                  placeholder="Schrijf één signaal per regel..."
                  rows={5}
                  className={styles.textarea}
                />
              ) : signals.length > 0 ? (
                <ul className={styles.list}>
                  {signals.map((signal, index) => (
                    <li key={index}>{signal}</li>
                  ))}
                </ul>
              ) : (
                <p className={styles.empty}>
                  Nog niet ingevuld.
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
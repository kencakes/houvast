import {
  HeartPulse,
  Heart,
  Brain,
  UserRound,
  List,
} from "lucide-react";

import { useTranslation } from "react-i18next";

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
  const { t } = useTranslation();

  const visibleCategories =
    signalCategories.filter(
      ({ id }) =>
        id !== "other" ||
        groups.other.length > 0
    );

  return (
    <section className={styles.section}>
      <header className={styles.header}>
        <h2>
          {t("plan.sections.signals.title")}
        </h2>

        <p>
          {t("plan.sections.signals.description")}
        </p>
      </header>

      <div className={styles.grid}>
        {visibleCategories.map((category) => {
          const Icon = icons[category.id];
          const signals = groups[category.id];

          const title = t(
            `signalCategories.${category.id}.title`,
            {
              defaultValue: category.title,
            }
          );

          const description = t(
            `signalCategories.${category.id}.description`,
            {
              defaultValue: category.description,
            }
          );

          return (
            <article
              key={category.id}
              className={styles.card}
              data-category={category.id}
            >
              <div className={styles.icon}>
                <Icon size={25} strokeWidth={1.7} />
              </div>

              <h3>{title}</h3>
              <p>{description}</p>

              {isEditing ? (
                <textarea
                  aria-label={title}
                  value={signals.join("\n")}
                  onChange={(event) =>
                    onChange(
                      category.id,
                      event.target.value
                    )
                  }
                  placeholder={t(
                    "signalCategories.placeholder"
                  )}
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
                  {t("plan.empty")}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
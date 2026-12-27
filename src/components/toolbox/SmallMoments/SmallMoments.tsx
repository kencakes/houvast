import { Link } from "react-router-dom";
import { Sparkles, Heart, Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useToolbox } from "../../../hooks/useToolbox";

import styles from "./SmallMoments.module.css";

export default function SmallMoments() {
  const { t } = useTranslation();
  const { items } = useToolbox();

  const moments = items
    .filter((item) => item.category === "joy")
    .slice(0, 4);

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.heading}>
            <Sparkles size={24} strokeWidth={1.6} />

            <h2>{t("toolbox.moments.title")}.</h2>
          </div>

          <p>{t("toolbox.moments.description")}</p>
        </div>

        {moments.length > 0 && (
          <Link
            to="/toolbox?category=joy"
            className={styles.textLink}
          >
            {t("toolbox.moments.button")}
          </Link>
        )}
      </div>

      {moments.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <Heart size={30} strokeWidth={1.5} />
          </div>

          <div className={styles.emptyContent}>
            <h3>
              {t("toolbox.moments.emptyTitle")}
            </h3>

            <p>
              {t("toolbox.moments.emptyDescription")}
            </p>
          </div>

          <Link
            to="/toolbox?category=joy"
            className={styles.emptyLink}
          >
            <Plus size={18} />
            {t("toolbox.moments.add")}
          </Link>
        </div>
      ) : (
        <div className={styles.grid}>
          {moments.map((moment) => (
            <article
              key={moment.id}
              className={styles.card}
            >
              <div className={styles.visual}>
                {moment.image ? (
                  <img
                    src={moment.image}
                    alt={moment.title}
                    loading="lazy"
                  />
                ) : (
                  <div className={styles.placeholder}>
                    <Heart
                      size={40}
                      strokeWidth={1.3}
                    />
                  </div>
                )}
              </div>

              <div className={styles.cardContent}>
                <h3>{moment.title}</h3>

                {moment.description && (
                  <p>{moment.description}</p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

import { Link } from "react-router-dom";
import { Sparkles, Heart } from "lucide-react";

import { useToolbox } from "../../../hooks/useToolbox";

import styles from "./SmallMoments.module.css";

export default function SmallMoments() {
  const { items } = useToolbox();

  const moments = items
    .filter((item) => item.category === "joy")
    .sort(
      (a, b) => Number(Boolean(b.custom)) -
        Number(Boolean(a.custom))
    )
    .slice(0, 4);

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.heading}>
            <Sparkles size={24} strokeWidth={1.6} />
            <h2>Mijn kleine gelukjes.</h2>
          </div>

          <p>
            Een plekje voor de kleine dingen
            die bij mij horen.
          </p>
        </div>

        <Link
          to="/toolbox?category=joy"
          className={styles.textLink}
        >
          Bekijk mijn gelukjes
        </Link>
      </div>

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
              <p>{moment.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

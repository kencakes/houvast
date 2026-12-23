import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  Printer,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

import { usePhasePlan } from "../../hooks/usePhasePlan";

import type {
  PhaseField,
} from "../../types/phase";

import PrintableSignals from "../../components/phases/PrintableSignals/PrintableSignals";

import styles from "./PrintPlan.module.css";

const sections: PhaseField[] = [
  "signals",
  "helpingActions",
  "supportActions",
  "unhelpfulActions",
  "unhelpfulSupportActions",
];

export default function PrintPlan() {
  const { t } = useTranslation();

  const { phases, language } = usePhasePlan();

  const [name, setName] = useState("");

  const locale =
    language === "en" ? "en-GB" : "nl-BE";

  const date = new Date().toLocaleDateString(
    locale,
    {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );

  function printPlan() {
    window.print();
  }

  return (
    <div className={styles.page}>
      {/* Preview controls */}

      <header className={styles.controls}>
        <Link
          to="/plan"
          className={styles.backLink}
        >
          <ArrowLeft size={18} />

          {t("printPlan.back")}
        </Link>

        <div className={styles.controlHeader}>
          <div>
            <h1>
              {t("printPlan.title")}
              <span>.</span>
            </h1>

            <p>
              {t("printPlan.description")}
            </p>
          </div>

          <button
            onClick={printPlan}
            className={styles.printButton}
          >
            <Printer size={19} />

            {t("printPlan.print")}
          </button>
        </div>

        <label className={styles.nameField}>
          {t("printPlan.nameLabel")}

          <input
            type="text"
            value={name}
            onChange={(event) =>
              setName(event.target.value)
            }
            placeholder={t(
              "printPlan.namePlaceholder"
            )}
            maxLength={100}
          />
        </label>
      </header>

      {/* Print document */}

      <div className={styles.document}>
        {phases.map((phase) => (
          <section
            key={phase.id}
            className={styles.sheet}
            data-phase={phase.id}
          >
            {/* Document header */}

            <header className={styles.documentHeader}>
              <div className={styles.brand}>
                <Sparkles size={24} />

                <span>
                  houvast<span>.</span>
                </span>
              </div>

              <span className={styles.documentLabel}>
                {t("printPlan.documentLabel")}
              </span>
            </header>

            {/* Personal information */}

            <div className={styles.metadata}>
              {name.trim() && (
                <p>
                  <strong>
                    {t("printPlan.name")}:
                  </strong>{" "}
                  {name.trim()}
                </p>
              )}

              <p>
                <strong>
                  {t("printPlan.printedOn")}:
                </strong>{" "}
                {date}
              </p>
            </div>

            {/* Phase banner */}

            <div className={styles.phaseBanner}>
              <span className={styles.phaseNumber}>
                {t("phases.label", {
                  number: phase.number,
                })}
              </span>

              <h2>
                {t(`phases.${phase.id}.title`)}
              </h2>

              <p>
                {t(`phases.${phase.id}.description`)}
              </p>
            </div>

            {/* Support information */}

            {phase.id === "red" && (
              <div className={styles.supportNote}>
                {t("printPlan.supportNote")}
              </div>
            )}

            {/* Phase details */}

            <div className={styles.sections}>
              {sections.map((field) => (
                <article
                  className={styles.section}
                  key={field}
                >
                  <h3>
                    {t(`printPlan.sections.${field}`)}
                  </h3>

                  {field === "signals" ? (
                    <PrintableSignals phase={phase} />
                  ) : phase[field].length > 0 ? (
                    <ul>
                      {phase[field].map(
                        (item, index) => (
                          <li
                            key={`${field}-${index}`}
                          >
                            {item}
                          </li>
                        )
                      )}
                    </ul>
                  ) : (
                    <p className={styles.empty}>
                      {t("plan.empty")}
                    </p>
                  )}
                </article>
              ))}
            </div>

            {/* Document footer */}

            <footer className={styles.documentFooter}>
              <span>
                {t("printPlan.footer")}
              </span>

              <span>
                {t("printPlan.pageNumber", {
                  number: phase.number,
                  total: phases.length,
                })}
              </span>
            </footer>
          </section>
        ))}
      </div>
    </div>
  );
}
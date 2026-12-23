import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  Printer,
  ArrowLeft,
  HeartHandshake,
} from "lucide-react";

import { usePhasePlan } from "../../hooks/usePhasePlan";

import {
  usePersonalSupport,
} from "../../hooks/usePersonalSupport";

import PrintableSignals from "../../components/phases/PrintableSignals/PrintableSignals";

import styles from "./SupportPrint.module.css";

export default function SupportPrint() {
  const { t } = useTranslation();

  const { phases, language } = usePhasePlan();
  const { support } = usePersonalSupport();

  const [name, setName] = useState("");

  const [includeTriggers, setIncludeTriggers] =
    useState(false);

  const [includeGreen, setIncludeGreen] =
    useState(false);

  const visiblePhases = [...phases]
    .reverse()
    .filter(
      (phase) =>
        includeGreen || phase.id !== "green"
    );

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

        <h1>
          {t("supportPrint.title")}
          <span>.</span>
        </h1>

        <p>
          {t("supportPrint.description")}
        </p>

        {/* Document options */}

        <div className={styles.options}>
          <label className={styles.nameField}>
            {t("supportPrint.nameLabel")}

            <input
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder={t(
                "printPlan.namePlaceholder"
              )}
            />
          </label>

          {/* Include personal triggers */}

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={includeTriggers}
              onChange={(event) =>
                setIncludeTriggers(
                  event.target.checked
                )
              }
            />

            {t("supportPrint.includeTriggers")}
          </label>

          {/* Include green phase */}

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={includeGreen}
              onChange={(event) =>
                setIncludeGreen(event.target.checked)
              }
            />

            {t("supportPrint.includeGreen")}
          </label>

          {/* Print button */}

          <button
            className={styles.printButton}
            onClick={() => window.print()}
          >
            <Printer size={19} />

            {t("supportPrint.print")}
          </button>

          <p className={styles.privacy}>
            {t("supportPrint.privacy")}
          </p>
        </div>
      </header>

      {/* Printable document */}

      <article className={styles.document}>
        <header className={styles.documentHeader}>
          <div className={styles.brand}>
            <HeartHandshake size={26} />

            houvast<span>.</span>
          </div>

          <span>
            {t("supportPrint.documentLabel")}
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
              {t("printPlan.date")}:
            </strong>{" "}
            {date}
          </p>
        </div>

        <h2>
          {t("supportPrint.heading")}
        </h2>

        <div className={styles.emergencyNote}>
          {t("supportPrint.emergencyNote")}
        </div>

        {/* Signalling phases */}

        <div className={styles.phases}>
          {visiblePhases.map((phase) => (
            <section
              className={styles.phase}
              key={phase.id}
              data-phase={phase.id}
            >
              <h3>
                {t("phases.label", {
                  number: phase.number,
                })}{" "}
                — {t(`phases.${phase.id}.title`)}
              </h3>

              <div className={styles.phaseContent}>
                {/* Warning signs */}

                <div>
                  <h4>
                    {t("plan.sections.signals.title")}
                  </h4>

                  <PrintableSignals phase={phase} />
                </div>

                {/* Helpful support actions */}

                <div>
                  <h4>
                    {t("supportPrint.supportActions")}
                  </h4>

                  {phase.supportActions.length ? (
                    <ul>
                      {phase.supportActions.map(
                        (action, i) => (
                          <li key={i}>{action}</li>
                        )
                      )}
                    </ul>
                  ) : (
                    <p>
                      {t("plan.empty")}
                    </p>
                  )}
                </div>

                {/* Unhelpful support actions */}

                {!!phase.unhelpfulSupportActions.length && (
                  <div>
                    <h4>
                      {t(
                        "supportPrint.unhelpfulActions"
                      )}
                    </h4>

                    <ul>
                      {phase.unhelpfulSupportActions.map(
                        (action, i) => (
                          <li key={i}>{action}</li>
                        )
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>

        {/* Personal support */}

        <section className={styles.personalSection}>
          <h3>
            {t("personalSupport.title")}
          </h3>

          {/* Boundaries */}

          {support.boundaries.trim() && (
            <div className={styles.personalItem}>
              <h4>
                {t(
                  "personalSupport.fields.boundaries.title"
                )}
              </h4>

              <p>{support.boundaries}</p>
            </div>
          )}

          {/* Needs */}

          {support.needs.trim() && (
            <div className={styles.personalItem}>
              <h4>
                {t(
                  "personalSupport.fields.needs.title"
                )}
              </h4>

              <p>{support.needs}</p>
            </div>
          )}

          {/* What to avoid */}

          {support.avoid.trim() && (
            <div className={styles.personalItem}>
              <h4>
                {t("supportPrint.avoid")}
              </h4>

              <p>{support.avoid}</p>
            </div>
          )}

          {/* Optional triggers */}

          {includeTriggers &&
            support.triggers.trim() && (
              <div className={styles.personalItem}>
                <h4>
                  {t("supportPrint.triggers")}
                </h4>

                <p>{support.triggers}</p>
              </div>
            )}

          {/* Empty state */}

          {!support.boundaries.trim() &&
            !support.needs.trim() &&
            !support.avoid.trim() &&
            !(
              includeTriggers &&
              support.triggers.trim()
            ) && (
              <p>
                {t("supportPrint.empty")}
              </p>
            )}
        </section>

        {/* Document footer */}

        <footer className={styles.footer}>
          {t("supportPrint.footer")}
        </footer>
      </article>
    </div>
  );
}
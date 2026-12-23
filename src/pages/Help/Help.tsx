import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  HeartHandshake,
  Maximize,
  Users,
  MessageSquareText,
  Shield,
  Phone,
  Download,
  WifiOff,
} from "lucide-react";

import {
  MessageDialog,
} from "../../components/communication/MessageDisplay/MessageDisplay";

import {
  helpCard as defaultHelpCard,
} from "../../data/communication";

import EmergencyContacts from "../../components/support/EmergencyContacts/EmergencyContacts";

import PersonalSupport from "../../components/support/PersonalSupport/PersonalSupport";

import styles from "./Help.module.css";

export default function Help() {
  const { t, i18n } = useTranslation();

  const offlineFile =
    i18n.resolvedLanguage === "en"
      ? "noodkaart-en.html"
      : "noodkaart.html";

  const offlineCardUrl =
    `${import.meta.env.BASE_URL}${offlineFile}`;

  const [showCard, setShowCard] = useState(false);

  /* Translate emergency communication card */

  const helpCard = {
    ...defaultHelpCard,

    title: t("communication.cards.urgent-help.title", {
      defaultValue: defaultHelpCard.title,
    }),

    message: t(
      "communication.cards.urgent-help.message",
      {
        defaultValue: defaultHelpCard.message,
      }
    ),
  };

  return (
    <section className={styles.page}>
      {/* Page heading */}

      <header className={styles.header}>
        <h1>
          {t("help.title")}
          <span>.</span>
        </h1>

        <p>
          {t("help.description")}
        </p>
      </header>

      {/* Emergency communication card */}

      <article className={styles.helpCard}>
        <div className={styles.cardIcon}>
          <HeartHandshake size={32} />
        </div>

        <h2>{helpCard.message}</h2>

        <button
          className={styles.primaryButton}
          onClick={() => setShowCard(true)}
        >
          <Maximize size={20} />

          {t("help.card.show")}
        </button>

        <p className={styles.disclaimer}>
          {t("help.card.disclaimer")}
        </p>
      </article>

      {/* Immediate steps */}

      <section className={styles.stepsCard}>
        <h2>{t("help.steps.title")}</h2>

        <div className={styles.steps}>
          <article className={styles.step}>
            <div className={styles.stepIcon}>
              <Users size={24} />
            </div>

            <div>
              <h3>
                {t("help.steps.findSomeone.title")}
              </h3>

              <p>
                {t("help.steps.findSomeone.description")}
              </p>
            </div>
          </article>

          <article className={styles.step}>
            <div className={styles.stepIcon}>
              <MessageSquareText size={24} />
            </div>

            <div>
              <h3>
                {t("help.steps.showCard.title")}
              </h3>

              <p>
                {t("help.steps.showCard.description")}
              </p>
            </div>
          </article>

          <article className={styles.step}>
            <div className={styles.stepIcon}>
              <Shield size={24} />
            </div>

            <div>
              <h3>
                {t("help.steps.safety.title")}
              </h3>

              <p>
                {t("help.steps.safety.description")}
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Emergency contacts */}

      <EmergencyContacts />

      {/* Immediate danger */}

      <section className={styles.emergencyCard}>
        <h3>
          {t("help.emergency.title")}
        </h3>

        <p>
          {t("help.emergency.description")}
        </p>

        <a
          href="tel:112"
          className={styles.emergencyButton}
        >
          <Phone size={20} />

          {t("help.emergency.call")}
        </a>
      </section>

      {/* Personal boundaries and needs */}

      <PersonalSupport quickMode />

      {/* Care team version */}

      <Link
        to="/support/print"
        className={styles.primaryButton}
      >
        {t("help.supportVersion")}
      </Link>

      {/* Offline emergency card */}

      <section className={styles.offlineCard}>
        <div className={styles.offlineIcon}>
          <WifiOff size={25} />
        </div>

        <h2>
          {t("help.offline.title")}
        </h2>

        <p>
          {t("help.offline.description")}
        </p>

        <a
          href={offlineCardUrl}
          download={`houvast-${offlineFile}`}
          className={styles.primaryButton}
        >
          <Download size={18} />

          {t("help.offline.download")}
        </a>

        <a
          href={offlineCardUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.offlineLink}
        >
          {t("help.offline.view")}
        </a>
      </section>

      {/* Full-screen emergency card */}

      {showCard && (
        <MessageDialog
          card={helpCard}
          onClose={() => setShowCard(false)}
        />
      )}
    </section>
  );
}
import { useState } from "react";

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

import { helpCard } from "../../data/communication";
import styles from "./Help.module.css";
import EmergencyContacts from "../../components/support/EmergencyContacts/EmergencyContacts";
import PersonalSupport from "../../components/support/PersonalSupport/PersonalSupport";
import { Link } from "react-router-dom";

export default function Help() {
  const [showCard, setShowCard] = useState(false);

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <h1>
          Ik heb nu hulp nodig<span>.</span>
        </h1>

        <p>Je hoeft niet eerst alles uit te leggen.</p>
      </header>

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
          Toon hulpkaartje groot
        </button>

        <p className={styles.disclaimer}>
          Toon dit kaartje aan iemand.
          Er wordt geen automatische melding verstuurd.
        </p>
      </article>

      <section className={styles.stepsCard}>
        <h2>Wat doe ik nu?</h2>

        <div className={styles.steps}>
          <article className={styles.step}>
            <div className={styles.stepIcon}>
              <Users size={24} />
            </div>

            <div>
              <h3>Zoek onmiddellijk iemand op.</h3>

              <p>
                Ga naar de verpleging of iemand die
                je vertrouwt. Blijf bij iemand wanneer
                je je niet veilig voelt.
              </p>
            </div>
          </article>

          <article className={styles.step}>
            <div className={styles.stepIcon}>
              <MessageSquareText size={24} />
            </div>

            <div>
              <h3>Toon mijn hulpkaartje.</h3>

              <p>
                Vraag iemand om bij je te blijven en
                professionele hulp in te schakelen.
                Je hoeft niet alles uit te leggen.
              </p>
            </div>
          </article>

          <article className={styles.step}>
            <div className={styles.stepIcon}>
              <Shield size={24} />
            </div>

            <div>
              <h3>Vraag hulp om veilig te blijven.</h3>

              <p>
                Laat iemand je helpen om je omgeving
                veilig te maken.
              </p>
            </div>
          </article>
        </div>
      </section>

      <EmergencyContacts/>

      <section className={styles.emergencyCard}>
        <h3>Onmiddellijk gevaar?</h3>

        <p>
          Roep op de afdeling onmiddellijk de
          verpleging erbij. Bel 112 bij acuut gevaar
          of een medische noodsituatie als je geen
          directe hulp ter plaatse krijgt.
        </p>

        <a
          href="tel:112"
          className={styles.emergencyButton}
        >
          <Phone size={20} />
          Bel 112
        </a>
      </section>

      <PersonalSupport quickMode />
      
      <Link
        to="/support/print"
        className={styles.primaryButton}
      >
        Bekijk mijn hulpverlenersversie
      </Link>

      <section className={styles.offlineCard}>
        <div className={styles.offlineIcon}>
            <WifiOff size={25} />
        </div>

        <h2>Ook zonder internet.</h2>

        <p>
            Bewaar mijn noodkaart op mijn toestel,
            zodat ik hem ook zonder internet kan tonen.
        </p>

        <a
            href={`${import.meta.env.BASE_URL}noodkaart.html`}
            download="houvast-noodkaart.html"
            className={styles.primaryButton}
        >
            <Download size={18} />
            Download noodkaart
        </a>

        <a
            href={`${import.meta.env.BASE_URL}noodkaart.html`}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.offlineLink}
        >
            Bekijk noodkaart
        </a>
        </section>

      {showCard && (
        <MessageDialog
          card={helpCard}
          onClose={() => setShowCard(false)}
        />
      )}
    </section>
  );
}
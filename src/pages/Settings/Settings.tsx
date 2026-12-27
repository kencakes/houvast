import { useTranslation } from "react-i18next";

import DataBackup from "../../components/settings/DataBackup/DataBackup";

import styles from "./Settings.module.css";

export default function Settings() {
  const { t } = useTranslation();

  return (
    <section className={styles.page}>
      <header className={styles.header}>
        <h1>
          {t("settings.title")}
          <span>.</span>
        </h1>

        <p>{t("settings.description")}</p>
      </header>

      <DataBackup />
    </section>
  );
}
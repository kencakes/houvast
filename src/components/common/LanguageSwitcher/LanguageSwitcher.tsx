import { useEffect } from "react";
import { Globe } from "lucide-react";
import { useTranslation } from "react-i18next";

import styles from "./LanguageSwitcher.module.css";

type Language = "nl" | "en";

interface LanguageSwitcherProps {
  variant?: "light" | "dark";
}

export default function LanguageSwitcher({
  variant = "light",
}: LanguageSwitcherProps) {
  const { t, i18n } = useTranslation();

  const currentLanguage: Language =
    i18n.resolvedLanguage === "en" ? "en" : "nl";

  useEffect(() => {
    document.documentElement.lang =
        currentLanguage === "en" ? "en-GB" : "nl-BE";

    document.title = `Houvast — ${t("app.subtitle")}`;

    try {
        localStorage.setItem(
        "houvast-language",
        currentLanguage
        );
    } catch {
        // Language switching still works without storage.
    }
    }, [currentLanguage, t]);

  function changeLanguage(language: Language) {
    void i18n.changeLanguage(language);
  }

  return (
    <div
      className={`${styles.switcher} ${styles[variant]}`}
      role="group"
      aria-label={t("language.label")}
    >
      <Globe
        size={18}
        className={styles.icon}
        aria-hidden="true"
      />

      <div className={styles.options}>
        <button
          type="button"
          className={`${styles.option} ${
            currentLanguage === "nl" ? styles.active : ""
          }`}
          aria-pressed={currentLanguage === "nl"}
          aria-label={t("language.dutch")}
          onClick={() => changeLanguage("nl")}
        >
          NL
        </button>

        <button
          type="button"
          className={`${styles.option} ${
            currentLanguage === "en" ? styles.active : ""
          }`}
          aria-pressed={currentLanguage === "en"}
          aria-label={t("language.english")}
          onClick={() => changeLanguage("en")}
        >
          EN
        </button>
      </div>
    </div>
  );
}
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import nl from "./locales/nl.json";
import en from "./locales/en.json";

const savedLanguage = localStorage.getItem("houvast-language");

void i18n.use(initReactI18next).init({
  resources: {
    nl: {
      translation: nl,
    },
    en: {
      translation: en,
    },
  },

  lng: savedLanguage === "en" ? "en" : "nl",

  fallbackLng: "nl",

  supportedLngs: ["nl", "en"],

  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
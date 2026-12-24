import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useRegisterSW } from "virtual:pwa-register/react";

import { RefreshCw } from "lucide-react";

import styles from "./PWAUpdateNotice.module.css";

export default function PWAUpdateNotice() {
  const { t } = useTranslation();

  const [dismissed, setDismissed] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [failed, setFailed] = useState(false);

  const registrationRef =
    useRef<ServiceWorkerRegistration | null>(null);

  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: true,

    onRegisteredSW(_swUrl, registration) {
      registrationRef.current =
        registration ?? null;
    },

    onRegisterError(error) {
      console.error(
        "Service worker registration failed:",
        error
      );
    },
  });

  /* Check for updates when returning to the app */

  useEffect(() => {
    function checkForUpdate() {
      const registration = registrationRef.current;

      if (
        !navigator.onLine ||
        document.visibilityState !== "visible" ||
        !registration ||
        registration.installing ||
        registration.waiting
      ) {
        return;
      }

      void registration.update().catch(() => {
        // The app remains usable when offline.
      });
    }

    document.addEventListener(
      "visibilitychange",
      checkForUpdate
    );

    window.addEventListener(
      "online",
      checkForUpdate
    );

    const interval = window.setInterval(
      checkForUpdate,
      15 * 60 * 1000
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        checkForUpdate
      );

      window.removeEventListener(
        "online",
        checkForUpdate
      );

      window.clearInterval(interval);
    };
  }, []);

  /* Apply the update only when requested */

  async function handleUpdate() {
    const confirmed = window.confirm(
      t("pwa.confirm")
    );

    if (!confirmed) return;

    setUpdating(true);
    setFailed(false);

    try {
      await updateServiceWorker(true);
    } catch {
      setFailed(true);
    } finally {
      setUpdating(false);
    }
  }

  if (!needRefresh) return null;

  /* Compact version after choosing Later */

  if (dismissed) {
    return (
      <div className={styles.compact}>
        <button
          type="button"
          className={styles.compactButton}
          onClick={() => setDismissed(false)}
        >
          <RefreshCw size={16} />

          {t("pwa.title")}
        </button>
      </div>
    );
  }

  return (
    <section
      className={styles.notice}
      aria-label={t("pwa.title")}
      aria-live="polite"
    >
      <div className={styles.content}>
        <div className={styles.icon}>
          <RefreshCw size={22} />
        </div>

        <div className={styles.text}>
          <h3>{t("pwa.title")}</h3>

          <p>{t("pwa.description")}</p>

          {failed && (
            <p className={styles.error}>
              {t("pwa.failed")}
            </p>
          )}
        </div>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={() => setDismissed(true)}
          disabled={updating}
        >
          {t("pwa.later")}
        </button>

        <button
          type="button"
          className={styles.primaryButton}
          onClick={handleUpdate}
          disabled={updating}
        >
          {updating
            ? t("pwa.updating")
            : t("pwa.update")}
        </button>
      </div>
    </section>
  );
}
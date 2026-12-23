import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  HeartHandshake,
  MessageSquareText,
  Cloud,
  Users,
  Shield,
  Copy,
  Check,
  X,
} from "lucide-react";

import type {
  CommunicationCard,
} from "../../../types/communication";

import styles from "./MessageDisplay.module.css";

const toneIcons = {
  urgent: HeartHandshake,
  calm: MessageSquareText,
  overwhelmed: Cloud,
  connection: Users,
  boundaries: Shield,
};

interface MessageDisplayProps {
  card: CommunicationCard;
}

export default function MessageDisplay({
  card,
}: MessageDisplayProps) {
  const { t } = useTranslation();

  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState("");

  const Icon = toneIcons[card.tone];

  /* Copy message */

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(card.message);

      setCopied(true);

      setFeedback(
        "communication.display.copySuccess"
      );
    } catch {
      setCopied(false);

      setFeedback(
        "communication.display.copyFailed"
      );
    }
  }

  return (
    <article
      className={styles.display}
      data-tone={card.tone}
    >
      {/* Card icon */}

      <div className={styles.icon}>
        <Icon size={34} strokeWidth={1.6} />
      </div>

      {/* Card title */}

      <p className={styles.label}>
        {card.title}
      </p>

      {/* Main message */}

      <h2 className={styles.message}>
        {card.message}
      </h2>

      {/* Copy button */}

      <button
        className={styles.copyButton}
        onClick={copyMessage}
      >
        {copied ? (
          <Check size={18} />
        ) : (
          <Copy size={18} />
        )}

        {copied
          ? t("communication.display.copied")
          : t("communication.display.copy")}
      </button>

      {/* Copy feedback */}

      {feedback && (
        <p
          className={styles.feedback}
          role="status"
        >
          {t(feedback)}
        </p>
      )}

      {/* Disclaimer */}

      <p className={styles.disclaimer}>
        {t("communication.display.disclaimer")}
      </p>

      {/* Urgent support */}

      {card.tone === "urgent" && (
        <p className={styles.urgentNote}>
          {t("communication.display.urgentNote")}
        </p>
      )}
    </article>
  );
}

interface MessageDialogProps {
  card: CommunicationCard;
  onClose: () => void;
}

export function MessageDialog({
  card,
  onClose,
}: MessageDialogProps) {
  const { t } = useTranslation();

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label={t(
        "communication.display.label"
      )}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      {/* Close button */}

      <button
        className={styles.closeButton}
        onClick={onClose}
        aria-label={t(
          "communication.display.close"
        )}
      >
        <X size={24} />
      </button>

      <MessageDisplay card={card} />
    </dialog>
  );
}
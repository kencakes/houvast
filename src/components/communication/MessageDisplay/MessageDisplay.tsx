
import { useEffect, useRef, useState } from "react";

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

import type { CommunicationCard } from "../../../types/communication";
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
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState("");

  const Icon = toneIcons[card.tone];

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(card.message);

      setCopied(true);
      setFeedback("Tekst gekopieerd.");
    } catch {
      setFeedback(
        "Kopiëren is niet gelukt. Je kan de tekst selecteren of het kaartje tonen."
      );
    }
  }

  return (
    <article
      className={styles.display}
      data-tone={card.tone}
    >
      <div className={styles.icon}>
        <Icon size={34} strokeWidth={1.6} />
      </div>

      <p className={styles.label}>{card.title}</p>

      <h2 className={styles.message}>
        {card.message}
      </h2>

      <button
        className={styles.copyButton}
        onClick={copyMessage}
      >
        {copied ? <Check size={18} /> : <Copy size={18} />}

        {copied ? "Gekopieerd" : "Kopieer tekst"}
      </button>

      {feedback && (
        <p className={styles.feedback} role="status">
          {feedback}
        </p>
      )}

      <p className={styles.disclaimer}>
        Dit kaartje wordt niet automatisch verstuurd.
        Je kan het rechtstreeks aan iemand tonen.
      </p>

      {card.tone === "urgent" && (
        <p className={styles.urgentNote}>
          Als ik mij niet veilig voel, vraag ik
          onmiddellijk iemand om bij mij te blijven
          en professionele hulp in te schakelen.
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
  const dialogRef = useRef<HTMLDialogElement>(null);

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
      aria-label="Communicatiekaartje"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <button
        className={styles.closeButton}
        onClick={onClose}
        aria-label="Sluit kaartje"
      >
        <X size={24} />
      </button>

      <MessageDisplay card={card} />
    </dialog>
  );
}

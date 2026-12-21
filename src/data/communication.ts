
import type {
  CommunicationCard,
  CommunicationTone,
} from "../types/communication";

export const tones: Record<CommunicationTone, string> = {
  urgent: "Hulp nodig",
  calm: "Communicatie",
  overwhelmed: "Overweldigd",
  connection: "Verbinding",
  boundaries: "Grenzen",
};

export const helpCard: CommunicationCard = {
  id: "urgent-help",
  title: "Ik heb hulp nodig",
  message:
    "Ik voel me momenteel niet veilig bij mezelf. " +
    "Ik vind het moeilijk om hierover te praten, " +
    "maar ik heb nu hulp nodig. Kan je bij mij blijven?",
  tone: "urgent",
};

export const defaultCommunicationCards: CommunicationCard[] = [
  helpCard,

  {
    id: "cannot-speak",
    title: "Praten lukt niet",
    message:
      "Ik wil graag iets vertellen, maar ik krijg de " +
      "woorden er niet uit. Mag ik het opschrijven " +
      "of laten zien?",
    tone: "calm",
  },

  {
    id: "overwhelmed",
    title: "Het is te veel",
    message:
      "Ik voel me overweldigd. Kan je even rustig " +
      "bij mij blijven en mij niet te veel vragen " +
      "tegelijk stellen?",
    tone: "overwhelmed",
  },

  {
    id: "stay-with-me",
    title: "Even samen zijn",
    message:
      "Ik hoef op dit moment geen oplossingen. " +
      "Het zou mij helpen als je gewoon even " +
      "bij mij blijft.",
    tone: "connection",
  },

  {
    id: "space",
    title: "Ik heb ruimte nodig",
    message:
      "Ik voel me gespannen en heb even rust nodig. " +
      "Kan je rekening houden met mijn persoonlijke " +
      "ruimte en eerst vragen voor je me aanraakt?",
    tone: "boundaries",
  },

  {
    id: "listen",
    title: "Luister even naar mij",
    message:
      "Ik wil graag vertellen hoe ik mij voel. " +
      "Ik hoef niet onmiddellijk advies of " +
      "oplossingen, maar zou graag gehoord worden.",
    tone: "connection",
  },

  {
    id: "need-time",
    title: "Geef mij even tijd",
    message:
      "Ik probeer mijn gedachten onder woorden " +
      "te brengen. Kan je mij wat tijd geven " +
      "zonder mij onder druk te zetten?",
    tone: "calm",
  },

  {
    id: "check-on-me",
    title: "Kan je bij mij komen kijken?",
    message:
      "Ik vind het moeilijk om zelf hulp te vragen. " +
      "Het zou mij helpen als je even bij mij " +
      "komt kijken.",
    tone: "overwhelmed",
  },
];


import type { Phase } from "../types/phase";

export const phases: Phase[] = [
  {
    id: "green",
    number: 1,
    title: "Stabiel",
    description: "Ik voel mij meer in evenwicht.",

    signals: [
      "Ik kan genieten van kleine dingen.",
      "Mijn dagelijkse structuur lukt beter.",
      "Ik kan makkelijker contact maken.",
    ],

    helpingActions: [
      "Creatief bezig zijn.",
      "Tijd doorbrengen met dieren.",
      "Mijn dagelijkse structuur behouden.",
    ],

    supportActions: [
      "Contact houden zonder druk.",
      "Samen leuke dingen doen.",
    ],

    unhelpfulActions: [
      "Te veel van mezelf verwachten.",
    ],

    unhelpfulSupportActions: [
      "Mijn grenzen negeren.",
    ],
  },

  {
    id: "orange",
    number: 2,
    title: "Ontregeld",
    description: "Mijn spanning begint op te lopen.",

    signals: [
      "Ik pieker meer.",
      "Ik trek mij terug.",
      "Ik voel mij sneller overweldigd.",
      "Mijn slaap of concentratie verandert.",
    ],

    helpingActions: [
      "Muziek luisteren.",
      "Creatief bezig zijn.",
      "Een rustige omgeving opzoeken.",
      "Iemand laten weten dat ik het moeilijk heb.",
    ],

    supportActions: [
      "Rustig naar mij luisteren.",
      "Rekening houden met mijn grenzen.",
      "Samen bekijken wat haalbaar is.",
    ],

    unhelpfulActions: [
      "Mezelf onder druk zetten.",
      "Mij verder afzonderen wanneer ik hulp nodig heb.",
    ],

    unhelpfulSupportActions: [
      "Mijn gevoelens minimaliseren.",
      "Te veel vragen tegelijk stellen.",
    ],
  },

  {
    id: "red",
    number: 3,
    title: "Meer ontregeld",
    description: "Ik heb ondersteuning nodig.",

    signals: [
      "Mijn gevoelens worden overweldigend.",
      "Praten en hulp vragen lukt moeilijk.",
      "Ik voel mij niet veilig bij mezelf.",
    ],

    helpingActions: [
      "Onmiddellijk hulp vragen aan een hulpverlener.",
      "Bij iemand blijven wanneer ik mij niet veilig voel.",
      "Mijn communicatiekaartje tonen als praten niet lukt.",
    ],

    supportActions: [
      "Bij mij blijven.",
      "Rustig met mij communiceren.",
      "Professionele ondersteuning inschakelen.",
    ],

    unhelpfulActions: [
      "Alleen blijven wanneer ik mij niet veilig voel.",
      "Hulp uitstellen.",
    ],

    unhelpfulSupportActions: [
      "Verwachten dat ik alles zelf kan uitleggen.",
      "Mij alleen laten wanneer ik niet veilig ben.",
    ],
  },
];

import type {
  Phase,
  PhaseId,
} from "../types/phase";

import {
  getSignalGroups,
  flattenSignalGroups,
  signalCategories,
} from "../utils/signals";

const englishPhaseMeta: Record<
  PhaseId,
  {
    title: string;
    description: string;
  }
> = {
  green: {
    title: "Stable",
    description: "I feel more balanced.",
  },
  orange: {
    title: "Struggling",
    description: "My distress is starting to increase.",
  },
  red: {
    title: "In distress",
    description: "I need support.",
  },
};

const translations = new Map<string, string>([
  // Green phase

  [
    "Ik kan genieten van kleine dingen.",
    "I can enjoy the little things.",
  ],
  [
    "Mijn dagelijkse structuur lukt beter.",
    "I find it easier to maintain my daily routine.",
  ],
  [
    "Ik kan makkelijker contact maken.",
    "I find it easier to connect with others.",
  ],
  [
    "Creatief bezig zijn.",
    "Doing something creative.",
  ],
  [
    "Tijd doorbrengen met dieren.",
    "Spending time with animals.",
  ],
  [
    "Mijn dagelijkse structuur behouden.",
    "Maintaining my daily routine.",
  ],
  [
    "Contact houden zonder druk.",
    "Staying in touch without putting pressure on me.",
  ],
  [
    "Samen leuke dingen doen.",
    "Doing enjoyable things together.",
  ],
  [
    "Te veel van mezelf verwachten.",
    "Expecting too much of myself.",
  ],
  [
    "Mijn grenzen negeren.",
    "Ignoring my boundaries.",
  ],

  // Orange phase

  [
    "Ik pieker meer.",
    "I worry and overthink more.",
  ],
  [
    "Ik trek mij terug.",
    "I withdraw from others.",
  ],
  [
    "Ik voel mij sneller overweldigd.",
    "I become overwhelmed more easily.",
  ],
  [
    "Mijn slaap of concentratie verandert.",
    "My sleep or concentration changes.",
  ],
  [
    "Muziek luisteren.",
    "Listening to music.",
  ],
  [
    "Een rustige omgeving opzoeken.",
    "Finding a quiet environment.",
  ],
  [
    "Iemand laten weten dat ik het moeilijk heb.",
    "Letting someone know that I am struggling.",
  ],
  [
    "Rustig naar mij luisteren.",
    "Listening to me calmly.",
  ],
  [
    "Rekening houden met mijn grenzen.",
    "Respecting my boundaries.",
  ],
  [
    "Samen bekijken wat haalbaar is.",
    "Working out together what feels manageable.",
  ],
  [
    "Mezelf onder druk zetten.",
    "Putting pressure on myself.",
  ],
  [
    "Mij verder afzonderen wanneer ik hulp nodig heb.",
    "Isolating myself further when I need help.",
  ],
  [
    "Mijn gevoelens minimaliseren.",
    "Minimising my feelings.",
  ],
  [
    "Te veel vragen tegelijk stellen.",
    "Asking too many questions at once.",
  ],

  // Red phase

  [
    "Mijn gevoelens worden overweldigend.",
    "My feelings become overwhelming.",
  ],
  [
    "Praten en hulp vragen lukt moeilijk.",
    "I find it difficult to speak and ask for help.",
  ],
  [
    "Ik voel mij niet veilig bij mezelf.",
    "I do not feel safe with myself.",
  ],
  [
    "Onmiddellijk hulp vragen aan een hulpverlener.",
    "Asking a healthcare professional for help immediately.",
  ],
  [
    "Bij iemand blijven wanneer ik mij niet veilig voel.",
    "Staying with someone when I do not feel safe.",
  ],
  [
    "Mijn communicatiekaartje tonen als praten niet lukt.",
    "Showing my communication card when I cannot speak.",
  ],
  [
    "Bij mij blijven.",
    "Staying with me.",
  ],
  [
    "Rustig met mij communiceren.",
    "Communicating with me calmly.",
  ],
  [
    "Professionele ondersteuning inschakelen.",
    "Seeking professional support.",
  ],
  [
    "Alleen blijven wanneer ik mij niet veilig voel.",
    "Being alone when I do not feel safe.",
  ],
  [
    "Hulp uitstellen.",
    "Delaying asking for help.",
  ],
  [
    "Verwachten dat ik alles zelf kan uitleggen.",
    "Expecting me to explain everything myself.",
  ],
  [
    "Mij alleen laten wanneer ik niet veilig ben.",
    "Leaving me alone when I am not safe.",
  ],
]);

function translateText(text: string): string {
  return translations.get(text) ?? text;
}

function translateList(items: string[]): string[] {
  return items.map(translateText);
}

export function getEnglishPhase(phase: Phase): Phase {
  const groups = getSignalGroups(phase);

  signalCategories.forEach(({ id }) => {
    groups[id] = translateList(groups[id]);
  });

  return {
    ...phase,
    ...englishPhaseMeta[phase.id],

    signalGroups: groups,
    signals: flattenSignalGroups(groups),

    helpingActions: translateList(
      phase.helpingActions
    ),

    supportActions: translateList(
      phase.supportActions
    ),

    unhelpfulActions: translateList(
      phase.unhelpfulActions
    ),

    unhelpfulSupportActions: translateList(
      phase.unhelpfulSupportActions
    ),
  };
}
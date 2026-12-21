
import type {
  ToolboxCategory,
  ToolboxItem,
} from "../types/toolbox";

export const categories: Record<ToolboxCategory, string> = {
  nature: "Natuur & dieren",
  creative: "Creativiteit",
  music: "Muziek",
  rest: "Rust",
  connection: "Verbinding",
  joy: "Kleine gelukjes",
};

export const defaultToolboxItems: ToolboxItem[] = [
  {
    id: "birds",
    title: "Vogels observeren",
    description:
      "Even aandacht hebben voor de vogels en de natuur rondom mij.",
    category: "nature",
  },
  {
    id: "animals",
    title: "Bij mijn dieren zijn",
    description:
      "Tijd doorbrengen met mijn dieren, zonder dat ik iets anders hoef te doen.",
    category: "nature",
  },
  {
    id: "drawing",
    title: "Tekenen en kleuren",
    description:
      "Iets maken zonder verwachtingen of druk om het perfect te doen.",
    category: "creative",
  },
  {
    id: "crafting",
    title: "Knutselen",
    description:
      "Een klein creatief project kiezen waar ik zin in heb.",
    category: "creative",
  },
  {
    id: "music",
    title: "Mijn favoriete muziek",
    description:
      "Luisteren naar muziek die past bij wat ik nodig heb.",
    category: "music",
  },
  {
    id: "quiet",
    title: "Een rustig moment",
    description:
      "Even tijd nemen op een rustige plek.",
    category: "rest",
  },
  {
    id: "shower",
    title: "Een warme douche",
    description:
      "Een klein moment van zelfzorg, als het haalbaar voelt.",
    category: "rest",
  },
  {
    id: "company",
    title: "Even samen zijn",
    description:
      "Bij iemand zitten zonder dat ik noodzakelijk hoef te praten.",
    category: "connection",
  },
  {
    id: "photography",
    title: "Vogelfotografie",
    description:
      "Mijn favoriete vogelfoto's bekijken of nieuwe foto's maken.",
    category: "joy",
  },
  {
    id: "small-joys",
    title: "Mijn kleine gelukjes",
    description:
      "Aandacht hebben voor iets kleins dat ik fijn vind.",
    category: "joy",
  },
];

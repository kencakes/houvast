export const TOOLBOX_CATEGORIES = [
  "nature",
  "creative",
  "music",
  "rest",
  "connection",
  "joy",
] as const;

export type ToolboxCategory =
  (typeof TOOLBOX_CATEGORIES)[number];

export type ToolboxLanguage = "nl" | "en";

export interface ToolboxText {
  title: string;
  description: string;
}

export type ToolboxTexts = Partial<
  Record<ToolboxLanguage, ToolboxText>
>;

export interface ToolboxItem {
  id: string;
  title: string;
  description: string;
  category: ToolboxCategory;
  image?: string;
  texts?: ToolboxTexts;
}

export interface ToolboxDraft {
  id: string;
  category: ToolboxCategory;
  image?: string;
  texts: Record<ToolboxLanguage, ToolboxText>;
}

export type ToolboxFilter =
  | "all"
  | "favorites"
  | ToolboxCategory;
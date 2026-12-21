
export type ToolboxCategory =
  | "nature"
  | "creative"
  | "music"
  | "rest"
  | "connection"
  | "joy";

export interface ToolboxItem {
  id: string;
  title: string;
  description: string;
  category: ToolboxCategory;
  image?: string;
  custom?: boolean;
}

export type ToolboxFilter =
  | "all"
  | "favorites"
  | ToolboxCategory;

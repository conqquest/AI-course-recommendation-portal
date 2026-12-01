export type TrackId =
  | "all"
  | "web"
  | "android"
  | "data-ai"
  | "cybersecurity"
  | "cloud-devops"
  | "design";

export interface SpineStyle {
  bg: string;
  accent: string;
  text: string;
  imprint: string;
  pattern: "solid" | "stripe" | "split" | "halftone" | "grid";
  coverBg: string;
  coverAccent: string;
}

export interface CourseItem {
  id: string;
  title: string;
  subtitle: string;
  japaneseTag?: string;
  provider: string;
  track: Exclude<TrackId, "all">;
  subGroup: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  durationHours: number;
  priceUSD: number;
  year: number;
  rating: number;
  skills: string[];
  description: string;
  url: string;
  spine: SpineStyle;
}

export interface RecommendRequest {
  track: TrackId;
  goal?: string;
  level?: string;
  budgetUSD?: number;
  skills?: string[];
}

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
  ratingCount: number;
  skills: string[];
  prerequisites?: string[];
  description: string;
  url: string;
  spine: SpineStyle;
}

export interface UserRating {
  id: string;
  courseId: string;
  author: string;
  role: string;
  stars: number;
  comment: string;
  createdAt: string;
}

export interface CourseDetail extends CourseItem {
  reviews: UserRating[];
  relatedCourses: CourseItem[];
  ratingBreakdown: Record<number, number>;
}

export interface RateCourseRequest {
  author: string;
  role: string;
  stars: number;
  comment: string;
}

export interface RecommendRequest {
  track: TrackId;
  level: string;
  budgetUSD: number;
  hoursPerWeek: number;
  knownSkills: string[];
}

export interface ScoreBreakdown {
  skillMatch: number;
  levelFit: number;
  budgetFit: number;
  timeFit: number;
  userRating: number;
}

export interface RecommendationResult {
  course: CourseItem;
  score: number;
  breakdown: ScoreBreakdown;
  reasons: string[];
  warnings: string[];
}

export interface RoadmapPhase {
  id: string;
  phaseNumber: number;
  title: string;
  japaneseTag: string;
  goal: string;
  durationWeeks: number;
  skills: string[];
  projectTitle: string;
  projectDesc: string;
  courses: CourseItem[];
}

export interface RoadmapResponse {
  track: string;
  trackTitle: string;
  totalWeeks: number;
  phases: RoadmapPhase[];
}

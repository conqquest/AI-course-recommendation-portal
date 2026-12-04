import {
  CourseDetail,
  CourseItem,
  RateCourseRequest,
  RecommendationResult,
  RecommendRequest,
  RoadmapResponse,
  TrackId,
} from "@/types";

export const GO_API_BASE_URL =
  process.env.NEXT_PUBLIC_GO_API_URL || "http://localhost:8080";

export async function fetchCoursesFromGo(params?: {
  track?: TrackId;
  q?: string;
  level?: string;
  sort?: string;
}): Promise<{
  items: CourseItem[];
  source: "golang-api" | "preview-fallback";
}> {
  const track = params?.track || "all";
  try {
    const sp = new URLSearchParams();
    if (track && track !== "all") sp.set("track", track);
    if (params?.q) sp.set("q", params.q);
    if (params?.level && params.level !== "all") sp.set("level", params.level);
    if (params?.sort) sp.set("sort", params.sort);

    const qs = sp.toString();
    const url = `${GO_API_BASE_URL}/api/courses${qs ? `?${qs}` : ""}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    const res = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as CourseItem[];
    if (Array.isArray(data)) {
      return { items: data, source: "golang-api" };
    }
  } catch {
    // Fallback if Go server is offline
  }

  const filtered =
    track === "all"
      ? SHOWCASE_COURSES
      : SHOWCASE_COURSES.filter((c) => c.track === track);

  return { items: filtered, source: "preview-fallback" };
}

export async function fetchCourseDetailFromGo(
  id: string
): Promise<CourseDetail> {
  const res = await fetch(
    `${GO_API_BASE_URL}/api/courses/${encodeURIComponent(id)}`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error(`Course not found (HTTP ${res.status})`);
  }
  return (await res.json()) as CourseDetail;
}

export async function rateCourseOnGo(
  id: string,
  payload: RateCourseRequest
): Promise<CourseDetail> {
  const res = await fetch(
    `${GO_API_BASE_URL}/api/courses/${encodeURIComponent(id)}/rate`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || `Rating failed (HTTP ${res.status})`);
  }
  return (await res.json()) as CourseDetail;
}

export async function fetchRecommendationsFromGo(
  payload: RecommendRequest
): Promise<RecommendationResult[]> {
  const res = await fetch(`${GO_API_BASE_URL}/api/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Golang API error: ${res.status}`);
  }
  return (await res.json()) as RecommendationResult[];
}

export async function fetchRoadmapFromGo(
  track: string
): Promise<RoadmapResponse> {
  const res = await fetch(
    `${GO_API_BASE_URL}/api/roadmap?track=${encodeURIComponent(track)}`,
    {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error(`Roadmap error (HTTP ${res.status})`);
  }
  return (await res.json()) as RoadmapResponse;
}

export const TRACK_FILTERS: { id: TrackId; label: string }[] = [
  { id: "all", label: "ALL / すべて" },
  { id: "web", label: "WEB" },
  { id: "android", label: "ANDROID" },
  { id: "data-ai", label: "DATA & AI" },
  { id: "cybersecurity", label: "CYBER" },
  { id: "cloud-devops", label: "CLOUD" },
  { id: "design", label: "DESIGN" },
];

export const SHOWCASE_COURSES: CourseItem[] = [
  {
    id: "web-freecodecamp-rwd",
    title: "Responsive Web Design",
    subtitle: "WEB FOUNDATIONS",
    japaneseTag: "ウェブ基礎設計",
    provider: "freeCodeCamp",
    track: "web",
    subGroup: "HTML & CSS",
    level: "Beginner",
    durationHours: 40,
    priceUSD: 0,
    year: 2024,
    rating: 4.9,
    ratingCount: 3820,
    skills: ["html", "css", "flexbox", "grid", "accessibility"],
    description:
      "Learn HTML5, semantic web markup, CSS Flexbox, CSS Grid, and responsive accessibility principles.",
    url: "https://www.freecodecamp.org/learn/2022/responsive-web-design/",
    spine: {
      bg: "#264B96",
      accent: "#9EC1FF",
      text: "#F4F6FA",
      imprint: "FCC",
      pattern: "stripe",
      coverBg: "#1F3F82",
      coverAccent: "#E27A30",
    },
  },
  {
    id: "web-fullstackopen",
    title: "Full Stack Open",
    subtitle: "MODERN WEB ARCHITECTURE",
    japaneseTag: "フルスタック開発",
    provider: "U. Helsinki",
    track: "web",
    subGroup: "React & Node",
    level: "Intermediate",
    durationHours: 140,
    priceUSD: 0,
    year: 2025,
    rating: 4.95,
    ratingCount: 4100,
    skills: ["react", "typescript", "nodejs", "graphql", "docker"],
    description:
      "Deep dive into modern JavaScript web development covering React, TypeScript, Express APIs, and Docker.",
    url: "https://fullstackopen.com/en/",
    spine: {
      bg: "#16171A",
      accent: "#E04235",
      text: "#E04235",
      imprint: "HELSINKI",
      pattern: "halftone",
      coverBg: "#1D1E22",
      coverAccent: "#E04235",
    },
  },
  {
    id: "web-cs50x",
    title: "CS50x Computer Science",
    subtitle: "HARVARD UNIVERSITY",
    japaneseTag: "計算機科学入門",
    provider: "Harvard / edX",
    track: "web",
    subGroup: "CS Fundamentals",
    level: "Beginner",
    durationHours: 100,
    priceUSD: 0,
    year: 2025,
    rating: 4.96,
    ratingCount: 9200,
    skills: ["c", "python", "sql", "javascript", "algorithms"],
    description:
      "Harvard's flagship introduction to computer science, algorithms, memory, SQL, and web programming.",
    url: "https://cs50.harvard.edu/x/",
    spine: {
      bg: "#A51C30",
      accent: "#F5EFE6",
      text: "#FAF8F5",
      imprint: "CS50",
      pattern: "solid",
      coverBg: "#8E182A",
      coverAccent: "#E2A03F",
    },
  },
  {
    id: "android-jetbrains-koans",
    title: "Kotlin Koans & OOP",
    subtitle: "KOTLIN FOUNDATIONS",
    japaneseTag: "コトリン基礎",
    provider: "JetBrains Academy",
    track: "android",
    subGroup: "Kotlin Core",
    level: "Beginner",
    durationHours: 20,
    priceUSD: 0,
    year: 2024,
    rating: 4.87,
    ratingCount: 2400,
    skills: ["kotlin", "oop", "lambdas", "collections"],
    description:
      "Official interactive programming exercises from JetBrains to master Kotlin syntax and null safety.",
    url: "https://play.kotlinlang.org/koans/overview",
    spine: {
      bg: "#141416",
      accent: "#D4AF37",
      text: "#F1EFEA",
      imprint: "JET",
      pattern: "stripe",
      coverBg: "#18181B",
      coverAccent: "#D4AF37",
    },
  },
  {
    id: "android-google-compose",
    title: "Android Basics with Compose",
    subtitle: "ANDROID DEVELOPMENT / JETPACK COMPOSE",
    japaneseTag: "アンドロイド開発",
    provider: "Google Developers",
    track: "android",
    subGroup: "Jetpack Compose",
    level: "Beginner",
    durationHours: 45,
    priceUSD: 0,
    year: 2025,
    rating: 4.95,
    ratingCount: 5400,
    skills: ["kotlin", "jetpack-compose", "material3", "viewmodel"],
    description:
      "Google's official free flagship curriculum teaching Kotlin fundamentals and Jetpack Compose declarative UI.",
    url: "https://developer.android.com/courses/android-basics-compose/course",
    spine: {
      bg: "#B92B22",
      accent: "#F5C04F",
      text: "#FAF7F2",
      imprint: "GOOGLE",
      pattern: "halftone",
      coverBg: "#B62B22",
      coverAccent: "#E28730",
    },
  },
  {
    id: "ai-andrew-ng-ml",
    title: "Machine Learning Spec",
    subtitle: "ANDREW NG / STANFORD",
    japaneseTag: "機械学習基礎",
    provider: "DeepLearning.AI",
    track: "data-ai",
    subGroup: "Supervised & Unsupervised",
    level: "Beginner",
    durationHours: 60,
    priceUSD: 49,
    year: 2025,
    rating: 4.96,
    ratingCount: 12500,
    skills: ["python", "machine-learning", "numpy", "scikit-learn"],
    description:
      "Andrew Ng's legendary ML specialization covering regression, neural networks, and recommender systems.",
    url: "https://www.coursera.org/specializations/machine-learning-introduction",
    spine: {
      bg: "#2652B8",
      accent: "#E35A39",
      text: "#F7F8FC",
      imprint: "DL.AI",
      pattern: "grid",
      coverBg: "#21459C",
      coverAccent: "#E35A39",
    },
  },
];

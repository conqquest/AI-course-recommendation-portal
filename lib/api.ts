import { CourseItem, RecommendRequest, TrackId } from "@/types";

/**
 * Configure your Golang backend base URL via .env.local:
 * NEXT_PUBLIC_GO_API_URL=http://localhost:8080
 */
export const GO_API_BASE_URL =
  process.env.NEXT_PUBLIC_GO_API_URL || "http://localhost:8080";

/**
 * Fetch courses from the Golang backend (`GET /api/courses`).
 * Falls back gracefully to UI showcase items while the Go backend is not running.
 */
export async function fetchCoursesFromGo(track: TrackId = "all"): Promise<{
  items: CourseItem[];
  source: "golang-api" | "preview-fallback";
}> {
  try {
    const url =
      track === "all"
        ? `${GO_API_BASE_URL}/api/courses`
        : `${GO_API_BASE_URL}/api/courses?track=${encodeURIComponent(track)}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1200);

    const res = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as CourseItem[];
    if (Array.isArray(data) && data.length > 0) {
      return { items: data, source: "golang-api" };
    }
  } catch {
    // Go server offline or not yet implemented — use static UI showcase preview
  }

  const filtered =
    track === "all"
      ? SHOWCASE_COURSES
      : SHOWCASE_COURSES.filter((c) => c.track === track);

  return { items: filtered, source: "preview-fallback" };
}

/**
 * Request personalized recommendations from your Golang backend (`POST /api/recommend`).
 */
export async function fetchRecommendationsFromGo(
  payload: RecommendRequest
): Promise<CourseItem[]> {
  const res = await fetch(`${GO_API_BASE_URL}/api/recommend`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`Golang API error: ${res.status}`);
  }
  return (await res.json()) as CourseItem[];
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

/**
 * Static UI display showcase items (pure presentation placeholders until Go backend is connected).
 */
export const SHOWCASE_COURSES: CourseItem[] = [
  {
    id: "course-01",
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
    skills: ["HTML5", "CSS3", "Grid", "Accessibility"],
    description:
      "Master semantic markup, responsive Flexbox/Grid layouts, and WCAG accessibility fundamentals.",
    url: "https://www.freecodecamp.org",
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
    id: "course-02",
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
    skills: ["React", "TypeScript", "Node.js", "GraphQL", "Docker"],
    description:
      "Deep dive into modern JavaScript web development with React, REST APIs, testing, and CI/CD.",
    url: "https://fullstackopen.com",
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
    id: "course-03",
    title: "The Complete JavaScript",
    subtitle: "CORE LANGUAGE MASTERY",
    japaneseTag: "ジャバスクリプト",
    provider: "Udemy",
    track: "web",
    subGroup: "ES6+ & DOM",
    level: "Intermediate",
    durationHours: 68,
    priceUSD: 19,
    year: 2025,
    rating: 4.8,
    skills: ["JavaScript", "Async/Await", "DOM", "MVC"],
    description:
      "Zero-to-expert JavaScript internals, closures, asynchronous event loops, and modern web patterns.",
    url: "https://www.udemy.com",
    spine: {
      bg: "#EAE2D3",
      accent: "#9E2A2B",
      text: "#1C1B19",
      imprint: "SONY",
      pattern: "solid",
      coverBg: "#E6DEC8",
      coverAccent: "#9E2A2B",
    },
  },
  {
    id: "course-04",
    title: "Next.js App Router",
    subtitle: "SERVER COMPONENTS",
    japaneseTag: "ネクストJS",
    provider: "Frontend Masters",
    track: "web",
    subGroup: "Next.js 14",
    level: "Advanced",
    durationHours: 32,
    priceUSD: 39,
    year: 2025,
    rating: 4.9,
    skills: ["Next.js", "RSC", "Streaming", "Edge"],
    description:
      "Production React Server Components, nested layouts, streaming suspense, and hybrid rendering.",
    url: "https://frontendmasters.com",
    spine: {
      bg: "#151917",
      accent: "#3FA66B",
      text: "#45B975",
      imprint: "FEM",
      pattern: "split",
      coverBg: "#11241B",
      coverAccent: "#45B975",
    },
  },
  {
    id: "course-05",
    title: "Kotlin Koans & OOP",
    subtitle: "KOTLIN FOUNDATIONS",
    japaneseTag: "コトリン基礎",
    provider: "JetBrains",
    track: "android",
    subGroup: "Language Core",
    level: "Beginner",
    durationHours: 20,
    priceUSD: 0,
    year: 2024,
    rating: 4.87,
    skills: ["Kotlin", "Null Safety", "Lambdas", "Collections"],
    description:
      "Idiomatic Kotlin syntax, sealed classes, extension functions, and functional collections.",
    url: "https://play.kotlinlang.org",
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
    id: "course-06",
    title: "Android Basics with Compose",
    subtitle: "ANDROID DEVELOPMENT / JETPACK COMPOSE",
    japaneseTag: "アンドロイド開発",
    provider: "Google",
    track: "android",
    subGroup: "Jetpack Compose",
    level: "Beginner",
    durationHours: 45,
    priceUSD: 0,
    year: 2025,
    rating: 4.94,
    skills: ["Jetpack Compose", "Material 3", "StateFlow", "Navigation"],
    description:
      "Google's flagship declarative UI curriculum for building modern, reactive Android apps with Compose.",
    url: "https://developer.android.com",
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
    id: "course-07",
    title: "Coroutines & Flow",
    subtitle: "STRUCTURED CONCURRENCY",
    japaneseTag: "非同期処理",
    provider: "Udacity",
    track: "android",
    subGroup: "Async & Streams",
    level: "Intermediate",
    durationHours: 18,
    priceUSD: 39,
    year: 2024,
    rating: 4.88,
    skills: ["Coroutines", "StateFlow", "Channels", "Dispatchers"],
    description:
      "Master non-blocking asynchronous Kotlin pipelines, cancellation scopes, and reactive UI streams.",
    url: "https://www.udacity.com",
    spine: {
      bg: "#DCE0E6",
      accent: "#2D3748",
      text: "#1A202C",
      imprint: "UDAC",
      pattern: "split",
      coverBg: "#D7DCE3",
      coverAccent: "#2D3748",
    },
  },
  {
    id: "course-08",
    title: "Clean Architecture & Hilt",
    subtitle: "ANDROID ARCHITECTURE",
    japaneseTag: "クリーンアーキ",
    provider: "Android Dev",
    track: "android",
    subGroup: "MVVM & DI",
    level: "Advanced",
    durationHours: 24,
    priceUSD: 0,
    year: 2025,
    rating: 4.93,
    skills: ["Clean Arch", "Hilt", "Room DB", "Retrofit"],
    description:
      "Multi-module enterprise Android architecture separating UI, domain use cases, and offline data layers.",
    url: "https://developer.android.com/topic/architecture",
    spine: {
      bg: "#121519",
      accent: "#E8C547",
      text: "#E8C547",
      imprint: "ANDROID",
      pattern: "solid",
      coverBg: "#151A20",
      coverAccent: "#E8C547",
    },
  },
  {
    id: "course-09",
    title: "Deep Learning PyTorch",
    subtitle: "NEURAL NETWORKS",
    japaneseTag: "深層学習",
    provider: "freeCodeCamp",
    track: "data-ai",
    subGroup: "AI & ML",
    level: "Intermediate",
    durationHours: 35,
    priceUSD: 0,
    year: 2024,
    rating: 4.89,
    skills: ["PyTorch", "Tensors", "CNNs", "Transformers"],
    description:
      "Build and train deep neural architectures and vision/language models from scratch using PyTorch.",
    url: "https://www.freecodecamp.org",
    spine: {
      bg: "#2652B8",
      accent: "#E35A39",
      text: "#F7F8FC",
      imprint: "PYTORCH",
      pattern: "grid",
      coverBg: "#21459C",
      coverAccent: "#E35A39",
    },
  },
  {
    id: "course-10",
    title: "Practical Ethical Hacking",
    subtitle: "OFFENSIVE SECURITY",
    japaneseTag: "サイバー防衛",
    provider: "Coursera",
    track: "cybersecurity",
    subGroup: "Pentesting",
    level: "Intermediate",
    durationHours: 30,
    priceUSD: 24,
    year: 2024,
    rating: 4.91,
    skills: ["Kali Linux", "Nmap", "OWASP", "Network Sec"],
    description:
      "Hands-on network reconnaissance, vulnerability scanning, and OWASP Top 10 security auditing.",
    url: "https://www.coursera.org",
    spine: {
      bg: "#1F3B73",
      accent: "#9CB4E0",
      text: "#ECF2FF",
      imprint: "SEC",
      pattern: "stripe",
      coverBg: "#19305E",
      coverAccent: "#E27A30",
    },
  },
  {
    id: "course-11",
    title: "Kubernetes & Go Cloud",
    subtitle: "CONTAINER ORCHESTRATION",
    japaneseTag: "クラウド基盤",
    provider: "CNCF / Udemy",
    track: "cloud-devops",
    subGroup: "Docker & K8s",
    level: "Intermediate",
    durationHours: 23,
    priceUSD: 24,
    year: 2025,
    rating: 4.88,
    skills: ["Docker", "Kubernetes", "Terraform", "Go Microservices"],
    description:
      "Deploy resilient containerized Go microservices across Kubernetes clusters with GitOps CI/CD.",
    url: "https://www.udemy.com",
    spine: {
      bg: "#131316",
      accent: "#E09F3E",
      text: "#F5F2EB",
      imprint: "K8S",
      pattern: "halftone",
      coverBg: "#15161A",
      coverAccent: "#E09F3E",
    },
  },
  {
    id: "course-12",
    title: "Design Systems in Figma",
    subtitle: "PRODUCT & UI ARCHITECTURE",
    japaneseTag: "デザインシステム",
    provider: "Google UX",
    track: "design",
    subGroup: "Figma & Tokens",
    level: "Beginner",
    durationHours: 16,
    priceUSD: 0,
    year: 2024,
    rating: 4.9,
    skills: ["Figma", "Design Tokens", "Typography", "Prototyping"],
    description:
      "Craft scalable design token systems, editorial typography grids, and interactive prototypes.",
    url: "https://www.coursera.org",
    spine: {
      bg: "#DFD5C3",
      accent: "#C84B31",
      text: "#1E1B18",
      imprint: "FIGMA",
      pattern: "solid",
      coverBg: "#D8CCB8",
      coverAccent: "#C84B31",
    },
  },
];

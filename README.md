# CourseAI — Archival Course Portal & Golang Recommendation Engine

An archival editorial course recommendation portal built with a **Next.js frontend** and a separate **Golang backend** in `backend/`.

---

## Architecture

```
AI-course-recommendation-portal/
├── app/                     # Next.js App Router Frontend (Archival #1C1C1C theme)
│   ├── page.tsx             # Interactive VHS-spine horizontal shelf & tilted slipcase cover
│   ├── catalog/page.tsx     # Full course archive with search, track/level filters & rating sort
│   ├── courses/[id]/page.tsx# Course dossier + live 1–5 star user rating & review form
│   ├── recommend/page.tsx   # Recommendation studio powered by Go POST /api/recommend
│   └── roadmap/page.tsx     # Sequential career roadmap phases powered by Go GET /api/roadmap
├── components/              # CourseSpine, CourseCover, CourseModal, ArchiveChrome
├── lib/api.ts               # Typed REST client talking to Golang (:8080)
└── backend/                 # Separate Golang HTTP service (pure Go 1.22+ stdlib)
    ├── main.go              # Server entrypoint on :8080 with CORS middleware
    ├── models/course.go     # Course, UserRating, RecommendationResult, Roadmap structs
    ├── data/seed.go         # 30 curated real internet courses + initial community reviews
    ├── store/store.go       # Thread-safe store persisting user ratings to data/ratings.json
    ├── engine/recommend.go  # Scoring engine & sequential roadmap builder
    ├── handlers/handlers.go # REST API handlers
    └── main_test.go         # Go unit tests
```

---

## Running Both Services

### 1. Start the Golang Backend (`:8080`)
```bash
cd backend
go test ./...
go run .
```

### 2. Start the Next.js Frontend (`:3000` or `:3001`)
```bash
npm install
npm run dev
```

*(Optional)* Configure a custom backend URL in `.env.local`:
```env
NEXT_PUBLIC_GO_API_URL=http://localhost:8080
```

---

## Golang API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service status & loaded course count |
| `GET` | `/api/courses` | Filter by `?track=`, `?q=`, `?level=`, `?sort=rating\|reviews\|duration\|newest` |
| `GET` | `/api/courses/{id}` | Single course dossier, star breakdown, reviews, and related courses |
| `POST` | `/api/courses/{id}/rate` | Submit a 1–5 star user rating + review (recalculates live average) |
| `POST` | `/api/recommend` | Compute ranked course matches (`0–100`) with score breakdown & warnings |
| `GET` | `/api/roadmap?track=` | Return sequential career roadmap phases and capstones |

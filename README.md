# CourseAI — Archival Course Portal Frontend

Pure Next.js + TypeScript + Tailwind CSS frontend shell designed for a custom **Golang backend**.

All JavaScript/Node backend logic, scoring engines, resume parsers, and local databases have been removed so you can plug in your own Go services cleanly.

---

## Structure

```
.
├── app/
│   ├── layout.tsx       # Root layout (Inter, EB Garamond, JetBrains Mono)
│   ├── globals.css      # Dark archival canvas tokens (#1C1C1C)
│   ├── page.tsx         # Interactive spine shelf & tilted slipcase front page
│   ├── error.tsx        # Error boundary
│   └── not-found.tsx    # 404 page
├── components/
│   ├── CourseSpine.tsx  # Vertical archival spine component
│   ├── CourseCover.tsx  # Tilted center slipcase + cover art component
│   └── CourseModal.tsx  # Course inspector & Go API contract dialog
├── lib/
│   ├── api.ts           # Go backend REST client + UI fallback showcase items
│   └── utils.ts         # Utility formatters
└── types/
    └── index.ts         # Shared TypeScript interfaces matching Go JSON responses
```

---

## Connecting Your Golang Backend

Set `NEXT_PUBLIC_GO_API_URL` in `.env.local` (defaults to `http://localhost:8080`):

```env
NEXT_PUBLIC_GO_API_URL=http://localhost:8080
```

### Expected Go Endpoints

- `GET /api/courses?track=<track>` → returns `[]CourseItem` JSON array
- `POST /api/recommend` → accepts `RecommendRequest` and returns ranked `[]CourseItem`

While your Go server is offline, the frontend automatically renders static UI preview items so you can design and verify the interface immediately.

---

## Running Locally

```bash
npm install
npm run dev
```

Verify types, lint, and production build:

```bash
npm run typecheck
npm run lint
npm run build
```

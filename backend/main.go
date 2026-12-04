package main

import (
	"log"
	"net/http"
	"os"
	"path/filepath"

	"courseai-backend/handlers"
	"courseai-backend/store"
)

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	persistPath := filepath.Join("data", "ratings.json")
	st, err := store.NewStore(persistPath)
	if err != nil {
		log.Fatalf("failed to initialize store: %v", err)
	}

	h := handlers.NewAPIHandler(st)

	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/health", h.Health)
	mux.HandleFunc("GET /api/courses", h.ListCourses)
	mux.HandleFunc("GET /api/courses/{id}", h.GetCourse)
	mux.HandleFunc("POST /api/courses/{id}/rate", h.RateCourse)
	mux.HandleFunc("POST /api/recommend", h.Recommend)
	mux.HandleFunc("GET /api/roadmap", h.Roadmap)

	addr := ":" + port
	log.Printf("CourseAI Golang backend listening on http://localhost%s", addr)
	if err := http.ListenAndServe(addr, handlers.WithCORS(mux)); err != nil {
		log.Fatalf("server error: %v", err)
	}
}

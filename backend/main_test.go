package main

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"

	"courseai-backend/handlers"
	"courseai-backend/models"
	"courseai-backend/store"
)

func setupTestMux(t *testing.T) http.Handler {
	t.Helper()
	st, err := store.NewStore("")
	if err != nil {
		t.Fatalf("store init failed: %v", err)
	}
	h := handlers.NewAPIHandler(st)
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/health", h.Health)
	mux.HandleFunc("GET /api/courses", h.ListCourses)
	mux.HandleFunc("GET /api/courses/{id}", h.GetCourse)
	mux.HandleFunc("POST /api/courses/{id}/rate", h.RateCourse)
	mux.HandleFunc("POST /api/recommend", h.Recommend)
	mux.HandleFunc("GET /api/roadmap", h.Roadmap)
	return handlers.WithCORS(mux)
}

func TestListCoursesAndTrackFilter(t *testing.T) {
	mux := setupTestMux(t)

	req := httptest.NewRequest(http.MethodGet, "/api/courses?track=android", nil)
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", rec.Code)
	}

	var courses []models.Course
	if err := json.Unmarshal(rec.Body.Bytes(), &courses); err != nil {
		t.Fatalf("decode failed: %v", err)
	}
	if len(courses) == 0 {
		t.Fatalf("expected android courses, got 0")
	}
	for _, c := range courses {
		if c.Track != "android" {
			t.Fatalf("expected track android, got %s", c.Track)
		}
	}
}

func TestUserRatingUpdatesLiveAverage(t *testing.T) {
	mux := setupTestMux(t)

	// Get initial rating for web-cs50x
	reqGet := httptest.NewRequest(http.MethodGet, "/api/courses/web-cs50x", nil)
	recGet := httptest.NewRecorder()
	mux.ServeHTTP(recGet, reqGet)

	var before models.CourseDetail
	if err := json.Unmarshal(recGet.Body.Bytes(), &before); err != nil {
		t.Fatalf("decode failed: %v", err)
	}

	// Submit a 1-star user rating to verify dynamic recalculation
	payload := models.RateCourseRequest{
		Author:  "Test Reviewer",
		Role:    "Student",
		Stars:   1,
		Comment: "Challenging problem sets!",
	}
	body, _ := json.Marshal(payload)
	reqPost := httptest.NewRequest(http.MethodPost, "/api/courses/web-cs50x/rate", bytes.NewReader(body))
	recPost := httptest.NewRecorder()
	mux.ServeHTTP(recPost, reqPost)

	if recPost.Code != http.StatusCreated {
		t.Fatalf("expected 201, got %d (%s)", recPost.Code, recPost.Body.String())
	}

	var after models.CourseDetail
	if err := json.Unmarshal(recPost.Body.Bytes(), &after); err != nil {
		t.Fatalf("decode failed: %v", err)
	}

	if after.RatingCount != before.RatingCount+1 {
		t.Fatalf("expected ratingCount %d, got %d", before.RatingCount+1, after.RatingCount)
	}
	if after.Rating >= before.Rating {
		t.Fatalf("expected rating to drop after 1-star vote: before=%.2f after=%.2f", before.Rating, after.Rating)
	}
	if after.Reviews[0].Author != "Test Reviewer" {
		t.Fatalf("expected newest review first, got %s", after.Reviews[0].Author)
	}
}

func TestRecommendEndpoint(t *testing.T) {
	mux := setupTestMux(t)

	payload := models.RecommendRequest{
		Track:        "web",
		Level:        "Beginner",
		BudgetUSD:    0,
		HoursPerWeek: 10,
		KnownSkills:  []string{},
	}
	body, _ := json.Marshal(payload)
	req := httptest.NewRequest(http.MethodPost, "/api/recommend", bytes.NewReader(body))
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected 200, got %d", rec.Code)
	}

	var recs []models.RecommendationResult
	if err := json.Unmarshal(rec.Body.Bytes(), &recs); err != nil {
		t.Fatalf("decode failed: %v", err)
	}
	if len(recs) == 0 {
		t.Fatalf("expected recommendations, got 0")
	}
	for _, r := range recs {
		if r.Course.PriceUSD > 0 {
			t.Fatalf("expected $0 budget course only, got $%d", r.Course.PriceUSD)
		}
	}
}

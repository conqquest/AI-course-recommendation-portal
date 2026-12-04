package handlers

import (
	"encoding/json"
	"net/http"
	"strings"

	"courseai-backend/engine"
	"courseai-backend/models"
	"courseai-backend/store"
)

type APIHandler struct {
	Store *store.Store
}

func NewAPIHandler(st *store.Store) *APIHandler {
	return &APIHandler{Store: st}
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}

func WithCORS(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Accept")

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func (h *APIHandler) Health(w http.ResponseWriter, r *http.Request) {
	courses := h.Store.ListCourses("all", "", "", "")
	writeJSON(w, http.StatusOK, map[string]any{
		"status":      "ok",
		"service":     "courseai-golang-backend",
		"courseCount": len(courses),
	})
}

func (h *APIHandler) ListCourses(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	track := q.Get("track")
	search := q.Get("q")
	level := q.Get("level")
	sortBy := q.Get("sort")

	courses := h.Store.ListCourses(track, search, level, sortBy)
	writeJSON(w, http.StatusOK, courses)
}

func (h *APIHandler) GetCourse(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimSpace(r.PathValue("id"))
	if id == "" {
		writeError(w, http.StatusBadRequest, "missing course id")
		return
	}

	detail, err := h.Store.GetCourseDetail(id)
	if err != nil {
		writeError(w, http.StatusNotFound, err.Error())
		return
	}

	writeJSON(w, http.StatusOK, detail)
}

func (h *APIHandler) RateCourse(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimSpace(r.PathValue("id"))
	if id == "" {
		writeError(w, http.StatusBadRequest, "missing course id")
		return
	}

	var req models.RateCourseRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON payload")
		return
	}

	updated, err := h.Store.AddCourseRating(id, req)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	writeJSON(w, http.StatusCreated, updated)
}

func (h *APIHandler) Recommend(w http.ResponseWriter, r *http.Request) {
	var req models.RecommendRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON payload")
		return
	}

	all := h.Store.ListCourses("all", "", "", "")
	recs := engine.RecommendCourses(req, all)
	writeJSON(w, http.StatusOK, recs)
}

func (h *APIHandler) Roadmap(w http.ResponseWriter, r *http.Request) {
	track := r.URL.Query().Get("track")
	all := h.Store.ListCourses("all", "", "", "")
	roadmap := engine.BuildRoadmap(track, all)
	writeJSON(w, http.StatusOK, roadmap)
}

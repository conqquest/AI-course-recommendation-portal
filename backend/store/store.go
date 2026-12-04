package store

import (
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"sync"
	"time"

	"courseai-backend/data"
	"courseai-backend/models"
)

type Store struct {
	mu          sync.RWMutex
	baseCourses []models.Course
	reviews     map[string][]models.UserRating // courseID -> user reviews
	persistPath string
}

func NewStore(persistPath string) (*Store, error) {
	s := &Store{
		baseCourses: data.GetSeedCourses(),
		reviews:     make(map[string][]models.UserRating),
		persistPath: persistPath,
	}

	if err := s.loadReviews(); err != nil {
		return nil, err
	}

	return s, nil
}

func (s *Store) loadReviews() error {
	// Seed defaults first if file doesn't exist
	if s.persistPath != "" {
		raw, err := os.ReadFile(s.persistPath)
		if err == nil {
			var list []models.UserRating
			if jsonErr := json.Unmarshal(raw, &list); jsonErr == nil {
				for _, r := range list {
					s.reviews[r.CourseID] = append(s.reviews[r.CourseID], r)
				}
				return nil
			}
		}
	}

	for _, r := range data.GetSeedReviews() {
		s.reviews[r.CourseID] = append(s.reviews[r.CourseID], r)
	}
	return s.saveReviewsLocked()
}

func (s *Store) saveReviewsLocked() error {
	if s.persistPath == "" {
		return nil
	}
	dir := filepath.Dir(s.persistPath)
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return err
	}
	var all []models.UserRating
	for _, list := range s.reviews {
		all = append(all, list...)
	}
	bytes, err := json.MarshalIndent(all, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(s.persistPath, bytes, 0o644)
}

// computeCourseWithLiveRatings aggregates baseline weighted score + live submitted user reviews.
func (s *Store) computeCourseWithLiveRatingsLocked(base models.Course) models.Course {
	c := base
	userRevs := s.reviews[base.ID]
	if len(userRevs) == 0 {
		return c
	}

	// Combine baseline rating weight (scaled so new user votes noticeably move the rating!)
	// For live responsiveness in a user-rating portal, use a base prior weight of 10 votes + live user votes
	priorWeight := 10.0
	totalScore := base.Rating * priorWeight
	for _, r := range userRevs {
		totalScore += float64(r.Stars)
	}
	avg := totalScore / (priorWeight + float64(len(userRevs)))
	c.Rating = math.Round(avg*100) / 100
	c.RatingCount = base.RatingCount + len(userRevs)
	return c
}

func (s *Store) ListCourses(track, query, level, sortBy string) []models.Course {
	s.mu.RLock()
	defer s.mu.RUnlock()

	q := strings.ToLower(strings.TrimSpace(query))
	t := strings.ToLower(strings.TrimSpace(track))
	lvl := strings.ToLower(strings.TrimSpace(level))

	var result []models.Course
	for _, base := range s.baseCourses {
		c := s.computeCourseWithLiveRatingsLocked(base)

		if t != "" && t != "all" && strings.ToLower(c.Track) != t {
			continue
		}
		if lvl != "" && lvl != "all" && strings.ToLower(c.Level) != lvl {
			continue
		}
		if q != "" {
			matches := strings.Contains(strings.ToLower(c.Title), q) ||
				strings.Contains(strings.ToLower(c.Provider), q) ||
				strings.Contains(strings.ToLower(c.SubGroup), q) ||
				strings.Contains(strings.ToLower(c.Description), q)
			if !matches {
				for _, sk := range c.Skills {
					if strings.Contains(strings.ToLower(sk), q) {
						matches = true
						break
					}
				}
			}
			if !matches {
				continue
			}
		}

		result = append(result, c)
	}

	switch sortBy {
	case "rating":
		sort.Slice(result, func(i, j int) bool {
			if result[i].Rating != result[j].Rating {
				return result[i].Rating > result[j].Rating
			}
			return result[i].RatingCount > result[j].RatingCount
		})
	case "reviews":
		sort.Slice(result, func(i, j int) bool {
			return result[i].RatingCount > result[j].RatingCount
		})
	case "duration":
		sort.Slice(result, func(i, j int) bool {
			return result[i].DurationHours < result[j].DurationHours
		})
	case "newest":
		sort.Slice(result, func(i, j int) bool {
			return result[i].Year > result[j].Year
		})
	}

	return result
}

func (s *Store) GetCourseDetail(id string) (*models.CourseDetail, error) {
	s.mu.RLock()
	defer s.mu.RUnlock()

	var target *models.Course
	for _, base := range s.baseCourses {
		if base.ID == id {
			computed := s.computeCourseWithLiveRatingsLocked(base)
			target = &computed
			break
		}
	}
	if target == nil {
		return nil, errors.New("course not found")
	}

	revs := append([]models.UserRating{}, s.reviews[id]...)
	// Sort newest reviews first
	sort.Slice(revs, func(i, j int) bool {
		return revs[i].CreatedAt > revs[j].CreatedAt
	})

	breakdown := map[int]int{1: 0, 2: 0, 3: 0, 4: 0, 5: 0}
	for _, r := range revs {
		if r.Stars >= 1 && r.Stars <= 5 {
			breakdown[r.Stars]++
		}
	}

	var related []models.Course
	for _, base := range s.baseCourses {
		if base.ID != target.ID && base.Track == target.Track {
			related = append(related, s.computeCourseWithLiveRatingsLocked(base))
			if len(related) >= 3 {
				break
			}
		}
	}

	return &models.CourseDetail{
		Course:          *target,
		Reviews:         revs,
		RelatedCourses:  related,
		RatingBreakdown: breakdown,
	}, nil
}

func (s *Store) AddCourseRating(courseID string, req models.RateCourseRequest) (*models.CourseDetail, error) {
	if req.Stars < 1 || req.Stars > 5 {
		return nil, errors.New("stars must be between 1 and 5")
	}

	author := strings.TrimSpace(req.Author)
	if author == "" {
		author = "Anonymous Learner"
	}
	role := strings.TrimSpace(req.Role)
	if role == "" {
		role = "Student"
	}
	comment := strings.TrimSpace(req.Comment)

	s.mu.Lock()
	found := false
	for _, c := range s.baseCourses {
		if c.ID == courseID {
			found = true
			break
		}
	}
	if !found {
		s.mu.Unlock()
		return nil, errors.New("course not found")
	}

	newRev := models.UserRating{
		ID:        fmt.Sprintf("rev-%d", time.Now().UnixNano()),
		CourseID:  courseID,
		Author:    author,
		Role:      role,
		Stars:     req.Stars,
		Comment:   comment,
		CreatedAt: time.Now().UTC().Format(time.RFC3339),
	}
	s.reviews[courseID] = append(s.reviews[courseID], newRev)
	if err := s.saveReviewsLocked(); err != nil {
		s.mu.Unlock()
		return nil, err
	}
	s.mu.Unlock()

	return s.GetCourseDetail(courseID)
}

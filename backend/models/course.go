package models

type SpineStyle struct {
	Bg          string `json:"bg"`
	Accent      string `json:"accent"`
	Text        string `json:"text"`
	Imprint     string `json:"imprint"`
	Pattern     string `json:"pattern"` // "solid" | "stripe" | "split" | "halftone" | "grid"
	CoverBg     string `json:"coverBg"`
	CoverAccent string `json:"coverAccent"`
}

type UserRating struct {
	ID        string `json:"id"`
	CourseID  string `json:"courseId"`
	Author    string `json:"author"`
	Role      string `json:"role"`
	Stars     int    `json:"stars"` // 1-5
	Comment   string `json:"comment"`
	CreatedAt string `json:"createdAt"`
}

type Course struct {
	ID            string     `json:"id"`
	Title         string     `json:"title"`
	Subtitle      string     `json:"subtitle"`
	JapaneseTag   string     `json:"japaneseTag,omitempty"`
	Provider      string     `json:"provider"`
	Track         string     `json:"track"` // web, android, data-ai, cybersecurity, cloud-devops, design
	SubGroup      string     `json:"subGroup"`
	Level         string     `json:"level"` // Beginner, Intermediate, Advanced
	DurationHours int        `json:"durationHours"`
	PriceUSD      int        `json:"priceUSD"`
	Year          int        `json:"year"`
	Rating        float64    `json:"rating"`
	RatingCount   int        `json:"ratingCount"`
	Skills        []string   `json:"skills"`
	Prerequisites []string   `json:"prerequisites"`
	Description   string     `json:"description"`
	URL           string     `json:"url"`
	Spine         SpineStyle `json:"spine"`
}

type CourseDetail struct {
	Course
	Reviews         []UserRating `json:"reviews"`
	RelatedCourses  []Course     `json:"relatedCourses"`
	RatingBreakdown map[int]int  `json:"ratingBreakdown"` // star (1..5) -> count
}

type RateCourseRequest struct {
	Author  string `json:"author"`
	Role    string `json:"role"`
	Stars   int    `json:"stars"`
	Comment string `json:"comment"`
}

type RecommendRequest struct {
	Track        string   `json:"track"`
	Level        string   `json:"level"`
	BudgetUSD    int      `json:"budgetUSD"`
	HoursPerWeek int      `json:"hoursPerWeek"`
	KnownSkills  []string `json:"knownSkills"`
}

type ScoreBreakdown struct {
	SkillMatch int `json:"skillMatch"`
	LevelFit   int `json:"levelFit"`
	BudgetFit  int `json:"budgetFit"`
	TimeFit    int `json:"timeFit"`
	UserRating int `json:"userRating"`
}

type RecommendationResult struct {
	Course    Course         `json:"course"`
	Score     int            `json:"score"`
	Breakdown ScoreBreakdown `json:"breakdown"`
	Reasons   []string       `json:"reasons"`
	Warnings  []string       `json:"warnings"`
}

type RoadmapPhase struct {
	ID            string   `json:"id"`
	PhaseNumber   int      `json:"phaseNumber"`
	Title         string   `json:"title"`
	JapaneseTag   string   `json:"japaneseTag"`
	Goal          string   `json:"goal"`
	DurationWeeks int      `json:"durationWeeks"`
	Skills        []string `json:"skills"`
	ProjectTitle  string   `json:"projectTitle"`
	ProjectDesc   string   `json:"projectDesc"`
	Courses       []Course `json:"courses"`
}

type RoadmapResponse struct {
	Track      string         `json:"track"`
	TrackTitle string         `json:"trackTitle"`
	TotalWeeks int            `json:"totalWeeks"`
	Phases     []RoadmapPhase `json:"phases"`
}

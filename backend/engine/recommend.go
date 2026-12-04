package engine

import (
	"fmt"
	"math"
	"sort"
	"strings"

	"courseai-backend/models"
)

var levelOrder = map[string]int{
	"Beginner":     1,
	"Intermediate": 2,
	"Advanced":     3,
}

func RecommendCourses(req models.RecommendRequest, courses []models.Course) []models.RecommendationResult {
	knownSet := make(map[string]bool)
	for _, s := range req.KnownSkills {
		knownSet[strings.ToLower(strings.TrimSpace(s))] = true
	}

	userLevelVal := levelOrder[req.Level]
	if userLevelVal == 0 {
		userLevelVal = 1
	}

	weeklyHours := req.HoursPerWeek
	if weeklyHours <= 0 {
		weeklyHours = 10
	}

	var results []models.RecommendationResult

	for _, c := range courses {
		if req.Track != "" && req.Track != "all" && !strings.EqualFold(c.Track, req.Track) {
			continue
		}
		if req.BudgetUSD == 0 && c.PriceUSD > 0 {
			continue
		}

		var reasons []string
		var warnings []string

		// 1. Skill Match / Novelty (35 pts): rewards courses teaching skills the user doesn't know yet
		newSkillsCount := 0
		for _, sk := range c.Skills {
			if !knownSet[strings.ToLower(sk)] {
				newSkillsCount++
			}
		}
		skillScore := 0
		if len(c.Skills) > 0 {
			ratio := float64(newSkillsCount) / float64(len(c.Skills))
			skillScore = int(math.Round(35.0 * ratio))
		}
		if newSkillsCount > 0 {
			reasons = append(reasons, fmt.Sprintf("Teaches %d new target skills you haven't logged yet.", newSkillsCount))
		}

		// 2. Level Fit & Prerequisites (20 pts)
		courseLevelVal := levelOrder[c.Level]
		diff := int(math.Abs(float64(userLevelVal - courseLevelVal)))
		levelScore := 20
		if diff == 1 {
			levelScore = 12
		} else if diff >= 2 {
			levelScore = 4
		}

		prereqPenalty := 0
		for _, pre := range c.Prerequisites {
			if !knownSet[strings.ToLower(pre)] {
				prereqPenalty += 12
				warnings = append(warnings, fmt.Sprintf("Missing prerequisite: %s. Take foundational material first.", pre))
			}
		}
		if prereqPenalty == 0 && diff == 0 {
			reasons = append(reasons, fmt.Sprintf("Matches your %s level with all prerequisites satisfied.", c.Level))
		}

		// 3. Budget Fit (15 pts)
		budgetScore := 0
		if c.PriceUSD == 0 {
			budgetScore = 15
			reasons = append(reasons, "100% Free open-access curriculum.")
		} else if req.BudgetUSD > 0 && c.PriceUSD <= req.BudgetUSD {
			budgetScore = 11
			reasons = append(reasons, fmt.Sprintf("Priced at $%d, within your $%d budget.", c.PriceUSD, req.BudgetUSD))
		} else {
			warnings = append(warnings, fmt.Sprintf("Costs $%d, exceeding your $%d budget.", c.PriceUSD, req.BudgetUSD))
		}

		// 4. Time Fit (10 pts)
		weeks := int(math.Ceil(float64(c.DurationHours) / float64(weeklyHours)))
		timeScore := 10
		if weeks > 16 {
			timeScore = 6
		}
		reasons = append(reasons, fmt.Sprintf("Completable in ≈%d weeks at %d hrs/week.", weeks, weeklyHours))

		// 5. Community User Rating (20 pts)
		ratingScore := int(math.Round(math.Max(0, (c.Rating-3.5)/1.5) * 20.0))
		if ratingScore > 20 {
			ratingScore = 20
		}
		reasons = append(reasons, fmt.Sprintf("Rated %.2f/5.0 across %d community learners.", c.Rating, c.RatingCount))

		total := skillScore + levelScore + budgetScore + timeScore + ratingScore - prereqPenalty
		if total < 0 {
			total = 0
		}
		if total > 100 {
			total = 100
		}

		results = append(results, models.RecommendationResult{
			Course: c,
			Score:  total,
			Breakdown: models.ScoreBreakdown{
				SkillMatch: skillScore,
				LevelFit:   levelScore,
				BudgetFit:  budgetScore,
				TimeFit:    timeScore,
				UserRating: ratingScore,
			},
			Reasons:  reasons,
			Warnings: warnings,
		})
	}

	sort.Slice(results, func(i, j int) bool {
		if results[i].Score != results[j].Score {
			return results[i].Score > results[j].Score
		}
		return results[i].Course.Rating > results[j].Course.Rating
	})

	return results
}

func BuildRoadmap(track string, courses []models.Course) models.RoadmapResponse {
	if track == "" || track == "all" {
		track = "web"
	}

	findByID := func(ids ...string) []models.Course {
		var out []models.Course
		for _, id := range ids {
			for _, c := range courses {
				if c.ID == id {
					out = append(out, c)
					break
				}
			}
		}
		return out
	}

	switch track {
	case "android":
		return models.RoadmapResponse{
			Track:      "android",
			TrackTitle: "Android Engineering Archive",
			TotalWeeks: 18,
			Phases: []models.RoadmapPhase{
				{
					ID: "andr-1", PhaseNumber: 1, Title: "Kotlin Language Foundations", JapaneseTag: "基礎文法",
					Goal: "Master idiomatic Kotlin syntax, null safety, sealed classes, and collections.", DurationWeeks: 4,
					Skills: []string{"kotlin", "oop", "lambdas"}, ProjectTitle: "CLI Habit Engine",
					ProjectDesc: "Build a pure-Kotlin domain engine managing streaks and sealed states.",
					Courses: findByID("android-jetbrains-koans"),
				},
				{
					ID: "andr-2", PhaseNumber: 2, Title: "Declarative UI with Jetpack Compose", JapaneseTag: "画面構築",
					Goal: "Build reactive screens with Material 3, state hoisting, and Compose Navigation.", DurationWeeks: 5,
					Skills: []string{"jetpack-compose", "material3", "viewmodel"}, ProjectTitle: "Multi-Screen Editorial Reader",
					ProjectDesc: "Create an offline-capable reader app with dynamic Material 3 theming.",
					Courses: findByID("android-google-compose", "android-meta-cert"),
				},
				{
					ID: "andr-3", PhaseNumber: 3, Title: "Coroutines, Room & Dependency Injection", JapaneseTag: "非同期と永続化",
					Goal: "Implement structured concurrency, local SQLite Room persistence, and Hilt DI.", DurationWeeks: 5,
					Skills: []string{"coroutines", "room", "hilt", "retrofit"}, ProjectTitle: "Offline-First Cache App",
					ProjectDesc: "Sync remote REST feeds into Room DB and stream updates via StateFlow.",
					Courses: findByID("android-coursera-compose", "android-udacity-nanodegree"),
				},
				{
					ID: "andr-4", PhaseNumber: 4, Title: "Clean Architecture & Production Release", JapaneseTag: "設計と公開",
					Goal: "Separate domain/data modules and ship automated UI tests.", DurationWeeks: 4,
					Skills: []string{"clean-architecture", "testing", "flow"}, ProjectTitle: "Play Store Capstone",
					ProjectDesc: "Modularized, tested Android application ready for Google Play console.",
					Courses: findByID("android-google-arch"),
				},
			},
		}
	case "data-ai":
		return models.RoadmapResponse{
			Track:      "data-ai",
			TrackTitle: "Data Science & AI/ML Archive",
			TotalWeeks: 16,
			Phases: []models.RoadmapPhase{
				{
					ID: "ai-1", PhaseNumber: 1, Title: "Python & Data Manipulation", JapaneseTag: "データ処理",
					Goal: "Analyze tabular datasets cleanly using NumPy and Pandas.", DurationWeeks: 3,
					Skills: []string{"python", "pandas", "numpy"}, ProjectTitle: "Exploratory Dataset Audit",
					ProjectDesc: "Clean and visualize a real-world multi-million-row public dataset.",
					Courses: findByID("ai-kaggle-python"),
				},
				{
					ID: "ai-2", PhaseNumber: 2, Title: "Classical Machine Learning", JapaneseTag: "機械学習",
					Goal: "Understand regression, classification, bias-variance, and gradient descent.", DurationWeeks: 6,
					Skills: []string{"machine-learning", "scikit-learn"}, ProjectTitle: "Predictive Pricing Engine",
					ProjectDesc: "Train and cross-validate boosted tree and linear baselines.",
					Courses: findByID("ai-andrew-ng-ml"),
				},
				{
					ID: "ai-3", PhaseNumber: 3, Title: "Deep Learning & PyTorch", JapaneseTag: "深層学習",
					Goal: "Train neural networks for computer vision and unstructured data.", DurationWeeks: 4,
					Skills: []string{"pytorch", "deep-learning", "cnn"}, ProjectTitle: "Custom Vision Classifier",
					ProjectDesc: "Fine-tune a ResNet/ConvNeXt classifier in PyTorch with reproducible metrics.",
					Courses: findByID("ai-fastai-coders", "ai-fcc-pytorch"),
				},
				{
					ID: "ai-4", PhaseNumber: 4, Title: "LLMs & Retrieval Pipelines", JapaneseTag: "大規模言語モデル",
					Goal: "Architect RAG pipelines, embeddings, and LoRA fine-tuning.", DurationWeeks: 3,
					Skills: []string{"llm", "transformers", "rag"}, ProjectTitle: "Domain RAG Assistant",
					ProjectDesc: "Build an evaluation-backed document QA system.",
					Courses: findByID("ai-deeplearning-llm"),
				},
			},
		}
	case "cybersecurity":
		return models.RoadmapResponse{
			Track:      "cybersecurity",
			TrackTitle: "Cybersecurity & AppSec Archive",
			TotalWeeks: 14,
			Phases: []models.RoadmapPhase{
				{
					ID: "sec-1", PhaseNumber: 1, Title: "Networking & Linux Foundations", JapaneseTag: "通信基礎",
					Goal: "Master TCP/IP, DNS, HTTP headers, and Linux permissions.", DurationWeeks: 4,
					Skills: []string{"tcp-ip", "linux", "firewalls"}, ProjectTitle: "Packet Capture Dissection",
					ProjectDesc: "Audit anomalous network traffic captures in Wireshark.",
					Courses: findByID("cyber-tryhackme-presec"),
				},
				{
					ID: "sec-2", PhaseNumber: 2, Title: "SOC Monitoring & Incident Defense", JapaneseTag: "監視防衛",
					Goal: "Analyze SIEM alerts and implement defensive controls.", DurationWeeks: 5,
					Skills: []string{"siem", "wireshark", "nist"}, ProjectTitle: "Threat Triage Playbook",
					ProjectDesc: "Write reproducible SIEM correlation queries and incident logs.",
					Courses: findByID("cyber-google-cert"),
				},
				{
					ID: "sec-3", PhaseNumber: 3, Title: "Offensive Pentesting & AppSec", JapaneseTag: "脆弱性診断",
					Goal: "Identify and remediate OWASP Top 10 web vulnerabilities.", DurationWeeks: 5,
					Skills: []string{"burp-suite", "sql-injection", "xss"}, ProjectTitle: "Full Web Audit Report",
					ProjectDesc: "Conduct ethical reconnaissance and document remediation patches.",
					Courses: findByID("cyber-tryhackme-jr", "cyber-portswigger"),
				},
			},
		}
	case "cloud-devops":
		return models.RoadmapResponse{
			Track:      "cloud-devops",
			TrackTitle: "Cloud, Go & DevOps Archive",
			TotalWeeks: 14,
			Phases: []models.RoadmapPhase{
				{
					ID: "cld-1", PhaseNumber: 1, Title: "AWS Cloud Architecture", JapaneseTag: "クラウド基礎",
					Goal: "Design secure VPCs, IAM roles, and serverless cloud workloads.", DurationWeeks: 4,
					Skills: []string{"aws", "vpc", "iam"}, ProjectTitle: "Multi-AZ Cloud Topology",
					ProjectDesc: "Deploy a fault-tolerant load-balanced AWS environment.",
					Courses: findByID("cloud-aws-saa"),
				},
				{
					ID: "cld-2", PhaseNumber: 2, Title: "Docker & Kubernetes Clusters", JapaneseTag: "コンテナ技術",
					Goal: "Containerize workloads and orchestrate Kubernetes deployments.", DurationWeeks: 5,
					Skills: []string{"docker", "kubernetes", "helm"}, ProjectTitle: "K8s Production Cluster",
					ProjectDesc: "Configure auto-scaling Deployments, Ingress routing, and RBAC.",
					Courses: findByID("cloud-kodekloud-k8s"),
				},
				{
					ID: "cld-3", PhaseNumber: 3, Title: "Terraform IaC & Golang Services", JapaneseTag: "自動構築とGo",
					Goal: "Provision infrastructure as code and build fast Go microservices.", DurationWeeks: 5,
					Skills: []string{"terraform", "golang", "grpc"}, ProjectTitle: "Go + Terraform Platform",
					ProjectDesc: "Ship a containerized Golang API provisioned via Terraform CI.",
					Courses: findByID("cloud-fcc-terraform", "cloud-go-microservices"),
				},
			},
		}
	case "design":
		return models.RoadmapResponse{
			Track:      "design",
			TrackTitle: "UI/UX & Product Design Archive",
			TotalWeeks: 12,
			Phases: []models.RoadmapPhase{
				{
					ID: "des-1", PhaseNumber: 1, Title: "User Research & Wireframing", JapaneseTag: "調査設計",
					Goal: "Conduct user interviews, journey mapping, and low-fidelity flows.", DurationWeeks: 5,
					Skills: []string{"user-research", "wireframing", "usability-testing"}, ProjectTitle: "UX Case Study 01",
					ProjectDesc: "Complete a research-backed product redesign case study.",
					Courses: findByID("design-google-ux"),
				},
				{
					ID: "des-2", PhaseNumber: 2, Title: "Visual Craft & Accessibility", JapaneseTag: "視覚設計",
					Goal: "Master typography hierarchy, contrast ratios, and heuristics.", DurationWeeks: 3,
					Skills: []string{"typography", "accessibility", "hci"}, ProjectTitle: "Editorial Interface System",
					ProjectDesc: "Craft a WCAG AA compliant high-contrast editorial interface.",
					Courses: findByID("design-code-ui", "design-ixdf-usability"),
				},
				{
					ID: "des-3", PhaseNumber: 3, Title: "Scalable Design Systems", JapaneseTag: "体系化",
					Goal: "Build multi-brand Figma token variables and component kits.", DurationWeeks: 4,
					Skills: []string{"figma", "design-tokens", "variables"}, ProjectTitle: "Tokenized UI Library",
					ProjectDesc: "Publish a clean Figma design system synced to CSS variables.",
					Courses: findByID("design-figma-systems"),
				},
			},
		}
	default: // web
		return models.RoadmapResponse{
			Track:      "web",
			TrackTitle: "Full-Stack Web Engineering Archive",
			TotalWeeks: 18,
			Phases: []models.RoadmapPhase{
				{
					ID: "web-1", PhaseNumber: 1, Title: "Semantic HTML, CSS & Git Workflow", JapaneseTag: "基礎設計",
					Goal: "Build accessible responsive interfaces and master local Git workflows.", DurationWeeks: 4,
					Skills: []string{"html", "css", "grid", "git"}, ProjectTitle: "Editorial Portfolio Site",
					ProjectDesc: "Responsive multi-page site built with CSS Grid and semantic landmarks.",
					Courses: findByID("web-freecodecamp-rwd", "web-odin-foundations"),
				},
				{
					ID: "web-2", PhaseNumber: 2, Title: "Computer Science & Core JavaScript", JapaneseTag: "計算とJS",
					Goal: "Master algorithms, asynchronous JS, closures, and DOM APIs.", DurationWeeks: 5,
					Skills: []string{"javascript", "algorithms", "async", "sql"}, ProjectTitle: "Interactive Data Dashboard",
					ProjectDesc: "Fetch live REST endpoints with clean async state handling.",
					Courses: findByID("web-cs50x", "web-udemy-js-zero"),
				},
				{
					ID: "web-3", PhaseNumber: 3, Title: "React, Node & Full-Stack Systems", JapaneseTag: "反応型UI",
					Goal: "Architect React apps backed by Node.js, databases, and automated tests.", DurationWeeks: 6,
					Skills: []string{"react", "nodejs", "graphql", "testing"}, ProjectTitle: "Full-Stack Web App",
					ProjectDesc: "Authenticated application with unit and integration tests.",
					Courses: findByID("web-fullstackopen", "web-scrimba-frontend"),
				},
				{
					ID: "web-4", PhaseNumber: 4, Title: "TypeScript & Next.js App Router", JapaneseTag: "本番構成",
					Goal: "Ship type-safe Server Components and optimize Core Web Vitals.", DurationWeeks: 3,
					Skills: []string{"typescript", "nextjs", "performance"}, ProjectTitle: "Production Portal",
					ProjectDesc: "Full-stack Next.js frontend wired to a high-speed Go API.",
					Courses: findByID("web-fem-typescript"),
				},
			},
		}
	}
}

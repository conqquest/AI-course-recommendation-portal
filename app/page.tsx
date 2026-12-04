"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  fetchCoursesFromGo,
  SHOWCASE_COURSES,
  TRACK_FILTERS,
} from "@/lib/api";
import { CourseItem, TrackId } from "@/types";
import { CourseSpine } from "@/components/CourseSpine";
import { CourseCover } from "@/components/CourseCover";
import { CourseModal, GoApiModal } from "@/components/CourseModal";

export default function FrontPage() {
  const [activeTrack, setActiveTrack] = React.useState<TrackId>("all");
  const [courses, setCourses] = React.useState<CourseItem[]>(SHOWCASE_COURSES);
  const [activeIndex, setActiveIndex] = React.useState<number>(4);
  const [apiSource, setApiSource] = React.useState<
    "golang-api" | "preview-fallback"
  >("preview-fallback");
  const [inspectCourse, setInspectCourse] = React.useState<CourseItem | null>(
    null
  );
  const [apiModalOpen, setApiModalOpen] = React.useState<boolean>(false);

  const loadFromGo = React.useCallback(async (track: TrackId) => {
    const res = await fetchCoursesFromGo({ track });
    setCourses(res.items);
    setApiSource(res.source);
    if (track === "all") {
      // Center on Android Basics with Compose (the crimson cover) if available
      const composeIdx = res.items.findIndex(
        (c) => c.id === "android-google-compose"
      );
      setActiveIndex(
        composeIdx >= 0 ? composeIdx : Math.floor(res.items.length / 2)
      );
    } else {
      setActiveIndex(Math.floor(res.items.length / 2));
    }
  }, []);

  React.useEffect(() => {
    loadFromGo(activeTrack);
  }, [activeTrack, loadFromGo]);

  const handlePrev = React.useCallback(() => {
    setCourses((prevCourses) => {
      if (prevCourses.length === 0) return prevCourses;
      setActiveIndex((prevIdx) =>
        prevIdx <= 0 ? prevCourses.length - 1 : prevIdx - 1
      );
      return prevCourses;
    });
  }, []);

  const handleNext = React.useCallback(() => {
    setCourses((prevCourses) => {
      if (prevCourses.length === 0) return prevCourses;
      setActiveIndex((prevIdx) =>
        prevIdx >= prevCourses.length - 1 ? 0 : prevIdx + 1
      );
      return prevCourses;
    });
  }, []);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (inspectCourse || apiModalOpen) {
        if (e.key === "Escape") {
          setInspectCourse(null);
          setApiModalOpen(false);
        }
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePrev, handleNext, inspectCourse, apiModalOpen]);

  const safeIndex =
    courses.length > 0 ? Math.min(activeIndex, courses.length - 1) : 0;
  const activeCourse = courses[safeIndex] || null;

  const leftSpines = courses.slice(0, safeIndex);
  const rightSpines = courses.slice(safeIndex + 1);

  return (
    <div className="min-h-screen w-full bg-[#1C1C1C] archival-grain text-[#ECEAE4] flex flex-col justify-between overflow-hidden select-none">
      {/* ================================================================ */}
      {/* TOP BAR                                                          */}
      {/* ================================================================ */}
      <header className="w-full max-w-[1360px] mx-auto px-5 sm:px-10 pt-6 sm:pt-8 pb-3 flex items-center justify-between gap-4">
        {/* Left Rectangular Button */}
        <button
          type="button"
          onClick={() => {
            if (activeTrack !== "all") {
              setActiveTrack("all");
            } else {
              setApiModalOpen(true);
            }
          }}
          className="border border-white/30 px-3 py-1.5 text-[10px] font-mono tracking-[0.14em] uppercase text-[#D8D6D0] hover:border-white hover:text-white transition-colors"
        >
          {activeTrack !== "all" ? "BACK / 戻る" : "BACK / 背面"}
        </button>

        {/* Center Bilingual Brand Seal */}
        <div className="flex items-center gap-2">
          <div
            aria-hidden="true"
            className="grid grid-cols-2 gap-[1px] text-[#D95338] font-serif font-bold text-[12px] sm:text-[13px] leading-[1.02] tracking-tighter"
          >
            <span>課</span>
            <span>知</span>
            <span>程</span>
            <span>能</span>
          </div>

          <div className="flex flex-col text-left leading-[1.08] font-sans font-semibold text-[10px] sm:text-[11px] tracking-[0.16em] uppercase text-[#F4F2ED]">
            <span>COURSE</span>
            <span>PORTAL</span>
          </div>
        </div>

        {/* Right Nav + Career Span */}
        <div className="flex items-center gap-4 text-[10px] font-mono tracking-[0.14em] uppercase text-[#A4A29C]">
          <nav className="hidden md:flex items-center gap-3">
            <Link href="/catalog" className="hover:text-white transition-colors">
              CATALOG
            </Link>
            <span className="text-white/25">/</span>
            <Link href="/recommend" className="hover:text-white transition-colors">
              RECOMMEND
            </Link>
            <span className="text-white/25">/</span>
            <Link href="/roadmap" className="hover:text-white transition-colors">
              ROADMAP
            </Link>
          </nav>
          <span className="hidden lg:inline text-white/25">·</span>
          <span className="hidden sm:inline">2024~2026年</span>
        </div>
      </header>

      {/* ================================================================ */}
      {/* CENTER ARCHIVE STAGE                                             */}
      {/* ================================================================ */}
      <main className="flex-1 flex flex-col items-center justify-center w-full py-4 sm:py-6">
        {/* Segmented Track Filter Bar */}
        <nav
          aria-label="Course track filter"
          className="mb-8 sm:mb-10 px-4 max-w-full overflow-x-auto no-scrollbar"
        >
          <div className="inline-flex border border-white/30 divide-x divide-white/30">
            {TRACK_FILTERS.map((filter) => {
              const isActive = activeTrack === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setActiveTrack(filter.id)}
                  className={`px-2.5 sm:px-3.5 py-1 text-[9px] sm:text-[10px] font-mono tracking-[0.12em] uppercase whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-[#EAE8E3] text-[#1B1B1B] font-semibold"
                      : "bg-transparent text-[#C4C2BC] hover:text-white hover:bg-white/5"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Horizontal VHS Spines & Tilted Center Cover Shelf */}
        {activeCourse ? (
          <div className="relative w-full flex items-center justify-center px-2 sm:px-6 overflow-hidden min-h-[290px] sm:min-h-[340px]">
            <div className="flex items-center justify-center gap-2.5 sm:gap-5 transition-all duration-300">
              {/* Left Spines */}
              <div className="hidden sm:flex items-center justify-end gap-2.5 sm:gap-4">
                {leftSpines.slice(-5).map((course) => {
                  const idx = courses.findIndex((c) => c.id === course.id);
                  return (
                    <CourseSpine
                      key={course.id}
                      course={course}
                      onClick={() => setActiveIndex(idx)}
                    />
                  );
                })}
              </div>

              {/* Mobile Left Preview */}
              <div className="flex sm:hidden items-center justify-end gap-2">
                {leftSpines.slice(-2).map((course) => {
                  const idx = courses.findIndex((c) => c.id === course.id);
                  return (
                    <CourseSpine
                      key={course.id}
                      course={course}
                      onClick={() => setActiveIndex(idx)}
                    />
                  );
                })}
              </div>

              {/* Center Active Tilted Cover Sleeve */}
              <CourseCover
                course={activeCourse}
                onInspect={() => setInspectCourse(activeCourse)}
              />

              {/* Right Spines */}
              <div className="hidden sm:flex items-center justify-start gap-2.5 sm:gap-4">
                {rightSpines.slice(0, 5).map((course) => {
                  const idx = courses.findIndex((c) => c.id === course.id);
                  return (
                    <CourseSpine
                      key={course.id}
                      course={course}
                      onClick={() => setActiveIndex(idx)}
                    />
                  );
                })}
              </div>

              {/* Mobile Right Preview */}
              <div className="flex sm:hidden items-center justify-start gap-2">
                {rightSpines.slice(0, 2).map((course) => {
                  const idx = courses.findIndex((c) => c.id === course.id);
                  return (
                    <CourseSpine
                      key={course.id}
                      course={course}
                      onClick={() => setActiveIndex(idx)}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="py-20 text-xs font-mono text-[#8E8C86] uppercase tracking-widest">
            No courses found
          </div>
        )}

        {/* Active Item Title Block + Flanking Arrows */}
        {activeCourse && (
          <div className="w-full max-w-[1160px] mx-auto px-6 sm:px-12 mt-6 sm:mt-8 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous course"
              className="p-2 text-[#A6A49E] hover:text-white transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
            >
              <ArrowLeft className="h-4 w-4 stroke-[1.5]" />
            </button>

            <div className="text-center space-y-1">
              <Link
                href={`/courses/${activeCourse.id}`}
                className="group inline-block focus:outline-none"
              >
                <h1 className="font-serif text-2xl sm:text-[28px] font-normal tracking-tight text-[#F2F0EB] group-hover:text-white transition-colors">
                  {activeCourse.title}
                </h1>
              </Link>
              <p className="text-[10px] sm:text-[11px] font-mono tracking-[0.2em] uppercase text-[#D95338]">
                {activeCourse.subtitle}
                {activeCourse.japaneseTag
                  ? ` / ${activeCourse.japaneseTag}`
                  : ""}
              </p>
              <p className="text-[11px] font-mono text-[#A6A49E] tracking-wider">
                {activeCourse.year} · ★ {activeCourse.rating.toFixed(2)} (
                {activeCourse.ratingCount.toLocaleString()}) ·{" "}
                {activeCourse.priceUSD === 0
                  ? "FREE"
                  : `$${activeCourse.priceUSD}`}
              </p>
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next course"
              className="p-2 text-[#A6A49E] hover:text-white transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-white/40"
            >
              <ArrowRight className="h-4 w-4 stroke-[1.5]" />
            </button>
          </div>
        )}

        {/* Mobile Quick Links */}
        <div className="md:hidden flex items-center gap-3 mt-5 text-[10px] font-mono tracking-[0.14em] uppercase text-[#A4A29C]">
          <Link href="/catalog" className="border border-white/25 px-2.5 py-1 hover:text-white">
            CATALOG
          </Link>
          <Link href="/recommend" className="border border-white/25 px-2.5 py-1 hover:text-white">
            RECOMMEND
          </Link>
          <Link href="/roadmap" className="border border-white/25 px-2.5 py-1 hover:text-white">
            ROADMAP
          </Link>
        </div>
      </main>

      {/* ================================================================ */}
      {/* BOTTOM FOOTER BAR                                                */}
      {/* ================================================================ */}
      <footer className="w-full max-w-[1360px] mx-auto px-5 sm:px-10 pb-5 sm:pb-7 pt-3 flex items-center justify-between text-[9px] sm:text-[10px] font-mono tracking-[0.14em] uppercase text-[#9A9892]">
        <span>© ALL RIGHTS RESERVED.</span>

        <button
          type="button"
          onClick={() => setApiModalOpen(true)}
          className="hover:text-white transition-colors flex items-center gap-2"
        >
          <span
            className={`inline-block w-1.5 h-1.5 rounded-full ${
              apiSource === "golang-api" ? "bg-emerald-400" : "bg-[#D95338]"
            }`}
          />
          <span>GO / API</span>
        </button>
      </footer>

      {/* Modals */}
      <CourseModal
        course={inspectCourse}
        onClose={() => setInspectCourse(null)}
      />
      <GoApiModal
        open={apiModalOpen}
        apiSource={apiSource}
        onClose={() => setApiModalOpen(false)}
        onRetry={() => loadFromGo(activeTrack)}
      />
    </div>
  );
}

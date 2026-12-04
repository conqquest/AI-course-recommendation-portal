"use client";

import * as React from "react";
import Link from "next/link";
import { ArchiveChrome } from "@/components/ArchiveChrome";
import { fetchCoursesFromGo, TRACK_FILTERS } from "@/lib/api";
import { CourseItem, TrackId } from "@/types";
import { Search, Star, Clock, ArrowUpRight } from "lucide-react";

export default function CatalogPage() {
  const [courses, setCourses] = React.useState<CourseItem[]>([]);
  const [source, setSource] = React.useState<"golang-api" | "preview-fallback">(
    "preview-fallback"
  );
  const [track, setTrack] = React.useState<TrackId>("all");
  const [level, setLevel] = React.useState<string>("all");
  const [sortBy, setSortBy] = React.useState<string>("rating");
  const [search, setSearch] = React.useState<string>("");
  const [loading, setLoading] = React.useState<boolean>(true);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    const timer = setTimeout(async () => {
      const res = await fetchCoursesFromGo({
        track,
        q: search,
        level,
        sort: sortBy,
      });
      if (active) {
        setCourses(res.items);
        setSource(res.source);
        setLoading(false);
      }
    }, 150);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [track, search, level, sortBy]);

  return (
    <ArchiveChrome>
      <div className="space-y-8">
        {/* Page Title Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/15 pb-6">
          <div>
            <div className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#D95338]">
              COMPLETE INDEX / 全コース一覧
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#F5F3EE] mt-1">
              Course Archive & Community Ratings
            </h1>
            <p className="text-xs font-mono text-[#8E8C86] mt-1.5">
              Curated internet courses ranked dynamically by learner ratings. Click any entry to submit your own review.
            </p>
          </div>

          <div className="text-[10px] font-mono tracking-[0.14em] uppercase text-[#A4A29C]">
            {courses.length} ENTRIES · {source === "golang-api" ? "LIVE GO API" : "PREVIEW"}
          </div>
        </div>

        {/* Filter Controls */}
        <div className="space-y-4">
          {/* Segmented Track Bar */}
          <div className="overflow-x-auto no-scrollbar">
            <div className="inline-flex border border-white/30 divide-x divide-white/30">
              {TRACK_FILTERS.map((f) => {
                const isActive = track === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setTrack(f.id)}
                    className={`px-3 py-1.5 text-[10px] font-mono tracking-[0.12em] uppercase whitespace-nowrap transition-colors ${
                      isActive
                        ? "bg-[#EAE8E3] text-[#1B1B1B] font-semibold"
                        : "text-[#C4C2BC] hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search, Level, Sort */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#8E8C86]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="SEARCH TITLE, PROVIDER, OR SKILL..."
                className="w-full h-10 bg-[#151515] border border-white/25 pl-9 pr-3 text-[11px] font-mono tracking-wider text-[#ECEAE4] placeholder:text-[#6E6C66] focus:outline-none focus:border-white"
              />
            </div>

            <div className="sm:col-span-3">
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                aria-label="Filter by level"
                className="w-full h-10 bg-[#151515] border border-white/25 px-3 text-[11px] font-mono uppercase tracking-wider text-[#ECEAE4] focus:outline-none focus:border-white"
              >
                <option value="all">LEVEL: ALL</option>
                <option value="Beginner">BEGINNER</option>
                <option value="Intermediate">INTERMEDIATE</option>
                <option value="Advanced">ADVANCED</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort courses"
                className="w-full h-10 bg-[#151515] border border-white/25 px-3 text-[11px] font-mono uppercase tracking-wider text-[#ECEAE4] focus:outline-none focus:border-white"
              >
                <option value="rating">SORT: USER RATING</option>
                <option value="reviews">SORT: MOST REVIEWED</option>
                <option value="duration">SORT: SHORTEST</option>
                <option value="newest">SORT: NEWEST</option>
              </select>
            </div>
          </div>
        </div>

        {/* Courses Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-56 border border-white/15 bg-[#171717] animate-pulse"
              />
            ))}
          </div>
        ) : courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map((c) => (
              <Link
                key={c.id}
                href={`/courses/${c.id}`}
                className="group relative border border-white/20 bg-[#171717] hover:border-white/70 transition-colors p-5 flex flex-col justify-between"
              >
                {/* Left archival spine color stripe */}
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1.5"
                  style={{ backgroundColor: c.spine.bg }}
                />

                <div className="pl-2 space-y-3">
                  <div className="flex items-center justify-between text-[10px] font-mono tracking-[0.14em] uppercase">
                    <span className="text-[#A4A29C]">{c.provider}</span>
                    <span className="text-[#D95338]">{c.level}</span>
                  </div>

                  <div>
                    <h2 className="font-serif text-xl text-[#F4F2ED] group-hover:text-white leading-snug">
                      {c.title}
                    </h2>
                    <p className="text-[10px] font-mono tracking-[0.16em] uppercase text-[#8E8C86] mt-0.5">
                      {c.subtitle}
                    </p>
                  </div>

                  <p className="text-xs text-[#B8B5AE] leading-relaxed line-clamp-2">
                    {c.description}
                  </p>

                  <div className="flex flex-wrap gap-1">
                    {c.skills.slice(0, 4).map((sk) => (
                      <span
                        key={sk}
                        className="border border-white/15 px-1.5 py-0.5 text-[9px] font-mono uppercase text-[#C4C2BC]"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pl-2 mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 text-[#E2A03F] font-semibold">
                      <Star className="h-3 w-3 fill-current" />
                      {c.rating.toFixed(2)}
                    </span>
                    <span className="text-[#8E8C86]">
                      ({c.ratingCount.toLocaleString()})
                    </span>
                    <span className="flex items-center gap-1 text-[#8E8C86]">
                      <Clock className="h-3 w-3" />
                      {c.durationHours}h
                    </span>
                  </div>

                  <span className="text-[#ECEAE4] font-semibold flex items-center gap-1">
                    {c.priceUSD === 0 ? "FREE" : `$${c.priceUSD}`}
                    <ArrowUpRight className="h-3 w-3 text-[#8E8C86] group-hover:text-white transition-colors" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-white/25 p-12 text-center space-y-2">
            <p className="font-serif text-xl text-[#F2F0EB]">
              No matching archive entries
            </p>
            <p className="text-xs font-mono text-[#8E8C86]">
              Try clearing your search query or switching tracks.
            </p>
          </div>
        )}
      </div>
    </ArchiveChrome>
  );
}

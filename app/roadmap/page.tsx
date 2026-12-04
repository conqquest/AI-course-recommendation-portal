"use client";

import * as React from "react";
import Link from "next/link";
import { ArchiveChrome } from "@/components/ArchiveChrome";
import { fetchRoadmapFromGo, TRACK_FILTERS } from "@/lib/api";
import { RoadmapResponse } from "@/types";
import { ArrowUpRight, Star, Clock, FolderGit2 } from "lucide-react";

const ROADMAP_TRACKS = TRACK_FILTERS.filter((t) => t.id !== "all");

export default function RoadmapPage() {
  const [track, setTrack] = React.useState<string>("web");
  const [roadmap, setRoadmap] = React.useState<RoadmapResponse | null>(null);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fetchRoadmapFromGo(track)
      .then((data) => {
        if (active) {
          setRoadmap(data);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load roadmap from Golang backend"
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [track]);

  return (
    <ArchiveChrome>
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/15 pb-6">
          <div>
            <div className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#D95338]">
              CAREER SEQUENCE / 学習工程表
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#F5F3EE] mt-1">
              {roadmap?.trackTitle || "Career Roadmap Archive"}
            </h1>
            <p className="text-xs font-mono text-[#8E8C86] mt-1.5">
              Sequential milestone phases served from Golang (`GET /api/roadmap`) linking directly to curated internet courses.
            </p>
          </div>

          {roadmap && (
            <div className="text-[10px] font-mono tracking-[0.14em] uppercase text-[#A4A29C]">
              {roadmap.phases.length} PHASES · ≈ {roadmap.totalWeeks} WEEKS TOTAL
            </div>
          )}
        </div>

        {/* Track Switcher Segmented Bar */}
        <div className="overflow-x-auto no-scrollbar">
          <div className="inline-flex border border-white/30 divide-x divide-white/30">
            {ROADMAP_TRACKS.map((t) => {
              const isActive = track === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTrack(t.id)}
                  className={`px-3.5 py-1.5 text-[10px] font-mono tracking-[0.12em] uppercase whitespace-nowrap transition-colors ${
                    isActive
                      ? "bg-[#EAE8E3] text-[#1B1B1B] font-semibold"
                      : "text-[#C4C2BC] hover:text-white hover:bg-white/5"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-44 border border-white/15 bg-[#171717] animate-pulse"
              />
            ))}
          </div>
        )}

        {error && (
          <div className="border border-[#D95338]/50 bg-[#D95338]/10 p-6 text-xs font-mono text-[#D95338]">
            {error}
          </div>
        )}

        {!loading && roadmap && (
          <div className="space-y-6">
            {roadmap.phases.map((phase) => (
              <section
                key={phase.id}
                className="border border-white/25 bg-[#171717] p-6 sm:p-8 space-y-6"
              >
                {/* Phase Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/15 pb-4">
                  <div>
                    <div className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#D95338]">
                      PHASE 0{phase.phaseNumber} / {phase.japaneseTag}
                    </div>
                    <h2 className="font-serif text-2xl sm:text-3xl text-[#F5F3EE] mt-1">
                      {phase.title}
                    </h2>
                    <p className="text-xs text-[#B8B5AE] mt-1">{phase.goal}</p>
                  </div>

                  <div className="border border-white/25 px-3 py-1.5 text-[10px] font-mono uppercase tracking-widest text-[#ECEAE4] self-start sm:self-center flex items-center gap-1.5">
                    <Clock className="h-3 w-3 text-[#D95338]" />
                    <span>{phase.durationWeeks} WEEKS</span>
                  </div>
                </div>

                {/* Skills + Capstone */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-5 space-y-3">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#8E8C86] block">
                      Target Competencies
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {phase.skills.map((sk) => (
                        <span
                          key={sk}
                          className="border border-white/20 px-2 py-0.5 text-[10px] font-mono uppercase text-[#ECEAE4]"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>

                    <div className="border border-white/15 bg-[#121213] p-4 space-y-1.5 mt-3">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-[#D95338]">
                        <FolderGit2 className="h-3.5 w-3.5" />
                        <span>CAPSTONE: {phase.projectTitle}</span>
                      </div>
                      <p className="text-xs text-[#B8B5AE] leading-relaxed">
                        {phase.projectDesc}
                      </p>
                    </div>
                  </div>

                  {/* Assigned Courses */}
                  <div className="lg:col-span-7 space-y-3">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#8E8C86] block">
                      Recommended Courses ({phase.courses.length})
                    </span>

                    <div className="space-y-2.5">
                      {phase.courses.map((c) => (
                        <Link
                          key={c.id}
                          href={`/courses/${c.id}`}
                          className="group relative flex items-center justify-between gap-4 border border-white/20 bg-[#141415] hover:border-white/70 p-4 transition-colors"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute inset-y-0 left-0 w-1"
                            style={{ backgroundColor: c.spine.bg }}
                          />
                          <div className="pl-2 min-w-0">
                            <div className="text-[10px] font-mono uppercase text-[#8E8C86]">
                              {c.provider} · {c.level} ·{" "}
                              {c.priceUSD === 0 ? "FREE" : `$${c.priceUSD}`}
                            </div>
                            <div className="font-serif text-lg text-[#F4F2ED] group-hover:text-white truncate">
                              {c.title}
                            </div>
                          </div>

                          <div className="flex items-center gap-3 flex-shrink-0 text-[11px] font-mono">
                            <span className="flex items-center gap-1 text-[#E2A03F]">
                              <Star className="h-3 w-3 fill-current" />
                              {c.rating.toFixed(2)}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#8E8C86] group-hover:text-white" />
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </ArchiveChrome>
  );
}

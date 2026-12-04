"use client";

import * as React from "react";
import Link from "next/link";
import { ArchiveChrome } from "@/components/ArchiveChrome";
import { fetchRecommendationsFromGo, TRACK_FILTERS } from "@/lib/api";
import { RecommendationResult, TrackId } from "@/types";
import {
  Sparkles,
  Star,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  Clock,
} from "lucide-react";

const COMMON_SKILLS = [
  "html",
  "css",
  "javascript",
  "typescript",
  "react",
  "kotlin",
  "jetpack-compose",
  "python",
  "linux",
  "docker",
  "aws",
  "figma",
  "git",
];

export default function RecommendPage() {
  const [track, setTrack] = React.useState<TrackId>("web");
  const [level, setLevel] = React.useState<string>("Beginner");
  const [budgetUSD, setBudgetUSD] = React.useState<number>(0);
  const [hoursPerWeek, setHoursPerWeek] = React.useState<number>(10);
  const [knownSkills, setKnownSkills] = React.useState<string[]>([]);

  const [results, setResults] = React.useState<RecommendationResult[]>([]);
  const [loading, setLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);

  const toggleSkill = (sk: string) => {
    setKnownSkills((prev) =>
      prev.includes(sk) ? prev.filter((item) => item !== sk) : [...prev, sk]
    );
  };

  const runEngine = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchRecommendationsFromGo({
        track,
        level,
        budgetUSD,
        hoursPerWeek,
        knownSkills,
      });
      setResults(data || []);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not reach Golang recommendation engine on :8080"
      );
    } finally {
      setLoading(false);
    }
  }, [track, level, budgetUSD, hoursPerWeek, knownSkills]);

  React.useEffect(() => {
    runEngine();
  }, [runEngine]);

  return (
    <ArchiveChrome>
      <div className="space-y-8">
        {/* Header */}
        <div className="border-b border-white/15 pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#D95338]">
              GOLANG ENGINE / 推奨システム
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#F5F3EE] mt-1">
              Course Recommendation Studio
            </h1>
            <p className="text-xs font-mono text-[#8E8C86] mt-1.5">
              Scored server-side by the Golang engine across skill gap, level fit, budget, weekly time, and live user ratings.
            </p>
          </div>
          <span className="text-[10px] font-mono tracking-[0.14em] uppercase text-[#A4A29C]">
            POST /API/RECOMMEND
          </span>
        </div>

        {/* Two-Column Layout: Constraints Form (Left) + Ranked Output (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Form Controls */}
          <aside className="lg:col-span-4 space-y-5 border border-white/25 bg-[#161616] p-6 h-fit">
            <div>
              <span className="text-[10px] font-mono tracking-[0.18em] uppercase text-[#D95338] block">
                PARAMETERS
              </span>
              <h2 className="font-serif text-xl text-[#F5F3EE] mt-0.5">
                Learner Profile
              </h2>
            </div>

            {/* Track */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-wider text-[#8E8C86] block">
                Learning Track
              </label>
              <select
                value={track}
                onChange={(e) => setTrack(e.target.value as TrackId)}
                className="w-full h-10 bg-[#111] border border-white/25 px-3 text-xs font-mono uppercase text-[#ECEAE4] focus:outline-none focus:border-white"
              >
                {TRACK_FILTERS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Level */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono uppercase tracking-wider text-[#8E8C86] block">
                Experience Level
              </label>
              <div className="grid grid-cols-3 border border-white/25 divide-x divide-white/25">
                {["Beginner", "Intermediate", "Advanced"].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevel(lvl)}
                    className={`py-2 text-[10px] font-mono uppercase transition-colors ${
                      level === lvl
                        ? "bg-[#EAE8E3] text-[#1B1B1B] font-semibold"
                        : "text-[#C4C2BC] hover:bg-white/5"
                    }`}
                  >
                    {lvl.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>

            {/* Budget */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider">
                <span className="text-[#8E8C86]">Max Budget ($USD)</span>
                <span className="text-[#D95338]">
                  {budgetUSD === 0 ? "FREE ONLY ($0)" : `$${budgetUSD}`}
                </span>
              </div>
              <div className="grid grid-cols-4 border border-white/25 divide-x divide-white/25">
                {[0, 25, 50, 150].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setBudgetUSD(amt)}
                    className={`py-2 text-[10px] font-mono uppercase transition-colors ${
                      budgetUSD === amt
                        ? "bg-[#EAE8E3] text-[#1B1B1B] font-semibold"
                        : "text-[#C4C2BC] hover:bg-white/5"
                    }`}
                  >
                    {amt === 0 ? "FREE" : `$${amt}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Weekly Hours */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider">
                <span className="text-[#8E8C86]">Weekly Commitment</span>
                <span className="text-[#ECEAE4]">{hoursPerWeek} HRS/WK</span>
              </div>
              <input
                type="range"
                min={2}
                max={40}
                value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(Number(e.target.value))}
                className="w-full accent-[#D95338] cursor-pointer"
              />
            </div>

            {/* Known Skills */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono uppercase tracking-wider text-[#8E8C86] block">
                Known Skills (Exclude Redundancy)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_SKILLS.map((sk) => {
                  const active = knownSkills.includes(sk);
                  return (
                    <button
                      key={sk}
                      type="button"
                      onClick={() => toggleSkill(sk)}
                      className={`px-2 py-1 text-[10px] font-mono uppercase border transition-colors ${
                        active
                          ? "bg-[#D95338] border-[#D95338] text-white font-semibold"
                          : "border-white/20 text-[#A4A29C] hover:border-white/50"
                      }`}
                    >
                      {sk}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={runEngine}
              disabled={loading}
              className="w-full bg-[#ECEAE4] text-[#1B1B1B] py-2.5 text-[10px] font-mono font-semibold tracking-[0.16em] uppercase hover:bg-white transition-colors flex items-center justify-center gap-2"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{loading ? "COMPUTING..." : "COMPUTE RECOMMENDATIONS"}</span>
            </button>
          </aside>

          {/* Ranked Results */}
          <div className="lg:col-span-8 space-y-4">
            {error && (
              <div className="border border-[#D95338]/50 bg-[#D95338]/10 p-5 text-xs font-mono text-[#D95338]">
                {error}
              </div>
            )}

            {!loading && results.length === 0 && !error && (
              <div className="border border-dashed border-white/25 p-12 text-center text-xs font-mono text-[#8E8C86]">
                No courses matched these strict filters. Try raising your budget above $0 or switching tracks.
              </div>
            )}

            {results.map((rec, index) => (
              <div
                key={rec.course.id}
                className="relative border border-white/20 bg-[#171717] p-6 space-y-4 hover:border-white/50 transition-colors"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 left-0 w-1.5"
                  style={{ backgroundColor: rec.course.spine.bg }}
                />

                <div className="pl-2 flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-white/10 pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.15em]">
                      <span className="bg-[#ECEAE4] text-[#1B1B1B] px-1.5 py-0.5 font-semibold">
                        RANK #{index + 1}
                      </span>
                      <span className="text-[#D95338]">{rec.course.provider}</span>
                      <span className="text-[#8E8C86]">· {rec.course.level}</span>
                    </div>

                    <Link
                      href={`/courses/${rec.course.id}`}
                      className="block group"
                    >
                      <h3 className="font-serif text-2xl text-[#F5F3EE] group-hover:text-white">
                        {rec.course.title}
                      </h3>
                    </Link>

                    <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-[#A4A29C] pt-1">
                      <span className="flex items-center gap-1 text-[#E2A03F]">
                        <Star className="h-3 w-3 fill-current" />
                        {rec.course.rating.toFixed(2)} ({rec.course.ratingCount.toLocaleString()})
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {rec.course.durationHours} HRS
                      </span>
                      <span className="text-[#ECEAE4] font-semibold">
                        {rec.course.priceUSD === 0
                          ? "FREE"
                          : `$${rec.course.priceUSD}`}
                      </span>
                    </div>
                  </div>

                  {/* Archival Score Stamp */}
                  <div className="border border-white/30 bg-[#121213] px-4 py-2.5 text-center flex-shrink-0">
                    <div className="font-serif text-3xl text-[#ECEAE4] leading-none">
                      {rec.score}
                    </div>
                    <div className="text-[9px] font-mono uppercase tracking-widest text-[#D95338] mt-1">
                      MATCH / 100
                    </div>
                  </div>
                </div>

                {/* Reasons & Warnings */}
                <div className="pl-2 space-y-1.5 text-xs">
                  {rec.reasons.map((reason, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2 text-[#C8C6C0]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>{reason}</span>
                    </div>
                  ))}
                  {rec.warnings?.map((warn, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2 text-[#E2A03F] bg-[#E2A03F]/10 border border-[#E2A03F]/30 px-2.5 py-1.5 font-mono text-[11px]"
                    >
                      <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" />
                      <span>{warn}</span>
                    </div>
                  ))}
                </div>

                {/* Breakdown Bar & Link */}
                <div className="pl-2 pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[10px] font-mono text-[#8E8C86]">
                  <div className="flex flex-wrap gap-3">
                    <span>SKILL: {rec.breakdown.skillMatch}/35</span>
                    <span>LEVEL: {rec.breakdown.levelFit}/20</span>
                    <span>BUDGET: {rec.breakdown.budgetFit}/15</span>
                    <span>TIME: {rec.breakdown.timeFit}/10</span>
                    <span>RATING: {rec.breakdown.userRating}/20</span>
                  </div>

                  <Link
                    href={`/courses/${rec.course.id}`}
                    className="inline-flex items-center gap-1 text-[#ECEAE4] hover:text-[#D95338] uppercase tracking-widest"
                  >
                    <span>OPEN DOSSIER</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ArchiveChrome>
  );
}

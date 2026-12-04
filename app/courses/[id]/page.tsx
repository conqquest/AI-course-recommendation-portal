"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArchiveChrome } from "@/components/ArchiveChrome";
import { CourseCover } from "@/components/CourseCover";
import { fetchCourseDetailFromGo, rateCourseOnGo } from "@/lib/api";
import { CourseDetail } from "@/types";
import { Star, ArrowUpRight, Clock, Send, CheckCircle2 } from "lucide-react";

export default function CourseDossierPage() {
  const params = useParams();
  const id = params.id as string;

  const [detail, setDetail] = React.useState<CourseDetail | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // User Rating Form State
  const [stars, setStars] = React.useState<number>(5);
  const [hoverStars, setHoverStars] = React.useState<number>(0);
  const [author, setAuthor] = React.useState<string>("");
  const [role, setRole] = React.useState<string>("");
  const [comment, setComment] = React.useState<string>("");
  const [submitting, setSubmitting] = React.useState<boolean>(false);
  const [submittedNotice, setSubmittedNotice] = React.useState<boolean>(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    setLoading(true);
    fetchCourseDetailFromGo(id)
      .then((data) => {
        if (active) {
          setDetail(data);
          setError(null);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load course dossier"
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleSubmitRating = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    setSubmittedNotice(false);

    try {
      const updated = await rateCourseOnGo(detail.id, {
        author: author.trim() || "Anonymous Learner",
        role: role.trim() || "Student",
        stars,
        comment: comment.trim(),
      });
      setDetail(updated);
      setAuthor("");
      setRole("");
      setComment("");
      setSubmittedNotice(true);
      setTimeout(() => setSubmittedNotice(false), 3500);
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : "Unable to submit rating"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <ArchiveChrome backHref="/catalog" backLabel="CATALOG / 一覧">
        <div className="py-24 text-center text-xs font-mono tracking-[0.2em] uppercase text-[#8E8C86]">
          LOADING COURSE DOSSIER FROM GOLANG...
        </div>
      </ArchiveChrome>
    );
  }

  if (error || !detail) {
    return (
      <ArchiveChrome backHref="/catalog" backLabel="CATALOG / 一覧">
        <div className="border border-white/20 p-10 text-center space-y-4 max-w-lg mx-auto">
          <div className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#D95338]">
            DOSSIER UNAVAILABLE
          </div>
          <h1 className="font-serif text-2xl text-[#F2F0EB]">
            {error || "Course not found"}
          </h1>
          <p className="text-xs font-mono text-[#8E8C86]">
            Ensure your Golang backend is running on port 8080 (`cd backend && go run .`).
          </p>
          <Link
            href="/catalog"
            className="inline-block border border-white/30 px-4 py-2 text-[10px] font-mono uppercase tracking-widest hover:border-white"
          >
            RETURN TO CATALOG
          </Link>
        </div>
      </ArchiveChrome>
    );
  }

  const totalUserReviews = detail.reviews?.length || 0;

  return (
    <ArchiveChrome backHref="/catalog" backLabel="CATALOG / 一覧">
      <div className="space-y-12">
        {/* Top Dossier Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center border-b border-white/15 pb-10">
          {/* Left: Tilted Archival VHS Cover */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center py-4">
            <CourseCover
              course={detail}
              onInspect={() => window.open(detail.url, "_blank", "noopener")}
            />
            <a
              href={detail.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 bg-[#ECEAE4] text-[#1B1B1B] px-5 py-2.5 text-[10px] font-mono font-semibold tracking-[0.16em] uppercase hover:bg-white transition-colors"
            >
              <span>VISIT OFFICIAL COURSE</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Right: Editorial Details */}
          <div className="lg:col-span-8 space-y-6">
            <div>
              <div className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#D95338]">
                {detail.subtitle}{" "}
                {detail.japaneseTag ? `/ ${detail.japaneseTag}` : ""}
              </div>
              <h1 className="font-serif text-3xl sm:text-5xl text-[#F5F3EE] mt-2 leading-tight">
                {detail.title}
              </h1>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-y border-white/15 py-4 font-mono text-xs">
              <div>
                <span className="text-[9px] text-[#8E8C86] uppercase block">
                  Provider
                </span>
                <span className="text-[#ECEAE4]">{detail.provider}</span>
              </div>
              <div>
                <span className="text-[9px] text-[#8E8C86] uppercase block">
                  Duration
                </span>
                <span className="text-[#ECEAE4] flex items-center gap-1">
                  <Clock className="h-3 w-3 text-[#8E8C86]" />
                  {detail.durationHours} HRS
                </span>
              </div>
              <div>
                <span className="text-[9px] text-[#8E8C86] uppercase block">
                  Level
                </span>
                <span className="text-[#ECEAE4]">{detail.level}</span>
              </div>
              <div>
                <span className="text-[9px] text-[#8E8C86] uppercase block">
                  Price
                </span>
                <span className="text-[#D95338] font-semibold">
                  {detail.priceUSD === 0 ? "FREE" : `$${detail.priceUSD}`}
                </span>
              </div>
            </div>

            <p className="text-sm text-[#C8C6C0] leading-relaxed">
              {detail.description}
            </p>

            {/* Skills & Prerequisites */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="space-y-2">
                <span className="text-[10px] font-mono tracking-[0.16em] uppercase text-[#8E8C86] block">
                  Skills Covered
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {detail.skills.map((sk) => (
                    <span
                      key={sk}
                      className="border border-white/25 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-[#ECEAE4]"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-mono tracking-[0.16em] uppercase text-[#8E8C86] block">
                  Prerequisites
                </span>
                {detail.prerequisites && detail.prerequisites.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {detail.prerequisites.map((pre) => (
                      <span
                        key={pre}
                        className="border border-[#D95338]/50 bg-[#D95338]/10 px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-[#D95338]"
                      >
                        {pre}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs font-mono text-[#8E8C86]">
                    NONE REQUIRED (BEGINNER FRIENDLY)
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================ */}
        {/* LIVE USER RATINGS & REVIEWS SECTION                              */}
        {/* ================================================================ */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Live Community Score + Submit Rating Form */}
          <div className="lg:col-span-5 space-y-6">
            {/* Live Average Score Box */}
            <div className="border border-white/25 bg-[#161616] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono tracking-[0.18em] uppercase text-[#D95338] block">
                    COMMUNITY RATING / ユーザー評価
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="font-serif text-4xl text-[#F5F3EE]">
                      {detail.rating.toFixed(2)}
                    </span>
                    <span className="text-xs font-mono text-[#8E8C86]">
                      / 5.00 ({detail.ratingCount.toLocaleString()} total votes)
                    </span>
                  </div>
                </div>
                <Star className="h-7 w-7 text-[#E2A03F] fill-[#E2A03F]" />
              </div>

              {/* Distribution bars from live reviews */}
              <div className="space-y-1.5 pt-2 border-t border-white/10">
                {[5, 4, 3, 2, 1].map((starNum) => {
                  const count = detail.ratingBreakdown?.[starNum] || 0;
                  const pct =
                    totalUserReviews > 0
                      ? Math.round((count / totalUserReviews) * 100)
                      : 0;
                  return (
                    <div
                      key={starNum}
                      className="flex items-center gap-3 text-[10px] font-mono text-[#A4A29C]"
                    >
                      <span className="w-6">{starNum}★</span>
                      <div className="flex-1 h-1.5 bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-[#E2A03F]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Submit Your Rating Form */}
            <form
              onSubmit={handleSubmitRating}
              className="border border-white/25 bg-[#161616] p-6 space-y-4"
            >
              <div>
                <span className="text-[10px] font-mono tracking-[0.18em] uppercase text-[#D95338] block">
                  SUBMIT RATING
                </span>
                <h2 className="font-serif text-xl text-[#F5F3EE] mt-0.5">
                  Rate This Course
                </h2>
              </div>

              {/* Interactive Star Selector */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono uppercase tracking-wider text-[#8E8C86] block">
                  Your Score ({stars} / 5 Stars)
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => {
                    const active = (hoverStars || stars) >= n;
                    return (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setStars(n)}
                        onMouseEnter={() => setHoverStars(n)}
                        onMouseLeave={() => setHoverStars(0)}
                        aria-label={`Rate ${n} stars`}
                        className="p-1.5 border border-white/20 hover:border-white transition-colors"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            active
                              ? "text-[#E2A03F] fill-[#E2A03F]"
                              : "text-[#555]"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-mono uppercase tracking-wider text-[#8E8C86] block mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g. Akira Tanaka"
                    className="w-full h-9 bg-[#111] border border-white/25 px-3 text-xs font-mono text-[#ECEAE4] placeholder:text-[#555] focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase tracking-wider text-[#8E8C86] block mb-1">
                    Role / Track
                  </label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g. CS Student"
                    className="w-full h-9 bg-[#111] border border-white/25 px-3 text-xs font-mono text-[#ECEAE4] placeholder:text-[#555] focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase tracking-wider text-[#8E8C86] block mb-1">
                  Review Note
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  placeholder="How helpful were the projects, pacing, and explanations?"
                  className="w-full bg-[#111] border border-white/25 p-3 text-xs font-mono text-[#ECEAE4] placeholder:text-[#555] focus:outline-none focus:border-white resize-y"
                />
              </div>

              {submitError && (
                <div className="text-[11px] font-mono text-[#D95338] border border-[#D95338]/40 bg-[#D95338]/10 p-2.5">
                  {submitError}
                </div>
              )}

              {submittedNotice && (
                <div className="text-[11px] font-mono text-emerald-400 border border-emerald-500/40 bg-emerald-500/10 p-2.5 flex items-center gap-2">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Rating persisted to Golang backend & live average updated!</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#ECEAE4] text-[#1B1B1B] py-2.5 text-[10px] font-mono font-semibold tracking-[0.16em] uppercase hover:bg-white transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send className="h-3 w-3" />
                <span>{submitting ? "SAVING TO GO API..." : "PUBLISH USER RATING"}</span>
              </button>
            </form>
          </div>

          {/* Right: Learner Reviews Feed */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between border-b border-white/15 pb-3">
              <h2 className="font-serif text-2xl text-[#F5F3EE]">
                Learner Reviews ({totalUserReviews})
              </h2>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#8E8C86]">
                PERSISTED IN GO BACKEND
              </span>
            </div>

            {detail.reviews && detail.reviews.length > 0 ? (
              <div className="space-y-3">
                {detail.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="border border-white/15 bg-[#171717] p-5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#F4F2ED]">
                          {rev.author}
                        </span>
                        <span className="text-[10px] font-mono uppercase text-[#D95338] border border-[#D95338]/30 px-1.5 py-0.5">
                          {rev.role}
                        </span>
                      </div>

                      <div className="flex items-center gap-0.5 text-[#E2A03F]">
                        {Array.from({ length: rev.stars }).map((_, idx) => (
                          <Star key={idx} className="h-3 w-3 fill-current" />
                        ))}
                      </div>
                    </div>

                    {rev.comment && (
                      <p className="text-xs text-[#C8C6C0] leading-relaxed">
                        {rev.comment}
                      </p>
                    )}

                    <div className="text-[10px] font-mono text-[#6E6C66]">
                      {new Date(rev.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-white/20 p-10 text-center text-xs font-mono text-[#8E8C86]">
                No user reviews logged yet for this course. Be the first to rate it!
              </div>
            )}
          </div>
        </section>

        {/* Related Courses */}
        {detail.relatedCourses && detail.relatedCourses.length > 0 && (
          <section className="pt-8 border-t border-white/15 space-y-4">
            <h3 className="font-serif text-2xl text-[#F5F3EE]">
              Related in {detail.track.toUpperCase()}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {detail.relatedCourses.map((rc) => (
                <Link
                  key={rc.id}
                  href={`/courses/${rc.id}`}
                  className="border border-white/20 bg-[#171717] hover:border-white/60 p-4 transition-colors space-y-2"
                >
                  <div className="text-[10px] font-mono uppercase text-[#D95338]">
                    {rc.provider} · ★ {rc.rating.toFixed(2)}
                  </div>
                  <div className="font-serif text-lg text-[#F4F2ED]">
                    {rc.title}
                  </div>
                  <div className="text-[10px] font-mono text-[#8E8C86]">
                    {rc.durationHours} HRS ·{" "}
                    {rc.priceUSD === 0 ? "FREE" : `$${rc.priceUSD}`}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </ArchiveChrome>
  );
}
